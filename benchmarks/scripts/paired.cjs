const { chromium } = require("playwright");
const { createCanvas, loadImage } = require("@napi-rs/canvas");
const { createInterface } = require("node:readline");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const out = process.argv[2];
const width = 1200, height = 800;

function viewer(file) {
  global.window = {};
  require(path.resolve(file));
  return window.LargeGraphsOffline.render;
}
const render = {old: viewer(process.argv[3]), new: viewer("assets/offline-viewer.js")};

function skia(method) {
  const html = fs.readFileSync(path.join(out, "page.html"), "utf8");
  const textContent = html.match(/<script type="application\/json"[^>]*>(.*?)<\/script>/s)[1];
  let canvas;
  const stage = {style:{}, clientWidth:width, clientHeight:height,
    appendChild(el) { if (el.getContext) canvas=el; }};
  const root = {id:"viz",querySelector:()=>stage};
  global.document = {
    getElementById: id => id === root.id ? root : {textContent},
    createElement(tag) {
      const el = tag === "canvas" ? createCanvas(1,1) : {};
      el.style = {};
      el.addEventListener = el.setPointerCapture = () => {};
      return el;
    }
  };
  global.gc();
  const start = performance.now();
  render[method]("viz");
  const data = canvas.getContext("2d").getImageData(0,0,width,height).data;
  const elapsed = performance.now() - start;
  assert.ok(data.some(v => v < 100));
  return elapsed;
}

async function capture(browser, {method,n,i}) {
  const page = await browser.newPage({viewport:{width:1360,height:960},deviceScaleFactor:1});
  try {
    page.on("pageerror", e => console.error(e.message.slice(0,300)));
    await page.addInitScript(() => {
      function watch(proto, name) {
        const draw = proto[name];
        proto[name] = function(...args) {
          const value = draw.apply(this,args);
          if (!window.graphReady && this.canvas.isConnected && this.canvas.width >= 1000) {
            window.graphReady = true;
            this.canvas.setAttribute("data-benchmark","frame");
            console.log("graph-ready");
          }
          return value;
        };
      }
      watch(CanvasRenderingContext2D.prototype, "drawImage");
      for (const name of ["drawArrays","drawElements","drawElementsInstanced","drawArraysInstanced"])
        watch(WebGL2RenderingContext.prototype,name);
    });
    const ready = page.waitForEvent("console",{predicate:msg=>msg.text()==="graph-ready",timeout:90000});
    const start = performance.now();
    await Promise.all([ready,page.goto("http://127.0.0.1:8000/page.html",{waitUntil:"commit",timeout:90000})]);
    const box = await page.locator("canvas[data-benchmark]").first().boundingBox();
    assert.ok(box && box.width >= 1000 && box.height >= 600, JSON.stringify(box));
    for (let captures=1; captures<=5; captures++) {
      const buffer = await page.screenshot({clip:box,timeout:90000});
      const browser_ms = performance.now()-start;
      const image = await loadImage(buffer);
      const ctx = createCanvas(width,height).getContext("2d");
      ctx.drawImage(image,0,0,width,height);
      const pixels = ctx.getImageData(0,0,width,height).data;
      let ink=0, blue=0;
      for (let k=0;k<pixels.length;k+=4) {
        if (pixels[k]<245) ink++;
        if (pixels[k+2]-pixels[k]>70) blue++;
      }
      if (blue>100 && ink>1000 && ink<width*height) {
        if (i===0) {
          console.error("verified",n,method,image.width,image.height,ink,blue);
          fs.writeFileSync(path.join(out,n+"-"+method+".png"),buffer);
        }
        return {browser_ms, ink, captures};
      }
    }
    throw Error("No graph in browser capture for "+method+" "+n);
  } finally { await page.close(); }
}

async function main() {
  const input = createInterface({input:process.stdin});
  const browser = await chromium.launch({args:["--enable-unsafe-swiftshader"]});
  console.error("Chromium",browser.version());
  try {
    for await (const line of input) {
      if (line==="stop") break;
      const task = JSON.parse(line);
      const skia_ms = render[task.method] ? skia(task.method) : null;
      const result = await capture(browser,task);
      console.log(JSON.stringify({skia_ms,...result}));
    }
  } finally {await browser.close();}
}
main().catch(error=>{
  console.log(JSON.stringify({error:String(error)}));
  console.error(error);
  process.exit(1);
});
