const fs = require("node:fs");
const {createCanvas} = require("@napi-rs/canvas");
const {chromium} = require("playwright");
if (process.argv[2]==="gl") {
  const bytes=fs.readFileSync("frames/gl.rgb");
  const canvas=createCanvas(1600,920), ctx=canvas.getContext("2d");
  const image=ctx.createImageData(1600,920);
  for(let i=0;i<bytes.length/3;i++){
    for(let c=0;c<3;c++) image.data[4*i+c]=bytes[3*i+c];
    image.data[4*i+3]=255;
  }
  ctx.putImageData(image,0,0);
  fs.writeFileSync("frames/gl.png",canvas.toBuffer("image/png"));
  const preview=createCanvas(1000,575);
  preview.getContext("2d").drawImage(canvas,0,0,1000,575);
  fs.writeFileSync("frames/gl.jpg",preview.toBuffer("image/jpeg",79));
  process.exit(0);
}
function install() {
  let done=false,pending=false;
  function read(canvas){
    pending=false;
    const {width,height}=canvas;
    const target=document.createElement("canvas");
    target.width=width;target.height=height;
    const ctx=target.getContext("2d",{willReadFrequently:true});
    ctx.drawImage(canvas,0,0);
    const p=ctx.getImageData(0,0,width,height).data;
    const ms=performance.now();
    let bright=0;
    for(let i=0;i<p.length;i+=4) if(p[i+1]>95&&p[i+3]>0)bright++;
    if(bright<1000||bright>width*height*.9)return;
    done=true;
    const png=target.toDataURL().split(",")[1];
    for(let i=0;i<png.length;i+=65536) console.log("img "+png.slice(i,i+65536));
    console.log("frame "+JSON.stringify({width,height,ms,bright}));
  }
  function watch(proto,name){
    const draw=proto[name];
    proto[name]=function(...args){
      const result=draw.apply(this,args);
      if(!pending&&!done&&this.canvas.isConnected&&this.canvas.width===1600){
        pending=true;
        queueMicrotask(()=>read(this.canvas));
      }
      return result;
    };
  }
  watch(CanvasRenderingContext2D.prototype,"putImageData");
  for(const name of ["drawArrays","drawElements","drawElementsInstanced","drawArraysInstanced"])
    watch(WebGL2RenderingContext.prototype,name);
}
async function run(name){
  const browser=await chromium.launch({args:["--enable-unsafe-swiftshader"]});
  try{
    const page=await browser.newPage({viewport:{width:1600,height:920}});
    const chunks=[];
    page.on("console",msg=>{if(msg.text().startsWith("img "))chunks.push(msg.text().slice(4))});
    page.on("pageerror",e=>console.error(e.message.slice(0,250)));
    await page.addInitScript(install);
    const [msg]=await Promise.all([
      page.waitForEvent("console",{predicate:m=>m.text().startsWith("frame "),timeout:600000}),
      page.goto("http://127.0.0.1:8000/"+name+".html",{waitUntil:"commit",timeout:120000})]);
    console.log("BROWSER",name,msg.text());
    fs.writeFileSync("frames/"+name+".png",Buffer.from(chunks.join(""),"base64"));
    const before=await page.screenshot({timeout:180000});
    await page.mouse.move(795,420);
    await page.mouse.wheel(0,-300);
    await page.waitForTimeout(1600);
    const after=await page.screenshot({timeout:240000});
    console.log("WHEEL_CHANGED", name,!before.equals(after));
    fs.writeFileSync("frames/"+name+"-zoom.png",after);
  }finally{await browser.close()}
}
run(process.argv[2]).catch(e=>{console.error(e);process.exit(1)});
