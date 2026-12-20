// Run from the repository root with @napi-rs/canvas 0.1.97 installed.
const { createCanvas } = require("@napi-rs/canvas");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const width = 1200, height = 800;
let seed = 3321;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const n = 10000;
const nodes = Array.from({length:n}, (_,i) => ({
  id: String(i), x: random(), y: random(), size: 1 + 2*random(),
  label: i < 250 ? "node " + i : null
}));
const edges = Array.from({length:3*n}, () => ({
  source: String(Math.floor(random()*n)), target: String(Math.floor(random()*n)), size: 0.5
}));
const payload = {textContent:JSON.stringify({nodes, edges})};
const handlers = {};
let canvas;
const stage = {
  clientWidth:width, clientHeight:height, style:{},
  appendChild(item) { if (item.getContext) canvas = item; }
};
const root = { id:"viz", querySelector:() => stage };
global.window = {};
global.document = {
  getElementById(id) { return id === root.id ? root : payload; },
  createElement(tag) {
    const el = tag === "canvas" ? createCanvas(1,1) : {};
    el.style = {};
    el.addEventListener = (type, fn) => handlers[type] = fn;
    el.setPointerCapture = () => {};
    return el;
  }
};
require(path.resolve("assets/offline-viewer.js"));
function trial(file, check = false) {
  if (file) {
    const html = fs.readFileSync(file, "utf8");
    assert.ok(html.includes(fs.readFileSync("assets/offline-viewer.js", "utf8")));
    payload.textContent = html.match(/<script type="application\/json"[^>]*>(.*?)<\/script>/s)[1];
  }
  const start = performance.now();
  const viz = window.LargeGraphsOffline.render("viz");
  const ctx = canvas.getContext("2d");
  const flush = () => ctx.getImageData(0,0,1,1);
  flush();
  const first = performance.now() - start;
  if (file) {
    const image = ctx.getImageData(0,0,width,height).data;
    assert.ok(image.some(x => x < 100));
    const result = {file:path.basename(file), first};
    if (process.env.BENCH_INTERACTION === "1") {
      const move = (x,y) => {
        const t = performance.now();
        handlers.pointermove({clientX:x,clientY:y});
        flush();
        return performance.now()-t;
      };
      handlers.pointerdown({clientX:0,clientY:0});
      result.pan = Array.from({length:30}, (_,i)=>move(3*(i+1),i+1));
      result.crossBorder = move(140,10);
      handlers.pointerup({});
      const t = performance.now();
      handlers.wheel({deltaY:-1,preventDefault() {}});
      flush();
      result.zoom = performance.now()-t;
      result.maxRSSKiB = process.resourceUsage().maxRSS;
      result.bytes = fs.statSync(file).size;
    }
    console.log(JSON.stringify(result));
    return;
  }
  const times = [];
  handlers.pointerdown({clientX:100, clientY:100});
  for (let i=1; i<=30; i++) {
    const t = performance.now();
    handlers.pointermove({clientX:100+i*3, clientY:100+i});
    flush();
    times.push(performance.now()-t);
  }
  handlers.pointerup({});
  const pixels = () => ctx.getImageData(0,0,width,height).data;
  function checkRedraw() {
    const before = pixels();
    viz.redraw();
    const after = pixels();
    const error = before.reduce((sum,x,i) => sum + Math.abs(x-after[i]),0)/after.length;
    assert.ok(error < 0.5, 'pan vs full redraw MAE ' + error);
    assert.ok(after.some(x => x < 100));
    return error;
  }
  const mae = checkRedraw();
  console.log(JSON.stringify({first,times,mae}));
  if (check) {
    handlers.pointerdown({clientX:0,clientY:0});
    handlers.pointermove({clientX:-190,clientY:135});
    handlers.pointerup({});
    checkRedraw();
    handlers.wheel({deltaY:-1,preventDefault() {}});
    handlers.pointerdown({clientX:0,clientY:0});
    handlers.pointermove({clientX:45.5,clientY:-22.75});
    handlers.pointerup({});
    checkRedraw();
  }
}
if (process.argv.length > 2) {
  for (const file of process.argv.slice(2)) trial(file);
} else {
  for (let i=0;i<3;i++) trial(null, i === 2);
}
