// HTML export path. Detect the first nonempty output, including library-owned WebGL canvases.
async function host(frame,job){
  const start=performance.now(), resp=await fetch('/host',{method:'POST',body:'render'});
  if(!resp.ok)throw Error(await resp.text());
  const data=JSON.parse(resp.headers.get('X-Stats')),html=await resp.text();
  const got=performance.now();
  const init=`<meta http-equiv="Content-Security-Policy" content="default-src 'self' blob: data: 'unsafe-inline' 'unsafe-eval'"><style>
    html,body{margin:0;width:1200px;height:800px;overflow:hidden} .wrapper{height:800px!important}
    </style><script>
    Object.defineProperty(window,'devicePixelRatio',{value:1});
    window.errors=[];
    window.addEventListener('error',e=>errors.push(e.message));
    window.addEventListener('unhandledrejection',e=>errors.push(String(e.reason)));
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,options){
      return get.call(this,type,type.startsWith('webgl')?{...options,preserveDrawingBuffer:true}:options);
    };<\/script>`;
  const loaded=new Promise(resolve=>frame.onload=resolve);
  frame.srcdoc="<!doctype html>"+init+html;
  main.append(frame);await loaded;
  const c=document.createElement('canvas');c.width=1200;c.height=800;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  const view=frame.contentWindow;
  let blue,gray,ink,layers;
  do{
    await new Promise(r=>requestAnimationFrame(r));
    const doc=frame.contentDocument;
    function find(el){
      const items=[...el.querySelectorAll("canvas,img")];
      for(const child of el.querySelectorAll('*'))if(child.shadowRoot)items.push(...find(child.shadowRoot));
      return items;
    }
    const els=find(doc).filter(el=>el.clientWidth>200&&el.clientHeight>200&&el.width>0&&el.height>0);
    layers=els.map(el=>[el.width,el.height]);
    if(!els.length)continue;
    ctx.fillStyle='#fff';ctx.fillRect(0,0,1200,800);
    for(const el of els)ctx.drawImage(el,0,0,1200,800);
    const pix=ctx.getImageData(0,0,1200,800).data;
    blue=0;gray=0;ink=0;
    for(let i=0;i<pix.length;i+=4){
      if(pix[i]<248)ink++;
      if(pix[i]+68<pix[i+2])blue++;
      else if(pix[i]<245)gray++;
    }
    if(blue>100&&gray>100&&ink<960000)break;
  }while(performance.now()-got<6000);
  const result={...data,layers,blue,gray,ink,total:performance.now()-start,delivery:got-start,
    errors:view.errors?.slice(0,4),invalid:!(blue>100&&gray>100&&ink<960000)?'image':null};
  if(!job.i)result.png=c.toDataURL().split(',')[1];
  if(result.invalid)result.reason=frame.contentDocument.body.innerText.slice(0,220);
  return result;
}
