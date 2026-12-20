import * as d3 from "d3";
import {UndirectedGraph} from "graphology";
import Sigma3 from "sigma3";
import Sigma4 from "sigma";
import {Graph} from "@cosmos.gl/graph";
import cytoscape from "cytoscape";
import {Network} from "vis-network/standalone";

const blue="#2563eb", gray="#94a3b8", edge="rgba(148,163,184,0.7)";
const width=1200, height=800, pad=36;
const frame = () => new Promise(resolve=>requestAnimationFrame(resolve));

function fit(xy) {
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
  for(let i=0;i<xy.length;i+=2){
    l=Math.min(l,xy[i]);r=Math.max(r,xy[i]);
    t=Math.min(t,xy[i+1]);b=Math.max(b,xy[i+1]);
  }
  const k=Math.min((width-2*pad)/(r-l),(height-2*pad)/(b-t));
  return {k,x:(l+r)/2,y:(t+b)/2};
}

function d3Canvas(root,xy,ij){
  const canvas=d3.select(root).append("canvas").attr("width",width).attr("height",height);
  const c=canvas.node().getContext("2d"), f=fit(xy), screen=new Float32Array(xy.length);
  function paint(tr){
    const k=f.k*tr.k;
    for(let i=0;i<xy.length;i+=2){
      screen[i]=tr.applyX(width/2)+(xy[i]-f.x)*k;
      screen[i+1]=tr.applyY(height/2)+(f.y-xy[i+1])*k;
    }
    c.fillStyle="white"; c.fillRect(0,0,width,height); c.strokeStyle=edge;
    // Bound path complexity without issuing a stroke for every segment.
    for(let i=0;i<ij.length;){
      c.beginPath();
      const end=Math.min(i+512,ij.length);
      while(i<end){
        const a=2*ij[i++], b=2*ij[i++];
        c.moveTo(screen[a],screen[a+1]);c.lineTo(screen[b],screen[b+1]);
      }
      c.stroke();
    }
    c.fillStyle=blue;
    for(let i=0;i<screen.length;){
      c.beginPath();
      const end=Math.min(i+512,screen.length);
      while(i<end){
        const x=screen[i++],y=screen[i++];
        c.moveTo(x+2.4,y);c.arc(x,y,2.4,0,2*Math.PI);
      }
      c.fill();
    }
  }
  const zoom=d3.zoom().on("zoom",e=>paint(e.transform));
  canvas.call(zoom);
  paint(d3.zoomIdentity);
  return (k,x)=>canvas.call(zoom.transform,d3.zoomIdentity.translate(600+x,400).scale(k).translate(-600,-400));
}

function sigma(root,xy,ij,v4){
  const g=new UndirectedGraph();
  for(let i=0;i<xy.length;i+=2)g.addNode(i/2,{x:xy[i],y:xy[i+1],size:2.4,color:blue});
  for(let i=0;i<ij.length;i+=2)g.addEdge(ij[i],ij[i+1],{size:1,color:edge});
  const settings={renderLabels:false,renderEdgeLabels:false,stagePadding:pad,
    itemSizesReference:"screen",minEdgeThickness:1,
    zoomToSizeRatioFunction:()=>1,hideEdgesOnMove:false,enableEdgeEvents:false};
  const s=v4?new Sigma4(g,root,{settings}):new Sigma3(g,root,settings);
  const camera=s.getCamera(), start=camera.getState();
  return (k,x)=>{
    camera.setState({ratio:start.ratio/k,x:start.x-x/(728*k)});
    s.render();
  };
}

async function cosmos(root,xy,ij){
  const g=new Graph(root,{enableSimulation:false,enableRenderLoop:false,transitionDuration:0,
    pointDefaultColor:blue,pointDefaultSize:4.8,linkDefaultColor:gray,linkDefaultWidth:1,
    linkOpacity:0.7,linkDefaultArrows:false,curvedLinks:false,scalePointsOnZoom:false,
    scaleLinksOnZoom:false,linkVisibilityMinTransparency:1,pointOcclusionCulling:false,
    backgroundColor:"#ffffff",pixelRatio:1,fitViewOnInit:false,initialZoomLevel:1,spaceSize:800});
  await g.ready;
  const f=fit(xy), p=new Float32Array(xy.length);
  for(let i=0;i<xy.length;i+=2){
    p[i]=400+(xy[i]-f.x)*f.k; p[i+1]=400+(xy[i+1]-f.y)*f.k;
  }
  g.setPointPositions(p,true);g.setLinks(ij);g.render();
  g.renderOneFrame();
  const a=g.spaceToScreenPosition([400,400]), b=g.spaceToScreenPosition([401,400]);
  const scale=b[0]-a[0];
  function move(k,x){
    g.setViewTransform({k:k/scale,x:600+x-a[0]*k/scale,y:400-a[1]*k/scale});
    g.renderOneFrame();
  }
  if(Math.abs(scale-1)>.001||Math.abs(a[0]-600)>1||Math.abs(a[1]-400)>1)move(1,0);
  return move;
}

