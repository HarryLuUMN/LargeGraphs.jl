// Interactive comparison from the same binary edge list and seeded initial positions.
// A grab, 12 pinned frames and 3 released frames. Timings include a full pixel read.
async function live({n,method,i}){
  const root=document.getElementById('plot'),read=readback(root);
  const input=await (await fetch('/inputs/'+n+'.ij')).arrayBuffer();
  if(method!=='LargeGraphs')root.replaceChildren();
  await waitFrame();
  const t=clock(), links=new Uint32Array(input),xy=new Float32Array(2*n);
  let seed=42;
  for(let i=0;i<xy.length;i++){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    xy[i]=(i%2?400:600)+700*(seed/4294967296-.5);
  }
  const charge=4000/n;
  let step,grab,drag,release,point;
  if(method==='LargeGraphs'){
    const view=LargeGraphsOffline.renderBuffers('plot',xy,links,{simulation:{
      screenCoordinates:true,autostart:false,strength:charge,distance:100}});
    const motion=view.motion,box=root.querySelector('canvas').getBoundingClientRect();
    const pointer=(x,y)=>({clientX:box.left+x*box.width/1200,clientY:box.top+y*box.height/800});
    step=()=>motion.tick();
    grab=(x,y)=>{if(!motion.grab(pointer(x,y)))throw Error('grab missed');motion.stop()};
    drag=(x,y)=>motion.move(pointer(x,y));
    release=()=>motion.release();
    point=()=>[motion.positions[0],motion.positions[1]];
  }else{
    const nodes=Array.from({length:n},(_,i)=>({x:xy[2*i],y:xy[2*i+1]}));
    const edges=Array.from({length:links.length/2},(_,i)=>({source:links[2*i],target:links[2*i+1]}));
    const sim=d3.forceSimulation(nodes).stop().force('center',d3.forceCenter(600,400))
      .force('charge',d3.forceManyBody().strength(-charge)).force('link',d3.forceLink(edges).distance(100));
    const c=d3.select(root).append('canvas').attr('width',1200).attr('height',800).node().getContext('2d');
    const draw=()=>{
      c.fillStyle='white';c.fillRect(0,0,1200,800);
      c.strokeStyle='rgba(148,163,184,.7)';c.fillStyle='#2563eb';
      for(let k=0;k<edges.length;k+=256){
        c.beginPath();
        for(let i=k;i<Math.min(k+256,edges.length);i++){
          const {source:s,target:d}=edges[i];c.moveTo(s.x,s.y);c.lineTo(d.x,d.y)
        }c.stroke();
      }
      for(let k=0;k<n;k+=256){
        c.beginPath();
        for(let i=k;i<Math.min(k+256,n);i++){
          const {x,y}=nodes[i];c.moveTo(x+2.4,y);c.arc(x,y,2.4,0,2*Math.PI)
        }c.fill();
      }
    };
    let pinned;
    grab=(x,y)=>{pinned=sim.find(x,y,8);drag(x,y)};
    drag=(x,y)=>{pinned.fx=x;pinned.fy=y};
    release=()=>{pinned.fx=pinned.fy=null};
    point=()=>[nodes[0].x,nodes[0].y];step=()=>{sim.tick();draw()};draw();
  }
  const first=read(),initial=clock()-t;
  const times=[],released=[],origin=point();
  const begin=clock();grab(...origin);
  for(let k=1;k<=12;k++){
    const x=origin[0]+4*k,y=origin[1]+k,tick=clock();drag(x,y);step();read();
    times.push(clock()-tick);
    const p=point();if(Math.hypot(p[0]-x,p[1]-y)>.01)throw Error('pin mismatch');
  }
  const elapsed=clock()-begin;release();let last;
  for(let k=0;k<3;k++){const tick=clock();step();last=read();released.push(clock()-tick)}
  const final=point(),changed=stats(last,first).changed;
  if(changed<100||!final.every(Number.isFinite))throw Error('no simulation');
  return {m:links.length/2,first:initial,drag:times,released,changed,total:initial+elapsed};
}
