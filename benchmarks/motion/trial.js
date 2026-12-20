window.trial=async function(n,method){
  const root=document.getElementById("g"),W=1200,H=800;
  let seed=42;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const xy=new Float32Array(2*n), ij=new Uint32Array(4*n);
  for(let i=0;i<n;i++){xy[2*i]=600+(rand()-.5)*700;xy[2*i+1]=400+(rand()-.5)*700}
  const seen=new Set();
  for(let j=0;j<ij.length;){
    const a=rand()*n|0, b=rand()*n|0;
    const key=Math.min(a,b)*n+Math.max(a,b);
    if(a===b||seen.has(key))continue;
    seen.add(key);ij[j++]=a;ij[j++]=b;
  }
  const nodes=()=>Array.from({length:n},(_,i)=>({id:i,x:xy[2*i],y:xy[2*i+1],name:"",group:1}));
  const links=()=>Array.from({length:2*n},(_,i)=>({source:ij[2*i],target:ij[2*i+1],colour:"#94a3b8"}));
  const strength=4000/n, distance=100;
  const ticks=12, result={};
  let engine, draw, positions, forcePositions;
  if(method==="LargeGraphs"){
    const sim=window.LargeGraphsForce.create(xy,ij,{distance,strength,centerX:600,centerY:400});
    engine=k=>sim.step(k);
    forcePositions=()=>sim.positions;
    const view=window.LargeGraphsOffline.renderBuffers("g",xy,ij,{
      simulation:{distance,strength,autostart:false,screenCoordinates:true}
    });
    draw=()=>view.motion.tick();
    positions=()=>view.motion.positions;
    window.liveView=view;
  }else if(method==="D3"){
    const data=nodes();
    const g=d3.forceSimulation(data).stop().force("link",d3.forceLink(links()).distance(distance))
      .force("charge",d3.forceManyBody().strength(-strength)).force("center",d3.forceCenter(600,400));
    engine=k=>g.tick(k);positions=()=>data.flatMap(d=>[d.x,d.y]);
  }else if(method==="Moonforce"){
    const {loadMoonforce}=await import("/index.js");
    const mf=await loadMoonforce();
    const sim=mf.createSimulation(n);
    for(let i=0;i<n;i++)sim.setNodePos(i,xy[2*i],xy[2*i+1]);
    sim.addLinkForce(links(),{distance});sim.addManyBodyForce({strength:-strength});
    sim.addCenterForce({x:600,y:400});
    engine=k=>sim.step(k);positions=()=>sim.positions();
  }else if(method==="Lightgraph"){
    const view=new lightGraph.LightGraph(root,{nodes:nodes(),edges:links(),d3,config:{
      simulation:{chargeStrength:4000,linkDistance:distance,warmupTicks:0,groupAttraction:0},
      nodes:{defaultSize:4.8,defaultColor:"#2563eb",borderColor:"#2563eb",borderWidth:.001},
      labels:{visible:false},groups:{showEllipses:false},ui:{showLegend:false},
      edges:{defaultColor:"#94a3b8",defaultOpacity:.7,defaultWidth:1},canvas:{autoFit:false,pixelRatio:1}}});
    view.settle(0);draw=()=>view.settle(1);
    positions=()=>view.getVisibleNodes().flatMap(d=>[d.x,d.y]);
  }else if(method==="networkD3"){
    const sim=widget.initialize(root,W,H);
    widget.renderValue(root,{nodes:nodes(),links:links(),options:{charge:-strength,linkDistance:distance,
      colourScale:"d3.scaleOrdinal().range(['#2563eb'])",linkWidth:"function(){return 1}",
      nodesize:true,radiusCalculation:"2.4",opacity:1,opacityNoHover:0,fontSize:0,fontFamily:"sans-serif"}},sim);
    sim.stop();
    const tick=sim.on("tick");
    draw=()=>{sim.tick();tick()};
    positions=()=>sim.nodes().flatMap(d=>[d.x,d.y]);
  }
  if(engine){
    engine(3);
    const t=performance.now();
    engine(ticks);result.force=(performance.now()-t)/ticks;
    result.engineEdge=geometry((forcePositions||positions)()).edge;
  }
  if(draw){
    const canvas=root.querySelector("canvas");
    const ctx=canvas?.getContext("2d");
    draw();
    const first=ctx?.getImageData(0,0,W,H).data;
    let last,submitted=0;
    const t=performance.now();
    for(let i=0;i<ticks;i++){
      const start=performance.now();
      draw();
      submitted+=performance.now()-start;
      if(ctx)last=ctx.getImageData(0,0,W,H).data;
      else root.querySelector("svg").getBBox();
    }
    result.submit=submitted/ticks;
    result.frame=(performance.now()-t)/ticks;
    if(last){
      let changed=0, ink=0;
      for(let i=0;i<last.length;i+=4){
        if(last[i]!==first[i])changed++;
        if(last[i]<240&&last[i+3])ink++;
      }
      if(changed<100||ink<100)throw Error("no visible updates "+changed+" "+ink);
      Object.assign(result,{changed,ink});
    }else if(root.querySelectorAll("line").length!==2*n)throw Error("missing SVG links");
  }
  return {...result,...geometry(positions())};
  function geometry(p){
    if(p.length!==2*n||!p.every(Number.isFinite))throw Error("invalid positions");
    let moved=0,len=0;
    for(let i=0;i<2*n;i+=2)moved+=Math.hypot(xy[i]-p[i],xy[i+1]-p[i+1]);
    for(let i=0;i<4*n;i+=2){
      const a=ij[i]*2,b=ij[i+1]*2;len+=Math.hypot(p[a]-p[b],p[a+1]-p[b+1]);
    }
    if(moved<n)throw Error("static positions");
    return {displacement:moved/n,edge:len/(2*n)};
  }
};
