const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync("examples/million/million.html","utf8");
const setup = html.split("<script>")[1].split("const canvas=document")[0];
const {modules,source,groups} = vm.runInNewContext(setup+";({modules,source,groups})");
const xy = new Float32Array(2000000), edges = new Int32Array(6000000);
let j=0;
for (let k=0;k<modules.length;k++) {
  const m=modules[k], base=1000*k;
  for(let i=0;i<1000;i++) {
    xy[2*(base+i)]=m.X[i];
    xy[2*(base+i)+1]=m.Y[i];
  }
  for(const [a,b] of source.e) {
    edges[j++]=base+a+1;
    edges[j++]=base+b+1;
  }
  for(const [other,a,b] of m.links) {
    edges[j++]=base+a+1;
    edges[j++]=modules.indexOf(other)*1000+b+1;
  }
}
if(j!==edges.length || modules.length!==1000) throw Error("Unexpected graph size");
fs.writeFileSync("xy.bin",Buffer.from(xy.buffer));
fs.writeFileSync("edges.bin",Buffer.from(edges.buffer));
fs.writeFileSync("colors.txt",groups.map(g=>"#"+g[3]).join("\n"));
