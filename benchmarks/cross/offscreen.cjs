const {createCanvas}=require("@napi-rs/canvas");
const fs=require("node:fs");
const path=require("node:path");
const out=process.argv[2], rounds=Number(process.argv[3]);
global.window={};
require("../../assets/offline-viewer.js");
const lib=window.LargeGraphsOffline;
global.window={};
require(path.resolve(out,"before.js"));
const old=window.LargeGraphsOffline;
const width=1200,height=800;
let canvas,payload;
const stage={style:{},clientWidth:width,clientHeight:height,
  appendChild(el){if(el.getContext)canvas=el}};
const root={id:"plot",querySelector:()=>stage};
global.document={
  getElementById:id=>id===root.id?root:payload,
  createElement(tag){
    if(tag!=="canvas")return {style:{}};
    const el=createCanvas(1,1);
    el.style={};el.addEventListener=()=>{};
    return el;
  }
};

function read(file,Type){
  const buf=fs.readFileSync(file);
  return new Type(buf.buffer,buf.byteOffset,buf.length/4);
}
for(const spec of process.argv.slice(4)){
  const base=path.join(out,spec);
  const xy=read(base+".xy",Float32Array), ij=read(base+".ij",Uint32Array);
  const json={textContent:fs.readFileSync(base+".json","utf8")};
  const packed={textContent:fs.readFileSync(base+"-Packed.html","utf8")
    .match(/<script type="application\/json"[^>]*>(.*?)<\/script>/s)[1]};
  const methods=["Previous","JSON","Packed","LargeGraphs"];
  let ref;
  for(let i=0;i<=rounds;i++){
    for(let j=0;j<methods.length;j++){
      const method=methods[(i+j)%methods.length];
      payload=method==="Packed"?packed:json;
      canvas=null;
      global.gc();
      const t=performance.now();
      if(method==="Previous")old.render("plot");
      if(method==="JSON")lib.render("plot");
      if(method==="Packed")lib.renderPacked("plot");
      if(method==="LargeGraphs")lib.renderBuffers("plot",xy,ij);
      const pixels=canvas.getContext("2d").getImageData(0,0,width,height).data;
      const ms=performance.now()-t;
      const row={n:Number(spec),m:ij.length/2,method,i,j,ms};
      if(i===0){
        if(method==="Previous")ref=pixels;
        let abs=0,sq=0,blue=0;
        for(let k=0;k<pixels.length;k++){
          const e=pixels[k]-ref[k];
          abs+=Math.abs(e);
          sq+=e*e;
          if(k%4===0 && pixels[k]+70<pixels[k+2])blue++;
        }
        Object.assign(row,{mae:abs/(width*height*3),rmse:Math.sqrt(sq/(width*height*3)),blue});
        if(blue<100 || row.mae>1)throw Error("pixel check "+JSON.stringify(row));
      }
      fs.appendFileSync(path.join(out,"skia.jsonl"),JSON.stringify(row)+"\n");
    }
  }
  console.log("Skia complete",spec);
}
