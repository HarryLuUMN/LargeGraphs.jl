const {chromium}=require("playwright");
const fs=require("node:fs");
const esbuild=require("esbuild");
const path=require("node:path");
const out=process.argv[2], rounds=Number(process.argv[3]);
const methods=process.env.METHODS.split(",");
const bundle=esbuild.buildSync({entryPoints:[path.join(__dirname,"adapters.js")],bundle:true,
  minify:true,format:"iife",write:false,define:{"process.env.NODE_ENV":'"production"'}}).outputFiles[0].text;
const viewer=fs.readFileSync("assets/offline-viewer.js","utf8");
const previous=fs.readFileSync(path.join(out,"before.js"),"utf8");
async function trial(browser,n,method,xy,ij,i){
  const p=await browser.newPage({viewport:{width:1200,height:800},deviceScaleFactor:1});
  const guard=setTimeout(()=>{console.log("watchdog",method,n,i);void p.close().catch(()=>{})},180000);
  try{
    if(!i)p.on("console",msg=>{if(msg.type()==="error")console.log(method,msg.text().slice(0,200))});
    p.on("pageerror",e=>console.log("exception",method,String(e).slice(0,160)));
    await p.setContent('<style>body{margin:0}#plot,.large-graphs-jl-stage{width:1200px;height:800px}</style><div id="plot"><div class="large-graphs-jl-stage"></div></div><script type="application/json" id="plot-payload"></script>');
    await p.addScriptTag({content:bundle});
    if(method==="Previous"){
      await p.addScriptTag({content:previous+"\nwindow.previous=window.LargeGraphsOffline;"});
      await p.evaluate(s=>{document.getElementById("plot-payload").textContent=s},fs.readFileSync(path.join(out,n+".json"),"utf8"));
    }
    if(method!=="D3"){
      let src=viewer;
      if(method==="read"||method==="wholeRead")src=src.replace("{alpha:false}","{willReadFrequently:true}");
      else if(method!=="opaque")src=src.replace("{alpha:false}","{}");
      if(method.startsWith("whole")){
        src=src.replace("const w=Math.min(width+margin","let w=Math.min(width+margin")
          .replace("const h=Math.min(height+margin","let h=Math.min(height+margin")
          .replace("if (w<=0 || h<=0)", "if(zoom===1&&panX===0&&panY===0){w=width;h=height;left=top=0;} if (w<=0 || h<=0)")
          .replace("ctx.fillRect(0,0,width,height);","if(!image||image.width!==width||panX!==0||panY!==0)ctx.fillRect(0,0,width,height);");
      }
      if(method==="border")src=src.replace("ctx.fillRect(0,0,width,height);",
        "if(image&&panX===0&&panY===0){ctx.fillRect(0,0,width,top);ctx.fillRect(0,top,left,image.height);ctx.fillRect(left+image.width,top,width,image.height);ctx.fillRect(0,top+image.height,width,height)}else ctx.fillRect(0,0,width,height);");
      if(method==="transparent")src=src.replace("ctx.fillRect(0,0,width,height);","ctx.clearRect(0,0,width,height);");
      await p.addScriptTag({content:src});
      method="LargeGraphs";
    }
    const res=await p.evaluate(async ([method,a,b])=>{
      const data=s=>Uint8Array.fromBase64(s).buffer;
      const xy=new Float32Array(data(a)), ij=new Uint32Array(data(b));
      if(method!=="Previous" && method!=="LargeGraphs") document.getElementById("plot").replaceChildren();
      return Promise.race([window.measure(method,xy,ij),
        new Promise((_,reject)=>setTimeout(()=>reject(Error("render timeout")),150000))]);
    },[method,xy,ij]);
    if(!i)fs.writeFileSync(path.join(out,n+"-"+method+".png"),
      Buffer.from((await p.evaluate(()=>window.snapshot)).split(",")[1],"base64"));
    const [blue,ink,,l,r,t,b]=res.first;
    if(blue<100 || ink<=blue || ink>=960000 || (b-t<680 && r-l<1060) ||
       (n!=="1000000" && (res.second[2]<100 || res.third[2]<100))) res.invalid="missing layer, bounds or camera motion";
    return res;
  }finally{clearTimeout(guard);await p.close()}
}
(async()=>{
  const browser=await chromium.launch({args:["--disable-accelerated-2d-canvas","--enable-unsafe-swiftshader","--use-angle=swiftshader"]});
  console.log("Chromium",browser.version());
  try{
    for(const n of process.argv.slice(4)){
      const xy=fs.readFileSync(path.join(out,n+".xy")).toString("base64");
      const edges=fs.readFileSync(path.join(out,n+".ij"));
      const ij=edges.toString("base64"), failed=new Set();
      for(let i=0;i<=rounds;i++){
        for(let j=0;j<methods.length;j++){
          const method=methods[(i*3+j)%methods.length];
          if(failed.has(method))continue;
          if(!i)console.log("start",n,method,i);
          let row={method,n:Number(n),m:edges.length/8,i,j};
          try{
            Object.assign(row,await trial(browser,n,method,xy,ij,i));
          }catch(e){row.error=String(e).slice(0,380);failed.add(method)}
          console.log("sample",JSON.stringify(row));
          fs.appendFileSync(path.join(out,n==="1000000"?"capacity.jsonl":"browser.jsonl"),JSON.stringify(row)+"\n");
        }
      }
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
