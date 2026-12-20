'use strict';
function shader(n,G,cutoff,theta) {
  const wide=Number(G<=cutoff);
  let levels='', walk='', offset=0;
  for(let g=G;g>=2;g/=2) {
    const parent=offset+g*g;
    if(g>2) levels+=`
@compute @workgroup_size(128)
fn up${g}(@builtin(global_invocation_id) id:vec3u) {
  let i=id.x;
  if(i>=${g*g/4}u){return;}
  let a=${offset}u+2*(i%${g/2}u)+(i/${g/2}u)*${2*g}u;
  cells[${parent}u+i]=cells[a]+cells[a+1]+cells[a+${g}u]+cells[a+${g+1}u];
}`;
    const parentRadius=Number(g/2<=cutoff);
    walk+=`
  {
    let c=home/${G/g};
    let start=(c/2)*2;
    for(var y=max(0,start.y-${2*parentRadius});y<=min(${g-1},start.y+${1+2*parentRadius});y++){
      for(var x=max(0,start.x-${2*parentRadius});x<=min(${g-1},start.x+${1+2*parentRadius});x++){
        if(all(abs(vec2i(x,y)-c)<=vec2i(${Number(g<=cutoff)}))){continue;}
        let s=cells[${offset}+y*${g}+x];
        let delta=p-s.xy/max(1.0,s.z);
        rep+=delta*(s.z/max(dot(delta,delta),1e-12));
      }
    }
  }`;
    offset=parent;
  }
  const bh=`
  let span=vec2f(f32(atomicLoad(&box.xmax)-atomicLoad(&box.xmin)),f32(atomicLoad(&box.ymax)-atomicLoad(&box.ymin)))/65536.;
  let side=max(span.x,span.y);
  var g=2;
  var cell=vec2i(0);
  loop {
    let index=cell.y*g+cell.x;
    let s=cells[(G*G-g*g)*4/3+index];
    let delta=p-s.xy/max(1.,s.z);
    let width=side/f32(g);
    if(s.z>0.){
      if(any(cell!=home/(G/g)) && width*width<${theta*theta}*dot(delta,delta)){
        rep+=delta*(s.z/max(dot(delta,delta),1e-12));
      }else if(g<G){
        g*=2;cell*=2;continue;
      }else{
        var h=atomicLoad(&heads[index]);
        while(h>0u){
          let d=p-pos[h-1];
          rep+=d/max(dot(d,d),1e-12);
          h=links[h-1];
        }
      }
    }
    while(all((cell & vec2i(1))==vec2i(1))){
      cell/=2;g/=2;
    }
    if(g==1){break;}
    cell+=select(vec2i(1,0),vec2i(-1,1),(cell.x & 1)==1);
  }`;
  return `
const N=${n}u;
const G=${G};
struct Box { xmin:atomic<i32>, ymin:atomic<i32>, xmax:atomic<i32>, ymax:atomic<i32> }
@group(0) @binding(0) var<storage,read> pos:array<vec2f>;
@group(0) @binding(1) var<storage,read_write> outpos:array<vec2f>;
@group(0) @binding(2) var<storage,read> csr:array<u32>;
@group(0) @binding(3) var<storage,read_write> heads:array<atomic<u32>>;
@group(0) @binding(4) var<storage,read_write> links:array<u32>;
@group(0) @binding(5) var<storage,read_write> cells:array<vec4f>;
@group(0) @binding(6) var<storage,read_write> box:Box;
@group(0) @binding(7) var<storage,read_write> check:array<vec2f>;
@group(0) @binding(8) var<uniform> temp:vec4f;
fn coord(p:vec2f)->vec2i{
  let lo=vec2f(f32(atomicLoad(&box.xmin)),f32(atomicLoad(&box.ymin)));
  let hi=vec2f(f32(atomicLoad(&box.xmax)),f32(atomicLoad(&box.ymax)));
  return clamp(vec2i((p*65536.-lo)*f32(G)/max(hi-lo,vec2f(1.))),vec2i(0),vec2i(G-1));
}
@compute @workgroup_size(128)
fn reset(@builtin(global_invocation_id) id:vec3u){
  atomicStore(&heads[id.x],0u);
  if(id.x==0u){
    atomicStore(&box.xmin,2147483647);atomicStore(&box.ymin,2147483647);
    atomicStore(&box.xmax,-2147483647);atomicStore(&box.ymax,-2147483647);
  }
}
@compute @workgroup_size(128)
fn bounds(@builtin(global_invocation_id) id:vec3u){
  if(id.x>=N){return;}
  let q=vec2i(pos[id.x]*65536.);
  atomicMin(&box.xmin,q.x);atomicMin(&box.ymin,q.y);
  atomicMax(&box.xmax,q.x);atomicMax(&box.ymax,q.y);
}
@compute @workgroup_size(128)
fn scatter(@builtin(global_invocation_id) id:vec3u){
  let i=id.x;if(i>=N){return;}
  let c=coord(pos[i]);
  links[i]=atomicExchange(&heads[c.y*G+c.x],i+1);
}
@compute @workgroup_size(128)
fn sum(@builtin(global_invocation_id) id:vec3u){
  var h=atomicLoad(&heads[id.x]);
  var s=vec4f(0.);
  while(h>0u){s+=vec4f(pos[h-1],1.,0.);h=links[h-1];}
  cells[id.x]=s;
}
${levels}
@compute @workgroup_size(128)
fn stepFR(@builtin(global_invocation_id) id:vec3u){
  let i=id.x;if(i>=N){return;}
  let p=pos[i];let home=coord(p);
  var rep=vec2f(0.);
  ${theta ? bh : `for(var y=max(0,home.y-${wide});y<=min(G-1,home.y+${wide});y++){
    for(var x=max(0,home.x-${wide});x<=min(G-1,home.x+${wide});x++){
      var h=atomicLoad(&heads[y*G+x]);
      while(h>0u){
        let d=p-pos[h-1];
        rep+=d/max(dot(d,d),1e-12);
        h=links[h-1];
      }
    }
  }
  ${walk}`}
  check[i]=rep;
  var attr=vec2f(0.);
  var count=0u;
  for(var j=csr[i];j<csr[i+1];j++){
    count++;
    let d=pos[csr[N+1+j]]-p;
    attr+=d*length(d);
  }
  check[N+i]+=vec2f(1.,f32(count));
  let k=inverseSqrt(f32(N));
  let force=rep*k*k+attr/k;
  outpos[i]=p+force*min(1.,temp.x/max(length(force),1e-12));
}`;
}
const log=s=>{document.title='LG '+s.slice(0,90);document.querySelector('#log').textContent+=s+'\n';};
const report={ua:navigator.userAgent,trials:[]};
document.querySelector('#save').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)]));
  a.download='lg-grid-final.json';a.click();
};
function verify(pos,approx,final,csr,temp){
  if(![pos,approx,final].every(a=>a.every(Number.isFinite)))throw Error('nonfinite result');
  let replay=0,err=0,norm=0,dist=0,spread=0,move=0;
  const n=pos.length/2;
  for(let t=0;t<128;t++){
    const i=2*Math.floor((t+.5)*n/128);
    let x=0,y=0;
    for(let j=0;j<2*n;j+=2){
      const dx=pos[i]-pos[j],dy=pos[i+1]-pos[j+1],r=Math.max(dx*dx+dy*dy,1e-12);
      x+=dx/r;y+=dy/r;
    }
    let ax=0,ay=0;
    for(let j=csr[i/2];j<csr[i/2+1];j++){
      const b=2*csr[n+1+j],dx=pos[b]-pos[i],dy=pos[b+1]-pos[i+1],l=Math.hypot(dx,dy);
      ax+=dx*l;ay+=dy*l;
    }
    const fx=ax*Math.sqrt(n)+approx[i]/n,fy=ay*Math.sqrt(n)+approx[i+1]/n;
    const step=Math.min(1,temp/Math.max(Math.hypot(fx,fy),1e-12));
    replay=Math.max(replay,Math.hypot(final[i]-pos[i]-step*fx,final[i+1]-pos[i+1]-step*fy));
    err+=(x-approx[i])**2+(y-approx[i+1])**2;norm+=x*x+y*y;
  }
  for(let i=0;i<n;i++){
    const dx=final[2*i],dy=final[2*i+1];
    move+=Math.hypot(dx-pos[2*i],dy-pos[2*i+1]);
    spread+=Math.hypot(dx-final[0],dy-final[1]);
    for(let j=csr[i];j<csr[i+1];j++){
      const b=2*csr[n+1+j];
      dist+=Math.hypot(dx-final[b],dy-final[b+1]);
    }
  }
  if(!(spread>0&&norm>0&&move>0))throw Error('degenerate layout');
  if(!(replay<1e-5))throw Error("integration mismatch "+replay);
  return {replay,relativeL2:Math.sqrt(err/norm),meanEdge:dist/csr[n],meanMove:move/n};
}
async function trial(device,{n,data,...info},G,wide,seed,steps,theta){
  const csr=new Uint32Array(Uint8Array.fromBase64(data).buffer);
  if(csr[n]!==info.arcs||csr.length!==n+1+info.arcs)throw Error('CSR length');
  const B=GPUBufferUsage,q=device.queue,allocated=[];
  function buf(size,usage=B.STORAGE|B.COPY_DST|B.COPY_SRC){
    const b=device.createBuffer({size,usage});allocated.push(b);return b;
  }
  const xy=[buf(n*8),buf(n*8)],graph=buf(csr.byteLength),heads=buf(G*G*4),links=buf(n*4);
  const cells=buf(G*G*24),box=buf(16),check=buf(n*16),temp=buf(16,B.UNIFORM|B.COPY_DST);
  const read=buf(n*32,B.MAP_READ|B.COPY_DST);
  let state=seed;
  const init=Float32Array.from({length:n*2},()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296));
  q.writeBuffer(graph,0,csr);
  const module=device.createShaderModule({code:shader(n,G,wide,theta)});
  const errors=(await module.getCompilationInfo()).messages.filter(e=>e.type==='error');
  if(errors.length)throw Error(errors.map(e=>e.lineNum+' '+e.message).join('\n'));
  const layout=device.createBindGroupLayout({entries:Array.from({length:9},(_,binding)=>({
    binding,visibility:GPUShaderStage.COMPUTE,buffer:{type:binding===8?'uniform':[0,2].includes(binding)?'read-only-storage':'storage'}
  }))});
  const pipelineLayout=device.createPipelineLayout({bindGroupLayouts:[layout]});
  const groups=xy.map((p,i)=>device.createBindGroup({layout,entries:[p,xy[1-i],graph,heads,links,cells,box,check,temp].map((buffer,binding)=>({binding,resource:{buffer}}))}));
  const jobs=[['reset',G*G],['bounds',n],['scatter',n],['sum',G*G]];
  for(let g=G;g>2;g/=2)jobs.push(['up'+g,g*g/4]);
  jobs.push(['stepFR',n]);
  const pipes=await Promise.all(jobs.map(async([entryPoint,size])=>[await device.createComputePipelineAsync({
    layout:pipelineLayout,compute:{module,entryPoint}}),Math.ceil(size/128)]));
  function batch(count,temperature){
    q.writeBuffer(temp,0,new Float32Array([temperature,0,0,0]));
    const enc=device.createCommandEncoder(),pass=enc.beginComputePass();
    for(let i=0;i<count;i++){
      pass.setBindGroup(0,groups[i%2]);
      for(const [pipe,size] of pipes){pass.setPipeline(pipe);pass.dispatchWorkgroups(size);}
    }
    pass.end();q.submit([enc.finish()]);
  }
  q.writeBuffer(xy[0],0,init);batch(20,.02);await q.onSubmittedWorkDone();
  q.writeBuffer(xy[0],0,init);
  batch(1,.02);
  const probe=device.createCommandEncoder();
  probe.copyBufferToBuffer(check,0,read,0,n*8);
  probe.copyBufferToBuffer(xy[1],0,read,n*8,n*8);
  q.submit([probe.finish()]);await read.mapAsync(GPUMapMode.READ);
  const initial=verify(init,new Float32Array(read.getMappedRange(0,n*8)),new Float32Array(read.getMappedRange(n*8,n*8)),csr,.02);
  read.unmap();
  q.writeBuffer(check,0,new Float32Array(4*n));q.writeBuffer(xy[0],0,init);await q.onSubmittedWorkDone();
  const start=performance.now();
  for(let i=0;i<steps;i+=20)batch(20,.02*Math.pow(.005,i/steps));
  await q.onSubmittedWorkDone();
  const ms=(performance.now()-start)/steps;
  const enc=device.createCommandEncoder();
  [xy[1],check,xy[0]].forEach((b,i)=>enc.copyBufferToBuffer(b,0,read,i*n*8,n*8));
  enc.copyBufferToBuffer(check,n*8,read,n*24,n*8);
  q.submit([enc.finish()]);await read.mapAsync(GPUMapMode.READ);
  const result=verify(...[0,1,2].map(i=>new Float32Array(read.getMappedRange(i*n*8,n*8))),csr,.02*Math.pow(.005,(steps-20)/steps));
  const counts=new Float32Array(read.getMappedRange(n*24,n*8));
  let visits=0;
  for(let i=0;i<n;i++){
    if(counts[2*i]!==steps||counts[2*i+1]!==steps*(csr[i+1]-csr[i]))throw Error("work mismatch "+i);
    visits+=counts[2*i+1];
  }
  read.unmap();allocated.forEach(b=>b.destroy());
  return {...info,n,G,cutoff:theta?null:wide,theta,visits,steps,seed,ms,initial,...result};
}
async function main(){
  const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'});
  const device=await adapter.requestDevice();
  const {vendor,architecture,description,isFallbackAdapter}=adapter.info;
  report.adapter={vendor,architecture,description,isFallbackAdapter};
  log(JSON.stringify(report.adapter));
  if(isFallbackAdapter||!vendor)throw Error('No hardware GPU identified');
  device.onuncapturederror=e=>log(e.error.message);
  const methods=[[32,0],[256,0],[0,2],[0,1]];
  const order=[[0,1,3,2],[1,2,0,3],[2,3,1,0],[3,0,2,1]];
  for(const g of inputs)for(let i=0;i<8;i++)for(const j of order[i%4]){
    const [cutoff,theta]=methods[j],seed=101+i;
    const result=await trial(device,g,256,cutoff,seed,1000,theta);
    report.trials.push(result);
    log(g.name+' '+seed+' method '+j+' '+result.ms.toFixed(4)+' ms   error '+(100*result.relativeL2).toFixed(3)+'%');
  }
  log('Complete '+report.trials.map(r=>r.ms.toFixed(4)).join(' '));
  if(location.hash!=='#manual')document.querySelector('#save').click();
}
main().catch(e=>log(String(e)+' '+e.stack));