function objects(xy,ij){
  const f=fit(xy), nodes=[], edges=[];
  for(let i=0;i<xy.length;i+=2)
    nodes.push({id:i/2,x:(xy[i]-f.x)*f.k,y:(f.y-xy[i+1])*f.k});
  for(let i=0;i<ij.length;i+=2)edges.push({from:ij[i],to:ij[i+1]});
  return {nodes,edges};
}

async function cy(root,xy,ij){
  const {nodes,edges}=objects(xy,ij);
  const g=cytoscape({container:root,layout:{name:"preset",fit:false},pixelRatio:1,
    zoom:1,pan:{x:600,y:400},elements:{
      nodes:nodes.map(n=>({data:{id:String(n.id)},position:{x:n.x,y:n.y}})),
      edges:edges.map(e=>({data:{source:String(e.from),target:String(e.to)}}))
    },style:[{selector:"node",style:{width:4.8,height:4.8,"background-color":blue}},
      {selector:"edge",style:{width:1,"line-color":gray,opacity:0.7,"curve-style":"straight"}}]});
  const painted=()=>new Promise(resolve=>{g.one("render",()=>resolve());g.forceRender()});
  await painted();
  return async(k,x)=>{
    g.viewport({zoom:k,pan:{x:600+x,y:400}});await painted();
  };
}

function vis(root,xy,ij){
  const g=new Network(root,objects(xy,ij),{physics:false,layout:{improvedLayout:false},
    nodes:{shape:"dot",size:2.4,color:blue,borderWidth:0},
    edges:{smooth:false,color:{color:gray,inherit:false,opacity:0.7},width:1}});
  const move=(k,x)=>{
    g.moveTo({position:{x:0,y:0},scale:k,offset:{x,y:0},animation:false});
    g.redraw();
  };
  move(1,0);return move;
}

function lg(root,xy,ij,legacy){
  const lib=legacy?window.previous:window.LargeGraphsOffline;
  const view=legacy?lib.render(root.id):lib.renderBuffers(root.id,xy,ij);
  if(view.setCamera)return (k,x)=>view.setCamera(k,x,0);
  const canvas=root.querySelector("canvas");
  canvas.setPointerCapture=()=>{};
  return (k,x)=>{
    if(k!==1)canvas.dispatchEvent(new WheelEvent("wheel",{deltaY:-1}));
    else for(const [name,cx] of [["pointerdown",0],["pointermove",x],["pointerup",x]])
      canvas.dispatchEvent(new PointerEvent(name,{clientX:cx}));
  };
}

window.measure=async function(method,xy,ij){
  const root=document.getElementById("plot");
  const target=document.createElement("canvas");target.width=width;target.height=height;
  const ctx=target.getContext("2d",{willReadFrequently:true});
  const read=()=>{
    ctx.fillStyle="white";ctx.fillRect(0,0,width,height);
    const layers=Array.from(root.querySelectorAll("canvas")).filter(c=>c.clientWidth&&c.clientHeight);
    layers.sort((a,b)=>(parseInt(a.style.zIndex)||0)-(parseInt(b.style.zIndex)||0));
    for(const c of layers)ctx.drawImage(c,0,0,width,height);
    return ctx.getImageData(0,0,width,height).data;
  };
  const actions={D3:d3Canvas,Sigma3:(...v)=>sigma(...v,false),Sigma4:(...v)=>sigma(...v,true),
    Cosmos:cosmos,Cytoscape:cy,VisNetwork:vis,Previous:(...v)=>lg(...v,true),LargeGraphs:(...v)=>lg(...v,false)};
  await frame();
  const t=performance.now();
  const move=await actions[method](root,xy,ij);
  const first=read();
  const ms=performance.now()-t;
  window.snapshot=target.toDataURL();
  if(xy.length===2000000)return {ms,first:stats(first)};
  const panStart=performance.now();
  await move(1,24);
  const second=read();
  const pan=performance.now()-panStart;
  const zoomStart=performance.now();
  await move(1.08,24);
  const third=read();
  const zoom=performance.now()-zoomStart;
  function stats(data,prev){
    let blue=0,ink=0,changed=0,l=width,r=0,t=height,b=0;
    for(let i=0;i<data.length;i+=4){
      if(prev&&(prev[i]!==data[i]||prev[i+2]!==data[i+2]))changed++;
      if(data[i]+70<data[i+2]){
        blue++;
        const x=(i/4)%width,y=Math.floor(i/4/width);
        l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
      }
      if(data[i]<248)ink++;
    }
    return [blue,ink,changed,l,r,t,b];
  }
  return {ms,pan,zoom,first:stats(first),second:stats(second,first),third:stats(third,second)};
};
