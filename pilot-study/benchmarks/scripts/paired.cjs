const { chromium } = require("playwright");
const { createCanvas } = require("@napi-rs/canvas");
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

function installCapture(warmup) {
  let pending = false, done = false;
  function readFrame(source) {
    pending = false;
    const {width, height} = source;
    const target = document.createElement("canvas");
    target.width = width;
    target.height = height;
    const ctx = target.getContext("2d", {willReadFrequently:true});
    ctx.drawImage(source,0,0);
    const pixels = ctx.getImageData(0,0,width,height).data;
    const browser_ms = performance.now();
    let ink=0, blue=0;
    for (let k=0;k<pixels.length;k+=4) {
      if (pixels[k]<245 && pixels[k+3]>0) ink++;
      if (pixels[k+2]-pixels[k]>70 && pixels[k+3]>0) blue++;
    }
    if (blue<=100 || ink<1000 || ink>=width*height) return;
    done = true;
    if (warmup) {
      const png = target.toDataURL().split(",")[1];
      for (let i=0;i<png.length;i+=65536) console.log("snapshot "+png.slice(i,i+65536));
    }
    console.log("pixels "+JSON.stringify({browser_ms,ink,blue,width,height,captures:attempts}));
  }
  let attempts = 0;
  function watch(proto, name) {
    const draw = proto[name];
    proto[name] = function(...args) {
      const value = draw.apply(this,args);
      if (!done && !pending && this.canvas.isConnected && this.canvas.width>=1000) {
        pending = true;
        attempts++;
        queueMicrotask(()=>readFrame(this.canvas));
      }
      return value;
    };
  }
  watch(CanvasRenderingContext2D.prototype,"drawImage");
  for (const name of ["drawArrays","drawElements","drawElementsInstanced","drawArraysInstanced"])
    watch(WebGL2RenderingContext.prototype,name);
}

async function capture(browser, {method,n,i}) {
  const page = await browser.newPage({viewport:{width:1360,height:960},deviceScaleFactor:1});
  try {
    const chunks = [];
    page.on("pageerror", e => console.error(e.message.slice(0,300)));
    page.on("console", msg => {
      const s = msg.text();
      if (s.startsWith("snapshot ")) chunks.push(s.slice(9));
    });
    await page.addInitScript(installCapture,i===0);
    const [msg] = await Promise.all([
      page.waitForEvent("console",{predicate:m=>m.text().startsWith("pixels "),timeout:300000}),
      page.goto("http://127.0.0.1:8000/page.html",{waitUntil:"commit",timeout:90000})
    ]);
    const result = JSON.parse(msg.text().slice(7));
    assert.equal(result.width,width);
    assert.equal(result.height,height);
    if (i===0) {
      console.error("verified",n,method,width,height,result.ink,result.blue);
      const buffer = Buffer.from(chunks.join(""),"base64");
      assert.ok(buffer.length>500);
      fs.writeFileSync(path.join(out,n+"-"+method+".png"),buffer);
    }
    return result;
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
