const clock=()=>performance.now();
const waitFrame=()=>new Promise(r=>requestAnimationFrame(r));
function readback(root){
  const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=800;
  const c=canvas.getContext('2d',{willReadFrequently:true});
  return ()=>{
    c.fillStyle='#fff';c.fillRect(0,0,1200,800);
    const layers=Array.from(root.querySelectorAll('canvas')).filter(l=>l.clientWidth&&l.clientHeight&&l.style.visibility!=='hidden'&&l.style.opacity!=='0');
    layers.sort((a,b)=>(parseInt(a.style.zIndex)||0)-(parseInt(b.style.zIndex)||0));
    for(const layer of layers)c.drawImage(layer,0,0,1200,800);
    return c.getImageData(0,0,1200,800).data;
  };
}
function stats(p,prev){
  let ink=0,blue=0,changed=0,l=1200,r=0,t=800,b=0,gray=0;
  for(let i=0;i<p.length;i+=4){
    if(p[i]<249 || p[i+1]<249 || p[i+2]<249)ink++;
    if(prev&&(p[i]!==prev[i]||p[i+2]!==prev[i+2]))changed++;
    if(p[i]+68<p[i+2]){
      blue++;const x=(i/4)%1200,y=(i/4/1200)|0;
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
    }else if(p[i]<245)gray++;
  }
  return {blue,gray,ink,changed,l,r,t,b};
}
async function start({n,method,track,i,skipped}){
  if(skipped)return {error:skipped};
  if(track==="live")return live({n,method,i});
  const root=document.getElementById('plot'),read=readback(root);
  if(method!=='LargeGraphs')root.replaceChildren();
  const fixed=track!=='pipeline'&&track!=='direct';
  const a=fixed?await (await fetch('/inputs/'+n+'.xy')).arrayBuffer():null;
  const b=await (await fetch('/inputs/'+n+'.ij')).arrayBuffer();
  await waitFrame();
  const begin=clock(),ij=new Uint32Array(b);
  let layout,xy;
  if(!fixed){
    const resp=await fetch('/layout/'+n,{method:"POST",body:b});
    if(!resp.ok)throw Error(await resp.text());
    xy=new Float32Array(await resp.arrayBuffer());
    layout=Number(resp.headers.get('Layout-ms'));
  }else xy=new Float32Array(a);
  if(xy.length!==2*n)throw Error('input length');
  const t=clock(),move=await methods[method](root,xy,ij);
  const submit=clock()-t, first=read(), end=clock();
  const res={m:ij.length/2,layout,submit,first:end-t,total:end-begin,
    heapMB:performance.memory?.usedJSHeapSize/1e6,visibility:document.visibilityState,
    layers:Array.from(root.querySelectorAll('canvas'),c=>[c.width,c.height])};
  res.stats=stats(first);
  if(!i){
    const out=document.createElement('canvas');out.width=1200;out.height=800;
    out.getContext('2d').putImageData(new ImageData(first,1200,800),0,0);
    res.png=out.toDataURL().split(',')[1];
  }
  let last=first;
  res.pan=[];res.zoom=[];res.changed=[];
  const steps=track==='capacity'?[]:!fixed?[[1,24]]:[[1,24],[1,-12],[1,8],[1.08,8],[1.16,8],[1.04,8]];
  for(const [z,x] of steps){
    const before=clock();await move(z,x);const pixels=read();
    res[z===1?'pan':'zoom'].push(clock()-before);
    res.changed.push(stats(pixels,last).changed);last=pixels;
  }
  const {blue,gray,ink,l,r,t:top,b:bottom}=res.stats;
  if(blue<100||gray<100||ink>=960000||Math.max(bottom-top,r-l)<660)res.invalid='image';
  if(res.changed.some(x=>x<100))res.invalid='camera';
  if(!res.invalid&&track==='fixed' && n<=10000){
    // Pace frames by the browser, and finish each frame with an actual readback.
    const intervals=[];await waitFrame();let tick=clock();
    for(let j=0;j<8;j++){
      await move(1.04+0.01*j,8+2*j);read();await waitFrame();
      const next=clock();intervals.push(next-tick);tick=next;
    }
    res.intervals=intervals;
  }
  return res;
}
