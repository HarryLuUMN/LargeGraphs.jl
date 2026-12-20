
import NetV from "netv";
import {Graph as G6} from "@antv/g6";
import Renderer from "./GraphWaGu-main/src/webgpu/render.ts";

function netv(root,xy,ij){
  const nv=new NetV({container:root,width,height,nodeLimit:xy.length/2,linkLimit:ij.length/2,
    node:{style:{r:2.4,fill:{r:37/255,g:99/255,b:235/255,a:1},strokeWidth:0}},
    link:{style:{strokeWidth:1,strokeColor:{r:148/255,g:163/255,b:184/255,a:.7}}}});
  const f=fit(xy), nodes=[], links=[];
  for(let i=0;i<xy.length;i+=2)nodes.push({id:String(i/2),x:600+(xy[i]-f.x)*f.k,y:400-(xy[i+1]-f.y)*f.k});
  for(let i=0;i<ij.length;i+=2)links.push({source:String(ij[i]),target:String(ij[i+1])});
  nv.data({nodes,links});nv.draw();
  return (k,x)=>{nv.transform({k,x:600*(1-k)+x,y:400*(1-k)});nv.draw()};
}
async function antv(root,xy,ij){
  const f=fit(xy), nodes=[],edges=[];
  for(let i=0;i<xy.length;i+=2)nodes.push({id:String(i/2),style:{x:600+(xy[i]-f.x)*f.k,y:400-(xy[i+1]-f.y)*f.k}});
  for(let i=0;i<ij.length;i+=2)edges.push({source:String(ij[i]),target:String(ij[i+1])});
  const g=new G6({container:root,width,height,data:{nodes,edges},animation:false,
    behaviors:["drag-canvas","zoom-canvas"],node:{style:{fill:blue,size:4.8,lineWidth:0}},
    edge:{type:"line",style:{stroke:gray,lineWidth:1,opacity:.7}}});
  await g.render();await frame();
  let prev=0,z=1;
  return async(k,x)=>{
    if(z!==k)await g.zoomTo(k,false,[600+prev,400]);
    if(x!==prev)await g.translateBy([x-prev,0],false);
    prev=x;z=k;await frame();
  };
}
async function wagu(root,xy,ij){
  const device=await (await navigator.gpu.requestAdapter()).requestDevice();
  const canvas=document.createElement("canvas");root.appendChild(canvas);
  const r=new Renderer(device,{current:canvas},{current:document.createElement("label")});
  const f=fit(xy),nodes=new Float32Array(2*xy.length);
  for(let i=0;i<xy.length;i+=2){
    nodes[2*i+1]=.5+(xy[i]-f.x)*f.k/1200;
    nodes[2*i+2]=.5+(xy[i+1]-f.y)*f.k/800;
    nodes[2*i+3]=1;
  }
  r.setNodeEdgeData(nodes,ij,ij,ij);
  const camera=(k,x)=>{
    const l=.5-(.5+x/1200)/k,b=.5-.5/k;
    device.queue.writeBuffer(r.viewBoxBuffer,0,new Float32Array([l,b,l+1/k,b+1/k]));
    return r.frame();
  };
  await camera(1,0);return camera;
}
window.methods={D3:d3Canvas,Sigma3:(...v)=>sigma(...v,false),Sigma4:(...v)=>sigma(...v,true),
  Cosmos:cosmos,Cytoscape:cy,VisNetwork:vis,LargeGraphs:(...v)=>lg(...v,false),
  NetV:netv,G6:antv,GraphWaGu:wagu};
window.d3=d3;
