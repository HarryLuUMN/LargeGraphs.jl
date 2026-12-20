const assert = require("node:assert/strict");
const {createCanvas} = require("@napi-rs/canvas");

global.window = {};
require("../assets/offline-viewer.js");

function render(payload) {
  const events = {};
  let uploads = 0;
  let screen;
  const stage = {
    style: {}, clientWidth: 800, clientHeight: 600,
    appendChild(el) { if (el.getContext) screen = el; }
  };
  const root = {id: "view", querySelector: () => stage};
  const data = {textContent: JSON.stringify(payload)};
  global.document = {
    getElementById: id => id === root.id ? root : data,
    createElement(tag) {
      if (tag !== "canvas") return {style: {}};
      const el = createCanvas(1, 1);
      el.style = {};
      el.setPointerCapture = () => {};
      el.addEventListener = (k, f) => events[k] = f;
      const ctx = el.getContext("2d");
      const upload = ctx.putImageData.bind(ctx);
      ctx.putImageData = (img, x, y) => {
        uploads++;
        upload(img, x, y);
      };
      return el;
    }
  };
  const view = window.LargeGraphsOffline.render(root.id);
  return {
    get uploads() { return uploads; }, redraw: view.redraw,
    pixels: () => screen.getContext("2d").getImageData(0, 0, 800, 600).data,
    move(x, y) {
      events.pointerdown({clientX: 0, clientY: 0});
      events.pointermove({clientX: x, clientY: y});
      events.pointerup({});
    },
    zoom() { events.wheel({deltaY: -1, preventDefault() {}}); }
  };
}

let seed = 32495;
function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}

function graph(n) {
  const nodes = Array.from({length:n}, (_, i) => ({id: "a" + i, x: random(), y: random()}));
  const edges = Array.from({length:n*3}, (_, i) =>
    ({source: "a" + Math.floor(random()*n), target: "a" + i%n}));
  edges.unshift({source: "missing", target: "a1"});
  return {nodes, edges};
}

function compare(input) {
  const fast = render(input);
  // Equivalent CSS background forces the native path without changing the scene.
  const native = render({...input, config: {background: "rgb(255,255,255)"}});
  assert.equal(fast.uploads, 1);
  assert.equal(native.uploads, 0);
  function check() {
    const x = fast.pixels(), y = native.pixels();
    let abs = 0, squared = 0;
    for (let i = 0; i < x.length; i++) {
      if (i % 4 === 3) continue;
      const d = x[i] - y[i];
      abs += Math.abs(d);
      squared += d*d;
    }
    const mae = abs / (800*600*3);
    const rmse = Math.sqrt(squared / (800*600*3));
    assert.ok(mae < 1 && rmse < 3, JSON.stringify({mae, rmse}));
  }
  check();
  for (const act of [v => v.move(45, 20), v => v.move(-270.5, 118.25),
                     v => v.zoom(), v => v.move(2000, 0), v => v.move(-1800, -50)]) {
    act(fast);
    act(native);
    check();
  }
  const last = fast.pixels();
  fast.redraw();
  const current = fast.pixels();
  assert.ok(last.every((v, i) => v === current[i]));
}

compare(graph(360));
compare(graph(3000));
const styled = graph(2100);
Object.assign(styled.nodes[0], {label: "One", color: "#ff0000", size: 4});
compare(styled);
for (const change of [{size: 0.5}, {color: "#ff0000"}, {color: "transparent"}]) {
  const mixed = graph(220);
  Object.assign(mixed.edges[3], change);
  assert.equal(render(mixed).uploads, 0);
}
assert.equal(render(graph(100)).uploads, 0);
const translucent = graph(220);
translucent.nodes[0].color = "#00224480";
assert.equal(render(translucent).uploads, 0);
console.log("Offline renderer pixel comparisons and style fallbacks passed");
