const {chromium}=require("playwright");
const fs=require("node:fs");
const path=require("node:path");
const methods=process.env.METHODS.split(",");
const rounds=+process.env.ROUNDS;
const sizes=process.env.SIZES.split(" ").map(Number);
async function run(browser,n,method,i){
  const page=await browser.newPage({viewport:{width:1200,height:800},deviceScaleFactor:1});
  try{
    await page.route('http://bench.local/**',async route=>{
      const file=path.basename(new URL(route.request().url()).pathname);
      if(!file)return route.fulfill({contentType:"text/html",body:
        '<style>body{margin:0}#g,.large-graphs-jl-stage{width:1200px;height:800px}</style><div id="g"><div class="large-graphs-jl-stage"></div></div>'});
      const src=file==="offline-viewer.js"||file==="force-viewer.js"?"assets/":"live/";
      if(!fs.existsSync(src+file))return route.abort();
      return route.fulfill({path:src+file,contentType:file.endsWith(".wasm")?"application/wasm":"text/javascript"});
    });
    page.on("pageerror",e=>console.log("exception",method,String(e).slice(0,200)));
    await page.goto("http://bench.local/");
    if(method==="networkD3")await page.evaluate(()=>{
      window.HTMLWidgets={widget:w=>{window.widget=w},dataframeToD3:f=>f};
    });
    const files={networkD3:["d3v4","network"],Lightgraph:["d3","lightgraph"],D3:["d3"],
      Moonforce:[],LargeGraphs:["offline-viewer","force-viewer"]};
    for(const name of files[method])await page.addScriptTag({url:"/"+name+".js"});
    await page.addScriptTag({path:"benchmarks/motion/trial.js"});
    const result=await page.evaluate(args=>window.trial(...args),[n,method]);
    if(!i&&result.frame)await page.screenshot({path:"live/"+method+n+".png"});
    if(!i && method==="LargeGraphs"){
      const [x,y]=await page.evaluate(()=>{
        const p=window.liveView.motion.positions;
        for(let i=0;i<p.length;i+=2)if(p[i]>50&&p[i]<1120&&p[i+1]>50&&p[i+1]<720)return [p[i],p[i+1]];
        throw Error("no visible node to drag");
      });
      await page.mouse.move(x,y);
      await page.mouse.down();
      await page.mouse.move(x+36,y+16,{steps:3});
      const pinned=await page.evaluate(([x,y])=>{
        const p=window.liveView.motion.positions;
        for(let i=0;i<p.length;i+=2)if(Math.hypot(p[i]-x,p[i+1]-y)<2)return true;
        return false;
      },[x+36,y+16]);
      await page.mouse.up();
      if(!pinned)throw Error("drag did not pin a node");
      result.drag=pinned;
    }
    return result;
  }finally{await page.close()}
}
(async()=>{
  const browser=await chromium.launch({args:["--disable-accelerated-2d-canvas"]});
  console.log("Chromium",browser.version());
  try{
    for(const n of sizes){
      for(let i=0;i<=rounds;i++){
        for(let j=0;j<methods.length;j++){
          const method=methods[(j+i)%methods.length];
          const row={n,m:2*n,i,j,method};
          try{Object.assign(row,await run(browser,n,method,i))}
          catch(e){row.error=String(e).slice(0,500);process.exitCode=1}
          fs.appendFileSync("live/motion.jsonl",JSON.stringify(row)+"\n");
          if(!i||row.error)console.log("trial",JSON.stringify(row));
        }
      }
      console.log("complete",n);
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
