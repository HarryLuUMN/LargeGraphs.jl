// Measure the actual offline files without Playwright transport in the interval.
const {chromium}=require("playwright");
const {pathToFileURL}=require("node:url");
const fs=require("node:fs"), path=require("node:path");
const out=process.argv[2], rounds=Number(process.argv[3]);
async function run(browser,n,method,i){
  const page=await browser.newPage({viewport:{width:1280,height:900},deviceScaleFactor:1});
  try{
    await page.addInitScript(()=>{
      window.addEventListener("DOMContentLoaded",()=>{
        const canvas=document.querySelector(".large-graphs-jl-stage canvas");
        const target=document.createElement("canvas");
        target.width=canvas.width;target.height=canvas.height;
        const ctx=target.getContext("2d",{willReadFrequently:true});
        ctx.drawImage(canvas,0,0);
        const data=ctx.getImageData(0,0,target.width,target.height).data;
        const ms=performance.now();
        let blue=0;
        for(let k=0;k<data.length;k+=4)if(data[k]+70<data[k+2])blue++;
        window.capture={ms,blue,width:target.width,height:target.height};
      });
    });
    await page.goto(pathToFileURL(path.join(out,n+"-"+method+".html")).href);
    const image=await page.evaluate(()=>window.capture);
    if(!image || image.blue<100 || image.width!==1200 || image.height!==800)
      throw Error("Bad export "+method+" "+n);
    fs.appendFileSync(path.join(out,"navigation.jsonl"),JSON.stringify({method,n:Number(n),i,...image})+"\n");
  }finally{await page.close()}
}
(async()=>{
  const browser=await chromium.launch({args:["--disable-accelerated-2d-canvas","--enable-unsafe-swiftshader","--use-angle=swiftshader"]});
  try{
    const order=["Packed","Previous"];
    for(const n of process.argv.slice(4)){
      for(let i=0;i<=rounds;i++){
        for(const name of order)await run(browser,n,name,i);
        order.reverse();
      }
      console.log("navigation complete",n);
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
