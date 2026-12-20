// Convert the existing community demo into flat arrays, without instancing.
const fs=require("node:fs");
const out=process.argv[2];
const xy=new Float32Array(Uint8Array.from(fs.readFileSync("xy.bin")).buffer);
const ij=new Uint32Array(Uint8Array.from(fs.readFileSync("edges.bin")).buffer);
if(xy.length!==2000000 || ij.length!==6000000)throw Error("wrong fixture size");
for(let i=1;i<xy.length;i+=2)xy[i]=920-xy[i];
for(let i=0;i<ij.length;i++){
  if(ij[i]<1 || ij[i]>1000000)throw Error("invalid link");
  ij[i]--;
}
fs.writeFileSync(out+"/1000000.xy",Buffer.from(xy.buffer));
fs.writeFileSync(out+"/1000000.ij",Buffer.from(ij.buffer));
