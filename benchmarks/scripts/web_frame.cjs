const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch({args:["--enable-unsafe-swiftshader"]});
  try {
    for (const n of [1000,2500,5000,10000,25000,50000,100000]) {
      for (let i=0; i<=3; i++) {
        const page = await browser.newPage({viewport:{width:1280,height:900}});
        page.on("pageerror",e=>console.error(e.message));
        await page.addInitScript(() => {
          for (const fn of ["drawArrays","drawElements","drawElementsInstanced","drawArraysInstanced"]) {
            const p=WebGL2RenderingContext.prototype, draw=p[fn];
            p[fn]=function(...args) {
              const result=draw.apply(this,args);
              if (!window.firstDraw && this.canvas.width>=1000) {
                this.finish();
                window.firstDraw=performance.now();
                console.log("frame-ms="+window.firstDraw);
              }
              return result;
            };
          }
        });
        const [event] = await Promise.all([
          page.waitForEvent("console", {predicate: msg => msg.text().startsWith("frame-ms="), timeout:180000}),
          page.goto("http://127.0.0.1:8000/"+n+"-"+i+".html", {waitUntil:"commit", timeout:120000})
        ]);
        const ms=Number(event.text().split("=")[1]);
        if (!(ms > 0)) throw new Error("Invalid frame time");
        console.log(JSON.stringify({n,i,firstWebGLDraw:ms}));
        await page.close();
      }
    }
  } finally {await browser.close();}
})();
