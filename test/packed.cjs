const assert = require("node:assert/strict");
const {createCanvas}=require("@napi-rs/canvas");
global.window={};
require("../assets/offline-viewer.js");
const lib=window.LargeGraphsOffline;
const xy=new Float32Array([-1,-1,1,1,0,0,1,-1]);
const ij=new Uint32Array([0,1,1,2,2,3]);
const colors=new Uint32Array([0xff0000,0x00ff00,0x0000ff,0xff00ff]);
const encode=a=>Buffer.from(a.buffer).toString("base64");
let screen;
const stage={style:{},clientWidth:640,clientHeight:480,appendChild(el){if(el.getContext)screen=el}};
const root={id:"id",querySelector:()=>stage};
const data={textContent:JSON.stringify({xy:encode(xy),links:encode(ij),colors:encode(colors)})};
global.document={
  getElementById:id=>id==="id"?root:data,
  createElement(tag){
    if(tag!=="canvas")return {style:{}};
    const c=createCanvas(1,1);
    c.style={};c.addEventListener=()=>{};
    return c;
  }
};
function pixel(x,y){return Array.from(screen.getContext("2d").getImageData(x,y,1,1).data)}
const view=lib.renderPacked("id");
assert.deepEqual(pixel(320,240),[0,0,255,255]);
assert.deepEqual(pixel(116,444),[255,0,0,255]);
assert.ok(pixel(218,341)[0]<250);
view.setCamera(1,23,0);
assert.deepEqual(pixel(343,240),[0,0,255,255]);
view.setCamera(8,5000,0);
assert.deepEqual(pixel(320,240),[255,255,255,255]);
view.setCamera(1,0,0);
assert.deepEqual(pixel(320,240),[0,0,255,255]);
assert.throws(()=>lib.renderBuffers("id",xy,new Uint32Array([0,4])),RangeError);
assert.throws(()=>lib.renderBuffers("id",xy,ij,{colors:colors.slice(0,1)}),RangeError);
assert.throws(()=>lib.renderBuffers("id",new Float32Array([0,NaN]),ij),RangeError);
// Exercise the small Canvas path without WebGL and switch in both directions.
global.Path2D=require("@napi-rs/canvas").Path2D;
const small=lib.renderBuffers("id",xy,ij);
const before=pixel(320,240);
small.setCamera(2.25,11,4);
assert.deepEqual(pixel(331,244),[37,99,235,255]);
small.setCamera(2.25,5000,0);
assert.deepEqual(pixel(320,240),[255,255,255,255]);
small.setCamera(1,0,0);
assert.deepEqual(pixel(320,240),before);
global.WebAssembly=undefined;
global.window={};
delete require.cache[require.resolve("../assets/offline-viewer.js")];
require("../assets/offline-viewer.js");
window.LargeGraphsOffline.renderPacked("id");
assert.deepEqual(pixel(320,240),[0,0,255,255]);
const plain=window.LargeGraphsOffline.renderBuffers("id",xy,ij);
plain.setCamera(2.25,0,0);
assert.ok(pixel(320,240)[2]>pixel(320,240)[0]);
console.log("Packed colors, connectivity, camera, validation and fallback passed");
