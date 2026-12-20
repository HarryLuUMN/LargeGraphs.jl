// Run from the repository root with @napi-rs/canvas 0.1.97 installed.
const { createCanvas } = require("@napi-rs/canvas");
const assert = require("node:assert/strict");
const path = require("node:path");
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
function trial() {
  const start = performance.now();
  const viz = window.LargeGraphsOffline.render("viz");
  const ctx = canvas.getContext("2d");
  const flush = () => ctx.getImageData(0,0,1,1);
  flush();
  const first = performance.now() - start;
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
  const before = pixels();
  viz.redraw();
  const after = pixels();
  const mae = before.reduce((sum,x,i) => sum + Math.abs(x-after[i]),0)/after.length;
  assert.ok(mae < 0.5, 'pan vs full redraw MAE ' + mae);
  assert.ok(after.some(x => x < 100));
  console.log(JSON.stringify({first,times,mae}));
}
for (let i=0;i<3;i++) trial();
