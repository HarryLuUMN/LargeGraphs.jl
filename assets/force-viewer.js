(() => {
  const force64 = "AGFzbQEAAAABGQJgBH9/f38AYA5/f39/f39/f319fX19fwADAwIAAQUDAQACBg8CfwFBgIgEC38AQYCIBAsHKQQGbWVtb3J5AgAHcHJlcGFyZQAABHRpY2sAAQtfX2hlYXBfYmFzZQMBCqgbAvsCAQV/AkAgAUEBdCIEQQFIDQAgBEECcSEFQQAhBgJAIARBBEkNACAEQfz///8HcSEHQQAhBiAAIQQDQCACIAQoAgBBAnRqIgggCCgCAEEBajYCACACIARBBGooAgBBAnRqIgggCCgCAEEBajYCACACIARBCGooAgBBAnRqIgggCCgCAEEBajYCACACIARBDGooAgBBAnRqIgggCCgCAEEBajYCACAEQRBqIQQgByAGQQRqIgZHDQALCyAFRQ0AIAAgBkECdGohBANAIAIgBCgCAEECdGoiBiAGKAIAQQFqNgIAIARBBGohBCAFQX9qIgUNAAsLAkAgAUEBSA0AA0AgAiAAKAIAIgZBAnRqKAIAIQQgAiAAQQRqKAIAIghBAnRqKAIAIQUgA0EEaiAINgIAIAMgBjYCACADQQhqIASyIAUgBGqylTgCACADQQxqQwAAgD8gBCAFIAQgBUgbspU4AgAgAEEIaiEAIANBEGohAyABQX9qIgENAAsLC6gYCQN/AX0Cfwd9Dn8BfQF/BX0DfAJAIARBAUgNAEEAIQ4DQCABIANBBGooAgBBA3QiD2oiECAQKgIEIhFDAAAAACARIAAgD2oiEioCBJIgACADKAIAQQN0Ig9qIhMqAgSTIAEgD2oiDyoCBJMiESASKgIAIBAqAgAiFJIgEyoCAJMgDyoCAJMiFSAVlCARIBGUkpEiEUO9N4Y1XSISGyAIIANBDGoqAgCUQwAAgD8gCkMAAIA/IBEgEhuVk5QiFpQiFyADQQhqKgIAIhGUkzgCBCAQIBQgEUMAAIA/QwAAgL8gDkEBcRsgFSASGyAWlCIVlJM4AgAgDyAXQwAAgD8gEZMiEZQgDyoCBJI4AgQgDyAVIBGUIA8qAgCSOAIAIANBEGohAyAEIA5BAWoiDkcNAAsLAkACQAJAIAlDAAAAAF5FDQAgACoCBCEYIAAqAgAhGQJAAkAgAkECTg0AIBghFCAZIRYMAQtBASEDIAJBf2oiD0EBcSEOAkACQCACQQJHDQAgGSEWIBghFAwBCyAAQRRqIQMgD0F+cSEQQQAhDyAZIRYgGCEUA0AgAyoCACIRIANBeGoqAgAiFSAUIBUgFF4bIhQgESAUXhshFCARIBUgGCAVIBhdGyIVIBEgFV0bIRggA0F8aioCACIRIANBdGoqAgAiFSAWIBUgFl4bIhYgESAWXhshFiARIBUgGSAVIBldGyIVIBEgFV0bIRkgA0EQaiEDIBAgD0ECaiIPRw0ACyAPQQFqIQMLIA5FDQAgACADQQN0aiIDKgIEIhEgFCARIBReGyEUIBEgGCARIBhdGyEYIAMqAgAiESAWIBEgFl4bIRYgESAZIBEgGV0bIRkLAkAgByAHbEEEdCIDRQ0AIAZBACAD/AsACyAHskMAAIA/IBYgGZMiESAUIBiTIhUgESAVXhsiESARQwAAgD9dG5UhGgJAIAJBAUgNACAHQX9qIQ8gACEQIAUhDkEAIRIDQCAOIAYgDyAaIBBBBGoqAgAiESAYk5T8ACIDQQAgA0EAShsiAyAPIANIGyAHbEEEdGogDyAaIBAqAgAiFSAZk5T8ACIDQQAgA0EAShsiAyAPIANIG0EEdGoiAygCDDYCACADIBJBAWoiEjYCDCADIBUgAyoCAJI4AgAgAyARIAMqAgSSOAIEIAMgAygCCEEBajYCCCAQQQhqIRAgDkEEaiEOIAIgEkcNAAsLIAYhGwJAIAdBA0gNACAGIQQgByEcA0AgHEEEdCEdIBxBBXQhHiAcQQF2Ih9BBHQhICAEIBwgHGxBBHQiIWohG0EAISJBACEjA0BBACEkIB0hDiAiIRIgISETA0AgBCAOaiIDQRhqKAIAISUgA0EIaigCACEmIAQgEmoiD0EYaigCACEnIA9BCGooAgAhKCAEIBNqIhBBDGpBADYCACAQQQhqICUgJiAnIChqamo2AgAgA0EQaioCACERIAMqAgAhFSAPKgIAIRQgD0EQaioCACEWIBBBBGogD0EEaioCACAPQRRqKgIAkiADQQRqKgIAkiADQRRqKgIAkjgCACAQIBEgFSAUIBaSkpI4AgAgDkEgaiEOIBJBIGohEiATQRBqIRMgJEECaiIkIBxJDQALIB0gHmohHSAiIB5qISIgISAgaiEhICNBAmoiIyAcSQ0ACyAcQQVLIQMgGyEEIB8hHCADDQALCwJAIAYgG0HAAGoiEE8NACAGIQMDQAJAIANBCGooAgAiD0ECSA0AIAMgAyoCACAPsyIRlTgCACADQQRqIg8gDyoCACARlTgCAAsgA0EQaiIDIBBJDQALCyACQQFIDQEgCCAJlCEpIAdBf2ohH0EAIRIDQCAfIBogACASQQN0IipqIgMqAgAiFyAZk5T8ACIPQQAgD0EAShsiDyAfIA9IGyEoQwAAAAAhEQJAAkAgHyAaIAMqAgQiCCAYk5T8ACIDQQAgA0EAShsiAyAfIANIGyInQX9qIgNBACADQQBKGyIEIB8gJ0EBaiIDIB8gA0gbIiRMDQBDAAAAACEVDAELQwAAAAAhFSAoQX9qIgNBACADQQBKGyIlIB8gKEEBaiIDIB8gA0gbIhNKDQBDzcxMP0PNzEy/IBJBAnEbIStDmpkZP0OamRm/IBJBAXEbISxDAAAAACEVQwAAAAAhEQNAIAYgBCAHbEEEdGohDiAlIRADQAJAAkAgDiAQQQR0aiIDKAIIIg9BgQFIDQAgDyAnIARGICggEEZxa7MhLQJAAkACQCAXIAMqAgCTIhQgFJQgCCADKgIEkyIWIBaUkiIKQwAAgD9dDQAgFiEJIAohLgwBC0MAAIA/IS4gKyEJICwhLyAKQ8y8jCtdDQEgCpEhLiAWIQkLIBQhLwsgCSAtIC6VIhSUIBGSIREgLyAUlCAVkiEVDAELIAMoAgxBf2oiA0EASA0AA0ACQCASIANGDQACQAJAAkAgFyAAIANBA3RqIg8qAgCTIhQgFJQgCCAPKgIEkyIWIBaUkiIKQwAAgD9dDQAgFiEJIAohLgwBC0MAAIA/IS4gKyEJICwhLyAKQ8y8jCtdDQEgCpEhLiAWIQkLIBQhLwsgCUMAAIA/IC6VIhSUIBGSIREgLyAUlCAVkiEVCyAFIANBAnRqKAIAQX9qIgNBf0oNAAsLIBBBAWoiECATTA0ACyAEQQFqIgQgJEwNAAsLAkAgB0EDSA0AQ83MTD9DzcxMvyASQQJxGyEsQ5qZGT9DmpkZvyASQQFxGyEtIAchAyAGIRsDQAJAICdBfnEiD0F+aiIQQQAgEEEAShsiJSADIiAgD0EEaiIDICAgA0gbIhxODQAgICAoQX5xIgNBBGoiDyAgIA9IGyITIANBfmoiA0EAIANBAEobIh1MDQAgKEEBaiEkIChBf2ohBCAnQQFqISEgJ0F/aiEiIBsgIEEEdCIeICVsIB1BBHRqaiEmIBMgHWshIwNAICYhECAdIQ8gJiEDICMhDgJAAkAgJSAiSCAlICFKcg0AA0ACQAJAIA8gBEgNACAPICRMDQELIBBBCGooAgAiA0UNACADsiErAkACQAJAIBcgECoCAJMiFCAUlCAIIBBBBGoqAgCTIhYgFpSSIgpDAACAP10NACAWIQkgCiEuDAELQwAAgD8hLiAsIQkgLSEvIApDzLyMK10NASAKkSEuIBYhCQsgFCEvCyAJICsgLpUiFJQgEZIhESAvIBSUIBWSIRULIBBBEGohECATIA9BAWoiD0cNAAwCCwsDQAJAIANBCGooAgAiD0UNACAPsiErAkACQAJAIBcgAyoCAJMiFCAUlCAIIANBBGoqAgCTIhYgFpSSIgpDAACAP10NACAWIQkgCiEuDAELQwAAgD8hLiAsIQkgLSEvIApDzLyMK10NASAKkSEuIBYhCQsgFCEvCyAJICsgLpUiFJQgEZIhESAvIBSUIBWSIRULIANBEGohAyAOQX9qIg4NAAsLICYgHmohJiAlQQFqIiUgHEcNAAsLICdBAXUhJyAoQQF1ISggIEEBdiEDIBsgICAgbEEEdGohGyAgQQVLDQALCyABICpqIgMgFSAplCADKgIAkjgCACADIBEgKZQgAyoCBJI4AgQgEkEBaiISIAJHDQALCyACQQFIDQAgAkEBcSEOAkACQCACQQFHDQBEAAAAAAAAAAAhMEEAIQ9EAAAAAAAAAAAhMQwBCyACQf7///8HcSEQRAAAAAAAAAAAITBBACEPIAAhA0QAAAAAAAAAACExA0AgMSADKgIAu6AgA0EIaioCALugITEgMCADQQRqKgIAu6AgA0EMaioCALugITAgA0EQaiEDIBAgD0ECaiIPRw0ACwtBASEDIA5FDQEgMCAAIA9BA3RqIg8qAgS7oCEwIDEgDyoCALugITEMAQtEAAAAAAAAAAAhMUEAIQNEAAAAAAAAAAAhMAsCQCADRQ0AIDAgArciMqMgDLuhtiEUIDEgMqMgC7uhtiEWIAEgDUEDdGohDwNAAkACQCANDQAgD0IANwIADAELIAEgASoCAEOamRk/lCIROAIAIAFBBGoiAyADKgIAQ5qZGT+UIhU4AgAgACARIBaTIAAqAgCSOAIAIABBBGoiAyAVIBSTIAMqAgCSOAIACyABQQhqIQEgAEEIaiEAIA1Bf2ohDSACQX9qIgINAAsLCw==";
  let module;

  function create(xy, links, settings = {}) {
    if (!(xy instanceof Float32Array) || !(links instanceof Uint32Array) ||
        !xy.length || xy.length%2 || links.length%2) throw new TypeError("Expected coordinate and index pairs");
    const n=xy.length/2, m=links.length/2;
    const {strength=4000/n, distance=100, centerX=0, centerY=0}=settings;
    if(![strength,distance,centerX,centerY].every(x=>Number.isFinite(Math.fround(x))) ||
       strength<0||distance<0)throw new RangeError("Invalid force parameters");
    for(let i=0;i<xy.length;i++)if(!Number.isFinite(xy[i]))throw new RangeError("Nonfinite coordinate");
    for(let i=0;i<links.length;i++)if(links[i]>=n)throw new RangeError("Invalid endpoint");
    if(!module){
      const bytes=Uint8Array.fromBase64 ? Uint8Array.fromBase64(force64) :
        Uint8Array.from(atob(force64),c=>c.charCodeAt(0));
      module=new WebAssembly.Module(bytes);
    }
    const {memory,prepare,tick,__heap_base}=new WebAssembly.Instance(module).exports;
    const w=2**Math.min(9,Math.max(1,Math.ceil(Math.log2(n)/2)));
    const p=__heap_base.value,v=p+8*n, edges=v+8*n, next=edges+16*m, cells=next+4*n;
    const needed=cells+Math.max(8*m,16*Math.ceil(4*w*w/3));
    if(needed>0x7fffffff)throw new RangeError("Simulation exceeds 2 GiB");
    if(needed>memory.buffer.byteLength)memory.grow(Math.ceil((needed-memory.buffer.byteLength)/65536));
    const positions=new Float32Array(memory.buffer,p,n*2);
    positions.set(xy);
    new Uint32Array(memory.buffer,cells,2*m).set(links);
    prepare(cells,m,next,edges);
    let alpha=1,pinned=-1;
    const decay=Math.pow(.001,1/300);
    function step(count=1){
      if(!Number.isSafeInteger(count)||count<0)throw new RangeError("Invalid step count");
      for(let i=0;i<count;i++){
        alpha=pinned<0 ? alpha*decay : Math.max(.25,alpha*decay);
        tick(p,v,n,edges,m,next,cells,w,alpha,strength,distance,centerX,centerY,pinned);
      }
      return positions;
    }
    function pin(index,x,y){
      if(!Number.isInteger(index)||index<0||index>=n||![x,y].every(a=>Number.isFinite(Math.fround(a))))
        throw new RangeError("Invalid pin");
      pinned=index;
      positions[2*index]=x;
      positions[2*index+1]=y;
      alpha=Math.max(.25,alpha);
    }
    return {positions,step,pin,release(){pinned=-1},reheat(){alpha=1},get alpha(){return alpha}};
  }

  function attach(canvas, xy, links, camera, draw, settings) {
    const w=canvas.width, h=canvas.height;
    const sim=create(xy,links,{...settings,centerX:w/2,centerY:h/2});
    let frame=null,drag=-1;
    function animate(){
      frame=null;
      if(canvas.isConnected===false)return;
      sim.step();
      draw();
      if(sim.alpha>.001)start();
    }
    function start(){
      if(frame===null)frame=requestAnimationFrame(animate);
    }
    function stop(){
      if(frame!==null)cancelAnimationFrame(frame);
      frame=null;
    }
    function pointer(e){
      const {left,top,width,height}=canvas.getBoundingClientRect();
      const [k,x,y]=camera();
      return [w/2+((e.clientX-left)*w/width-w/2-x)/k,
              h/2+((e.clientY-top)*h/height-h/2-y)/k];
    }
    function grab(e){
      const [x,y]=pointer(e);
      const positions=sim.positions;
      let d2=(8/camera()[0])**2;
      drag=-1;
      for(let j=0;j<positions.length;j+=2){
        const d=(x-positions[j])**2+(y-positions[j+1])**2;
        if(d<d2){drag=j/2;d2=d}
      }
      if(drag<0)return false;
      sim.pin(drag,x,y);
      start();
      return true;
    }
    function move(e){
      if(drag<0)return false;
      sim.pin(drag,...pointer(e));
      return true;
    }
    function release(){drag=-1;sim.release()}
    if(settings.autostart!==false)start();
    return {positions:sim.positions,grab,move,release,start,stop,
      restart(){sim.reheat();start()},tick(k=1){sim.step(k);draw()}};
  }
  window.LargeGraphsForce={create,attach};
})();
