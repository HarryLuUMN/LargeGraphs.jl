(function () {
  const kernel64 = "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";
  if (window.LargeGraphsOffline?.renderPacked) {
    return;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function normalizePayload(rawPayload) {
    const payload = rawPayload && typeof rawPayload === "object" ? rawPayload : {};
    const config = payload.config && typeof payload.config === "object" ? payload.config : {};
    return {
      id: payload.id,
      config: {
        background: config.background ?? "#ffffff",
        labelDensity: config.labelDensity ?? 1,
      },
      nodes: Array.isArray(payload.nodes) ? payload.nodes : [],
      edges: Array.isArray(payload.edges) ? payload.edges : [],
    };
  }

  function parsePayload(root) {
    const payloadNode = root && document.getElementById(root.id + "-payload");
    if (!payloadNode) {
      return null;
    }
    try {
      return normalizePayload(JSON.parse(payloadNode.textContent || "{}"));
    } catch (_error) {
      return null;
    }
  }

  function boundsFromNodes(nodes) {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const node of nodes) {
      const x = Number(node.x) || 0;
      const y = Number(node.y) || 0;
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
    if (!Number.isFinite(minX) || !Number.isFinite(maxX) || !Number.isFinite(minY) || !Number.isFinite(maxY)) {
      return { minX: -1, maxX: 1, minY: -1, maxY: 1 };
    }
    if (Math.abs(maxX - minX) < 1.0e-9) {
      minX -= 1;
      maxX += 1;
    }
    if (Math.abs(maxY - minY) < 1.0e-9) {
      minY -= 1;
      maxY += 1;
    }
    return { minX, maxX, minY, maxY };
  }

  function rgb(value) {
    return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)
      ? parseInt(value.slice(1), 16) : null;
  }

  // One-pixel lines use two neighboring samples along the minor axis.
  // Accumulate source-over opacity so crossings retain their density.
  function stroke(mask, width, height, x, y, endX, endY) {
    const steep = Math.abs(endY - y) > Math.abs(endX - x);
    if (steep) {
      [x, y, endX, endY] = [y, x, endY, endX];
    }
    if (x > endX) {
      [x, y, endX, endY] = [endX, endY, x, y];
    }
    const major = steep ? height : width;
    const minor = steep ? width : height;
    if (x === endX || endX < 0 || x >= major ||
        Math.max(y, endY) < -0.5 || Math.min(y, endY) > minor + 0.5) return;
    const slope = (endY - y) / (endX - x);
    const first = Math.max(0, Math.floor(x));
    const last = Math.min(major, Math.ceil(endX));
    const step = Math.round(slope * 65536);
    let v = Math.round((y + (first + 0.5 - x) * slope - 0.5) * 65536);
    const across = steep ? 1 : width;
    const along = steep ? width : 1;
    let base = first * along;
    for (let i = first; i < last; i++, v += step, base += along) {
      const row = v >> 16;
      const idx = base + row * across;
      const a = ((v & 65535) * 179) >>> 16;
      if (row >= 0 && row < minor) {
        mask[idx] += ((255 - mask[idx]) * (179 - a) + 128) >>> 8;
      }
      if (row >= -1 && row < minor - 1) {
        const next = idx + across;
        mask[next] += ((255 - mask[next]) * a + 128) >>> 8;
      }
    }
  }

  // Sample a small atlas of subpixel positions with the platform's circle
  // rasterizer. Reuse only for identical opaque markers without visible labels.
  function markerAtlas(nodes, labels) {
    const color = nodes[0].color || "#2563eb";
    const size = Number(nodes[0].size) || 1;
    if (nodes.length < 2048 || size > 2 ||
        !nodes.every(n => (n.color || "#2563eb") === color &&
          (Number(n.size) || 1) === size && !(labels && n.label))) return null;
    return {...circleTiles(size), color:rgb(color)};
  }

  function circleTiles(size) {
    const radius = clamp(size * 2.4, 2, 14);
    const half = Math.ceil(radius) + 1;
    const tile = half * 2;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = tile * 16;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.beginPath();
        ctx.arc(x * tile + half + x / 16, y * tile + half + y / 16, radius, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
    const src = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    return {src, stride: canvas.width, tile, half};
  }

  function stampMarkers(atlas, mask, width, height, points, dx, dy) {
    const {src, stride, tile, half} = atlas;
    for (const point of points) {
      const x = Math.round((point.x + dx) * 16);
      const y = Math.round((point.y + dy) * 16);
      if (x < -16 * half || y < -16 * half ||
          x >= 16 * (width + half) || y >= 16 * (height + half)) continue;
      const left = (x >> 4) - half;
      const top = (y >> 4) - half;
      const start = ((y & 15) * stride + (x & 15)) * tile;
      const endX = Math.min(tile, width - left);
      const endY = Math.min(tile, height - top);
      for (let j = Math.max(0, -top); j < endY; j++) {
        const pos = (top + j) * width + left;
        const row = start + j * stride;
        for (let i = Math.max(0, -left); i < endX; i++) {
          const a = src[4 * (row + i) + 3];
          const previous = mask[pos + i] >>> 8;
          mask[pos + i] += Math.round((255 - previous) * a / 255) << 8;
        }
      }
    }
  }

  function edgeRaster(context, nodes, edges, background, labels) {
    const {width, height} = context.canvas;
    if (!nodes.length || edges.length < 512 || width * height > 4000000 ||
        Math.max(width, height) > 4096 || typeof context.createImageData !== "function") return null;
    const bg = rgb(background);
    const color = edges[0].color || "#94a3b8";
    const fg = rgb(color);
    // Opaque nodes cover the stroke caps. Delegate other styles to Canvas.
    if (bg === null || fg === null ||
        !edges.every(e => (e.color || "#94a3b8") === color && (Number(e.size) || 1) === 1) ||
        !nodes.every(n => !n.color || rgb(n.color) !== null)) return null;

    // Low byte: edge opacity. High byte: marker opacity.
    const atlas = markerAtlas(nodes, labels);
    const palette = new Uint32Array(atlas ? 65536 : 256);
    const bytes = new Uint8ClampedArray(palette.buffer);
    for (let i = 0; i < palette.length; i++) {
      const a = (i & 255) / 255;
      const b = (i >>> 8) / 255;
      for (let channel = 0; channel < 3; channel++) {
        const shift = 16 - 8 * channel;
        const base = ((bg >> shift) & 255) * (1 - a) + ((fg >> shift) & 255) * a;
        bytes[4 * i + channel] = atlas ? base * (1 - b) + ((atlas.color >> shift) & 255) * b : base;
      }
      bytes[4 * i + 3] = 255;
    }
    let mask, image, pixels;
    return function (points, endpoints, pad, bounds) {
      const left = Math.max(0, Math.floor(bounds.x0 + pad) - 8);
      const top = Math.max(0, Math.floor(bounds.y0 + pad) - 8);
      const w = Math.min(width, Math.ceil(bounds.x1 + pad) + 8) - left;
      const h = Math.min(height, Math.ceil(bounds.y1 + pad) + 8) - top;
      if (w <= 0 || h <= 0) return !!atlas;
      if (!image || w !== image.width || h !== image.height) {
        image = context.createImageData(w, h);
        mask = atlas ? new Uint16Array(w * h) : new Uint8Array(w * h);
        pixels = new Uint32Array(image.data.buffer, image.data.byteOffset, mask.length);
      } else {
        mask.fill(0);
      }
      const dx = pad - left;
      const dy = pad - top;
      for (let i = 0; i < endpoints.length; i += 2) {
        const a = points[endpoints[i]];
        const b = points[endpoints[i + 1]];
        stroke(mask, w, h, a.x + dx, a.y + dy, b.x + dx, b.y + dy);
      }
      if (atlas) stampMarkers(atlas, mask, w, h, points, dx, dy);
      for (let i = 0; i < mask.length; i++) pixels[i] = palette[mask[i]];
      context.save();
      context.resetTransform();
      context.putImageData(image, left, top);
      context.restore();
      return !!atlas;
    };
  }

  // Canvas startup is cheaper on small static graphs. Round caps keep the
  // marker radius in screen pixels and avoid a separate arc per vertex.
  function batchCanvas(canvas, xy, links, style) {
    const ctx=canvas.getContext("2d",{alpha:false});
    if(!ctx)return null;
    const {width:w,height:h}=canvas;
    const {cx,cy,fit,radius,background,nodeColor,edgeColor}=style;
    const points=new Float32Array(xy.length);
    let cache, detail, layer, triedGL=false;
    function prepareDetail(){
      triedGL=true;
      if(typeof WebGL2RenderingContext==="undefined")return;
      const target=document.createElement("canvas");
      target.width=w;target.height=h;
      try{detail=graphGL(target,xy,links,style)}catch(_){detail=null}
      if(!detail)return;
      layer=target;
      target.addEventListener("webglcontextlost",()=>{detail=layer=null});
    }
    function paint(zoom,x,y) {
      // Magnified strokes need subpixel coverage. Allocate the detail
      // renderer only on demand and retain the original pointer surface.
      if(zoom>=2 && w*h<=4000000 && Math.max(w,h)<=4096){
        if(!triedGL)prepareDetail();
        if(!detail && kernel())detail=wasmCanvas(ctx,kernel(),xy,links,style,null,radius/2.4);
        if(detail){
          detail.paint(zoom,x,y,null,true);
          if(layer)ctx.drawImage(layer,0,0);
          return;
        }
      }
      const scale=zoom*fit;
      for(let i=0;i<xy.length;i+=2){
        points[i]=w/2+x+(xy[i]-cx)*scale;
        points[i+1]=h/2+y+(cy-xy[i+1])*scale;
      }
      ctx.fillStyle=background;
      ctx.fillRect(0,0,w,h);
      ctx.lineCap="butt";ctx.lineWidth=1;ctx.strokeStyle=edgeColor+"b3";
      for(let i=0;i<links.length;){
        const end=Math.min(i+1024,links.length);
        ctx.beginPath();
        while(i<end){
          const a=links[i++]*2,b=links[i++]*2;
          ctx.moveTo(points[a],points[a+1]);ctx.lineTo(points[b],points[b+1]);
        }
        ctx.stroke();
      }
      ctx.lineCap="round";ctx.lineWidth=2*radius;ctx.strokeStyle=nodeColor;
      for(let i=0;i<points.length;){
        const end=Math.min(i+1024,points.length);
        ctx.beginPath();
        while(i<end){
          const a=points[i++],b=points[i++];
          ctx.moveTo(a,b);ctx.lineTo(a+.001,b);
        }
        ctx.stroke();
      }
    }
    function shift(x,y,capture){
      if(!cache){
        cache=document.createElement("canvas");
        cache.width=w;cache.height=h;
      }
      if(capture)cache.getContext("2d",{alpha:false}).drawImage(canvas,0,0);
      ctx.fillStyle=background;ctx.fillRect(0,0,w,h);
      ctx.drawImage(cache,x,y);
      return true;
    }
    return {paint,shift};
  }

  // Each edge instance fetches its two positions. The strip covers one pixel
  // on either side of the major axis. Its interpolated offset gives the same
  // linear coverage ramp as the two samples of the CPU rasterizer.
  function graphGL(canvas,xy,links,style) {
    const gl=canvas.getContext("webgl2",{alpha:false,antialias:false,depth:false,stencil:false,
      preserveDrawingBuffer:true,failIfMajorPerformanceCaveat:true});
    if(!gl)return null;
    const {width:w,height:h}=canvas;
    const {cx,cy,fit,radius,background,nodeColor,edgeColor}=style;
    const rows=Math.ceil(xy.length/2048);
    if((rows>2048 && rows>gl.getParameter(gl.MAX_TEXTURE_SIZE)) || w>gl.drawingBufferWidth || h>gl.drawingBufferHeight)return null;
    const program=gl.createProgram();
    function shader(type,source){
      const s=gl.createShader(type);
      gl.shaderSource(s,"#version 300 es\nprecision highp float;\nprecision highp int;\n"+source);
      gl.compileShader(s);gl.attachShader(program,s);gl.deleteShader(s);
    }
    shader(gl.VERTEX_SHADER,`
      layout(location=1) in uvec2 endpoints;
      uniform highp sampler2D positions;
      uniform vec4 transform;
      uniform vec2 center, pixel;
      uniform float diameter;
      uniform bool marker;
      out float offset;
      vec2 project(uint i) {
        vec2 p=texelFetch(positions,ivec2(i&1023u,i>>10u),0).xy;
        return (p-center)*transform.xy+transform.zw;
      }
      void main(){
        gl_PointSize=diameter;
        if(marker){
          gl_Position=vec4(project(uint(gl_VertexID)),0.,1.);
          offset=0.;
        }else{
          vec2 a=project(endpoints.x), b=project(endpoints.y);
          vec2 d=abs((a-b)/pixel);
          offset=(gl_VertexID&1)==0?-1.:1.;
          vec2 axis=d.x>=d.y?vec2(0.,pixel.y):vec2(pixel.x,0.);
          gl_Position=vec4((gl_VertexID<2?a:b)+axis*offset,0.,1.);
        }
      }`);
    shader(gl.FRAGMENT_SHADER,`
      uniform vec3 color;
      uniform float diameter;
      uniform bool marker;
      in float offset;
      out vec4 result;
      void main(){
        float a=marker?clamp(diameter*.5-.5-length(gl_PointCoord-.5)*diameter,0.,1.)
                      :.7*(1.-abs(offset));
        result=vec4(color,a);
      }`);
    gl.linkProgram(program);
    const edges=gl.createVertexArray();
    gl.bindVertexArray(edges);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,links,gl.STATIC_DRAW);
    gl.vertexAttribIPointer(1,2,gl.UNSIGNED_INT,0,0);
    gl.enableVertexAttribArray(1);gl.vertexAttribDivisor(1,1);
    gl.bindVertexArray(null);
    // The marker pass disables the integer input. Its default must also be integer.
    gl.vertexAttribI4ui(1,0,0,0,0);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.RG32F,1024,rows);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)||gl.getError()!==gl.NO_ERROR)return null;
    gl.useProgram(program);
    const colorOf=s=>{const c=rgb(s);return [(c>>16)/255,((c>>8)&255)/255,(c&255)/255]};
    const loc=name=>gl.getUniformLocation(program,name);
    const camera=loc("transform"),color=loc("color"),marker=loc("marker");
    const dx=2/w,dy=2/h,stroke=colorOf(edgeColor),fill=colorOf(nodeColor);
    gl.uniform2f(loc("center"),style.live?w/2:cx,style.live?h/2:cy);
    gl.uniform2f(loc("pixel"),dx,dy);
    gl.uniform1f(loc("diameter"),2*radius+2);
    gl.clearColor(...colorOf(background),1);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    const tail=xy.length%2048;
    let cache;
    function paint(zoom,x,y,motion,upload) {
      if(motion||upload){
        const verts=motion?motion.positions:xy;
        const full=tail?rows-1:rows;
        if(full)gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,1024,full,gl.RG,gl.FLOAT,verts);
        if(tail)gl.texSubImage2D(gl.TEXTURE_2D,0,0,full,tail/2,1,gl.RG,gl.FLOAT,verts,full*2048);
      }
      const scale=motion?zoom:fit*zoom;
      gl.uniform4f(camera,scale*dx,motion?-scale*dy:scale*dy,x*dx,-y*dy);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1i(marker,0);gl.uniform3fv(color,stroke);
      gl.bindVertexArray(edges);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,links.length/2);
      gl.bindVertexArray(null);
      gl.uniform1i(marker,1);gl.uniform3fv(color,fill);
      gl.drawArrays(gl.POINTS,0,xy.length/2);
    }
    function shift(x,y,capture) {
      if(!cache){
        const storage=gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER,storage);
        gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,w,h);
        cache=gl.createFramebuffer();
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,cache);
        gl.framebufferRenderbuffer(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,storage);
        if(gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
          gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);cache=null;return false;
        }
      }
      if(capture){
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,cache);
        gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);
      }
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,cache);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if(Math.abs(x)<w && Math.abs(y)<h)
        gl.blitFramebuffer(0,0,w,h,x,-y,w+x,h-y,gl.COLOR_BUFFER_BIT,gl.NEAREST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
      return true;
    }
    return {paint,shift};
  }

  function wasmCanvas(ctx,module,xy,links,style,colors,size) {
    const {cx,cy,sx,sy,fit,background,nodeColor,edgeColor}=style;
    const {width,height}=ctx.canvas;
    const n=xy.length/2;
    const rgba = c => (0xff000000 | (c&255)<<16 | (c&65280) | (c>>>16)&255) >>> 0;
    const bg=rgba(rgb(background)), fg=rgba(rgb(edgeColor)), ink=rgba(rgb(nodeColor));
    const {memory, paint:rasterize, atlas, __heap_base} = new WebAssembly.Instance(module).exports;
    const radius = clamp(size * 2.4, 2, 14), tile = 2 * (Math.ceil(radius) + 1);
    const points=__heap_base.value, indices=points+xy.byteLength, colorStart=indices+links.byteLength;
    const tiles=colorStart+(colors ? colors.byteLength : 0), mask=tiles+tile*tile*256;
    const margin=128, area=(width+2*margin)*(height+2*margin);
    const out=mask+area+(4-area%4)%4;
    const needed=out+4*area;
    if (needed>0x7fffffff) throw new RangeError("Scene exceeds 2 GiB");
    if (needed>memory.buffer.byteLength) memory.grow(Math.ceil((needed-memory.buffer.byteLength)/65536));
    const buffer=memory.buffer;
    const projected=new Float32Array(buffer,points,xy.length);
    new Uint32Array(buffer,indices,links.length).set(links);
    if(colors){
      const target=new Uint32Array(buffer,colorStart,n);
      for(let i=0;i<n;i++)target[i]=rgba(colors[i]);
    }
    atlas(tiles,tile,radius);
    let originX=0, originY=0, left, top, image;
    function present(panX,panY) {
      ctx.fillStyle=background;
      ctx.fillRect(0,0,width,height);
      if(image)ctx.putImageData(image,left+panX-originX,top+panY-originY);
    }
    function paint(zoom,panX,panY,motion) {
      originX=panX; originY=panY;
      const scale=fit*zoom, x0=width/2+panX, y0=height/2+panY;
      let x1=x0-sx*scale/2, x2=x0+sx*scale/2, y1=y0-sy*scale/2, y2=y0+sy*scale/2;
      if(motion){
        x1=y1=Infinity;x2=y2=-Infinity;
        const p=motion.positions;
        for(let i=0;i<p.length;i+=2){
          const x=(p[i]-width/2)*zoom+x0, y=(p[i+1]-height/2)*zoom+y0;
          x1=Math.min(x,x1);x2=Math.max(x,x2);
          y1=Math.min(y,y1);y2=Math.max(y,y2);
          projected[i]=x;projected[i+1]=y;
        }
      }
      left=Math.max(-margin,Math.floor(x1-8));
      top=Math.max(-margin,Math.floor(y1-8));
      const w=Math.min(width+margin,Math.ceil(x2+8))-left;
      const h=Math.min(height+margin,Math.ceil(y2+8))-top;
      if (w<=0 || h<=0) {image=null;present(panX,panY);return;}
      if(motion){
        for(let i=0;i<projected.length;i+=2){
          projected[i]-=left;
          projected[i+1]-=top;
        }
      }else for(let i=0;i<xy.length;i+=2){
        projected[i]=(xy[i]-cx)*scale+x0-left;
        projected[i+1]=(cy-xy[i+1])*scale+y0-top;
      }
      rasterize(points,n,indices,links.length/2,mask,out,w,h,bg,fg,ink,colors?colorStart:0,tiles,tile);
      const pixels=new Uint8ClampedArray(buffer,out,4*w*h);
      if(typeof ImageData!=="undefined") image=new ImageData(pixels,w,h);
      else {
        if(!image || image.width!==w || image.height!==h)image=ctx.createImageData(w,h);
        image.data.set(pixels);
      }
      present(panX,panY);
    }
    function shift(x,y) {
      if(Math.abs(x)>margin || Math.abs(y)>margin)return false;
      present(originX+x,originY+y);
      return true;
    }
    return {paint,shift,padded:true};
  }

  let compiled;
  function kernel() {
    if (compiled !== undefined) return compiled;
    try {
      const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(kernel64) :
        Uint8Array.from(atob(kernel64), c => c.charCodeAt(0));
      compiled = new WebAssembly.Module(bytes);
    } catch (_) {
      // Some notebook CSPs prohibit Wasm. Keep the JS rasterizer available.
      compiled = null;
    }
    return compiled;
  }

  // Public input uses interleaved Float32 coordinates, zero-based Uint32
  // endpoint pairs and optional per-vertex 0xRRGGBB colors.
  function renderBuffers(rootId, xy, links, options = {}) {
    if (!(xy instanceof Float32Array) || !(links instanceof Uint32Array) ||
        !xy.length || xy.length % 2 || links.length % 2) throw new TypeError("Expected coordinate and index pairs");
    const n = xy.length / 2;
    const {colors, size = 1, background = "#ffffff", nodeColor = "#2563eb",
           edgeColor = "#94a3b8"} = options;
    if (colors && (!(colors instanceof Uint32Array) || colors.length !== n)) throw new RangeError("Invalid colors");
    for (const c of [background, nodeColor, edgeColor]) if (rgb(c) === null) throw new TypeError("Expected #RRGGBB");
    if (!Number.isFinite(size) || size <= 0 || size > 2) throw new RangeError("Expected 0 < size <= 2");
    const root = document.getElementById(rootId);
    const stage = root && root.querySelector(".large-graphs-jl-stage");
    if (!stage) return null;
    const width = Math.max(1, Math.round(stage.clientWidth || stage.getBoundingClientRect().width || 1));
    const height = Math.max(1, Math.round(stage.clientHeight || stage.getBoundingClientRect().height || 1));
    let xmin=Infinity, xmax=-Infinity, ymin=Infinity, ymax=-Infinity;
    for (let i=0; i<xy.length; i+=2) {
      xmin=Math.min(xmin,xy[i]); xmax=Math.max(xmax,xy[i]);
      ymin=Math.min(ymin,xy[i+1]); ymax=Math.max(ymax,xy[i+1]);
    }
    if (![xmin,xmax,ymin,ymax].every(Number.isFinite)) throw new RangeError("Nonfinite coordinate");
    for (let i=0; i<links.length; i++) if (links[i]>=n) throw new RangeError("Invalid endpoint");
    const sx=xmax-xmin<1e-9 ? 2 : xmax-xmin, sy=ymax-ymin<1e-9 ? 2 : ymax-ymin;
    const cx=(xmin+xmax)/2, cy=(ymin+ymax)/2, fit=Math.min((width-72)/sx,(height-72)/sy);
    const style={cx,cy,sx,sy,fit,background,edgeColor,nodeColor,radius:clamp(size*2.4,2,14),live:!!options.simulation};
    function surface(){
      const c=document.createElement("canvas");
      c.width=width;c.height=height;
      c.style.cssText="width:100%;height:100%;touch-action:none;display:block";
      return c;
    }
    let canvas=surface(),engine,gpu=false;
    if(!colors && Math.min(width,height)>72 && typeof Path2D!=="undefined" && !options.software){
      if(!style.live && n+links.length/2<12000){
        engine=batchCanvas(canvas,xy,links,style);
      }else if(typeof WebGL2RenderingContext!=="undefined"){
        try{engine=graphGL(canvas,xy,links,style)}catch(_){engine=null}
        gpu=!!engine;
      }
      if(!engine)canvas=surface();
    }
    if(!engine){
      const module = kernel();
      if (!module || width*height>4000000 || Math.max(width,height)>4096 || Math.min(width,height)<=72) {
        const hex = c => "#" + (c&0xffffff).toString(16).padStart(6,"0");
        const nodes = Array.from({length:n}, (_,i)=>({id:i,x:xy[2*i],y:xy[2*i+1],size,
          color:colors ? hex(colors[i]) : nodeColor}));
        const edges = Array.from({length:links.length/2}, (_,i)=>({source:links[2*i],target:links[2*i+1],color:edgeColor}));
        return render(rootId, {nodes,edges,config:{background}}, true);
      }
      const ctx=canvas.getContext("2d",{willReadFrequently:true});
      if(!ctx)return null;
      engine=wasmCanvas(ctx,module,xy,links,style,colors,size);
    }
    stage.innerHTML="";
    stage.appendChild(canvas);
    let zoom=1,panX=0,panY=0,originX,originY,fullFrame,cached,drag,motion;
    if(options.simulation){
      if(!window.LargeGraphsForce)throw new Error("Load force-viewer.js before enabling simulation");
      const start=new Float32Array(xy.length);
      if(options.simulation.screenCoordinates)start.set(xy);
      else for(let i=0;i<xy.length;i+=2){
        start[i]=width/2+(xy[i]-cx)*fit;
        start[i+1]=height/2+(cy-xy[i+1])*fit;
      }
      motion=window.LargeGraphsForce.attach(canvas,start,links,()=>[zoom,panX,panY],draw,options.simulation);
    }
    function paint(upload){
      originX=panX;originY=panY;cached=false;
      const pad=style.radius+1;
      fullFrame=engine.padded || (Math.abs(panX)+sx*fit*zoom/2+pad<=width/2 &&
                                  Math.abs(panY)+sy*fit*zoom/2+pad<=height/2);
      engine.paint(zoom,panX,panY,motion,upload);
    }
    function draw(){paint(true)}
    function setCamera(k,x,y){
      if(![k,x,y].every(Number.isFinite))throw new RangeError("Invalid camera");
      const prev=zoom,dx=x-originX,dy=y-originY;
      zoom=clamp(k,.25,8);panX=x;panY=y;
      // A whole, uncut frame can be translated exactly by integer pixels.
      if(!motion && prev===zoom && fullFrame && Number.isInteger(dx) && Number.isInteger(dy) &&
         engine.shift(dx,dy,!cached)){cached=true;return}
      paint(false);
    }
    if(gpu){
      canvas.addEventListener("webglcontextlost",e=>e.preventDefault());
      canvas.addEventListener("webglcontextrestored",()=>{
        const restored=graphGL(canvas,xy,links,style);
        if(restored){engine=restored;draw()}
      });
    }
    canvas.addEventListener("wheel",e=>{
      e.preventDefault();
      setCamera(zoom*(e.deltaY>0?.92:1.08),panX,panY);
    },{passive:false});
    canvas.addEventListener("pointerdown",e=>{
      canvas.setPointerCapture(e.pointerId);
      drag=motion?.grab(e) ? null : [e.clientX-panX,e.clientY-panY];
    });
    canvas.addEventListener("pointermove",e=>{
      if(!motion?.move(e) && drag)setCamera(zoom,e.clientX-drag[0],e.clientY-drag[1]);
    });
    function release(){drag=null;motion?.release()}
    canvas.addEventListener("pointerup",release);
    canvas.addEventListener("pointercancel",release);
    canvas.addEventListener("lostpointercapture",release);
    draw();
    return {redraw:draw,setCamera,motion};
  }

  function render(rootId, supplied, fallback = false) {
    const root = document.getElementById(rootId);
    if (!root) {
      return null;
    }

    const stage = root.querySelector(".large-graphs-jl-stage");
    if (!stage) {
      return null;
    }

    const payload = supplied || parsePayload(root);
    if (!payload) {
      stage.textContent = "Unable to parse graph payload";
      return null;
    }

    stage.innerHTML = "";
    stage.style.position = "relative";

    const width = Math.max(1, Math.round(stage.clientWidth || stage.getBoundingClientRect().width || 1));
    const height = Math.max(1, Math.round(stage.clientHeight || stage.getBoundingClientRect().height || 1));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    stage.appendChild(canvas);

    const hint = document.createElement("div");
    hint.textContent = "Offline mode";
    hint.style.cssText = "position:absolute;right:12px;bottom:10px;font:600 11px/1.2 ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#334155;background:rgba(255,255,255,0.8);padding:4px 8px;border-radius:999px;border:1px solid rgba(148,163,184,0.35);";
    stage.appendChild(hint);

    const screen = canvas.getContext("2d");
    if (!screen) {
      return null;
    }

    const {nodes, edges} = payload;
    const positions = nodes.map(node => ({x: 0, y: 0, node}));
    const nodeMap = new Map();
    for (let i = 0; i < nodes.length; i++) nodeMap.set(String(nodes[i].id), i);
    const indices = new Uint32Array(2 * edges.length);
    let count = 0;
    for (const edge of edges) {
      const source = nodeMap.get(String(edge.source));
      const target = nodeMap.get(String(edge.target));
      if (source === undefined || target === undefined) continue;
      indices[2 * count] = source;
      indices[2 * count + 1] = target;
      edges[count++] = edge;
    }
    edges.length = count;
    const endpoints = indices.subarray(0, 2 * count);

    if (!fallback && nodes.length && edges.length>=512 && kernel()) {
      const size=Number(nodes[0].size)||1, edgeColor=edges[0].color||"#94a3b8";
      const background=payload.config.background||"#ffffff";
      if (size>0 && size<=2 && rgb(background)!==null && rgb(edgeColor)!==null &&
          nodes.every(n=>(Number(n.size)||1)===size && (!n.label || payload.config.labelDensity===0) &&
            rgb(n.color||"#2563eb")!==null && Number.isFinite(Math.fround(n.x)) && Number.isFinite(Math.fround(n.y))) &&
          edges.every(e=>(Number(e.size)||1)===1 && (e.color||"#94a3b8")===edgeColor)) {
        const xy=new Float32Array(2*nodes.length), colors=new Uint32Array(nodes.length);
        for(let i=0;i<nodes.length;i++){
          xy[2*i]=nodes[i].x; xy[2*i+1]=nodes[i].y;
          colors[i]=rgb(nodes[i].color||"#2563eb");
        }
        return renderBuffers(rootId,xy,endpoints,{colors,size,edgeColor,background});
      }
    }
    const baseBounds = boundsFromNodes(nodes);
    let zoom = 1;
    let panX = 0;
    let panY = 0;
    let dragStart = null;
    let originX = 0;
    let originY = 0;

    // Keep a bounded border around the viewport for small camera translations.
    const margin = 128;
    let context = screen;
    if (nodes.length + edges.length >= 1000 &&
        (width + 2 * margin) * (height + 2 * margin) <= 4000000) {
      const buffer = document.createElement("canvas");
      buffer.width = width + 2 * margin;
      buffer.height = height + 2 * margin;
      context = buffer.getContext("2d") || screen;
      if (context !== screen) {
        context.translate(margin, margin);
      }
    }

    const background = payload.config.background || "#ffffff";
    const raster = edgeRaster(context, nodes, edges, background, payload.config.labelDensity !== 0);

    function present() {
      screen.clearRect(0, 0, width, height);
      screen.drawImage(context.canvas, originX - panX + margin, originY - panY + margin,
        width, height, 0, 0, width, height);
    }

    function project() {
      const padding = 36;
      const spanX = baseBounds.maxX - baseBounds.minX;
      const spanY = baseBounds.maxY - baseBounds.minY;
      const sx = (width - 2 * padding) / spanX;
      const sy = (height - 2 * padding) / spanY;
      const scale = Math.min(sx, sy) * zoom;
      const cx = (baseBounds.minX + baseBounds.maxX) / 2;
      const cy = (baseBounds.minY + baseBounds.maxY) / 2;
      for (const p of positions) {
        p.x = (Number(p.node.x) - cx) * scale + width / 2 + panX;
        p.y = (cy - Number(p.node.y)) * scale + height / 2 + panY;
      }
      const halfX = Math.abs(spanX * scale) / 2;
      const halfY = Math.abs(spanY * scale) / 2;
      return {x0: width / 2 + panX - halfX, x1: width / 2 + panX + halfX,
              y0: height / 2 + panY - halfY, y1: height / 2 + panY + halfY};
    }

    function drawEdges() {
      context.lineCap = "round";
      context.globalAlpha = 0.7;
      let lastColor, lastWidth;
      for (let i = 0; i < edges.length; i++) {
        const edge = edges[i];
        const a = positions[endpoints[2 * i]];
        const b = positions[endpoints[2 * i + 1]];
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        const color = edge.color || "#94a3b8";
        const width = clamp(Number(edge.size) || 1, 0.5, 6);
        if (color !== lastColor) context.strokeStyle = lastColor = color;
        if (width !== lastWidth) context.lineWidth = lastWidth = width;
        context.stroke();
      }

      context.globalAlpha = 1;
    }

    function drawNodes() {
      let fill;
      for (const p of positions) {
        const node = p.node;
        const radius = clamp((Number(node.size) || 1) * 2.4, 2, 14);
        context.beginPath();
        context.arc(p.x, p.y, radius, 0, 2 * Math.PI);
        const color = node.color || "#2563eb";
        if (fill !== color) context.fillStyle = fill = color;
        context.fill();

        if (payload.config?.labelDensity !== 0 && node.label) {
          context.fillStyle = fill = "#0f172a";
          context.font = "500 12px ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
          context.textBaseline = "middle";
          context.fillText(String(node.label), p.x + radius + 4, p.y);
        }
      }
    }

    function draw() {
      originX = panX;
      originY = panY;
      const pad = context === screen ? 0 : margin;
      context.clearRect(-pad, -pad, width + 2 * pad, height + 2 * pad);
      context.fillStyle = background;
      context.fillRect(-pad, -pad, width + 2 * pad, height + 2 * pad);
      const bounds = project();
      if (!raster) drawEdges();
      const markersDrawn = raster && raster(positions, endpoints, pad, bounds);
      if (!markersDrawn) drawNodes();
      if (context !== screen) {
        present();
      }
    }

    canvas.addEventListener("wheel", function (event) {
      event.preventDefault();
      const direction = event.deltaY > 0 ? -1 : 1;
      const nextZoom = zoom * (1 + direction * 0.08);
      zoom = clamp(nextZoom, 0.25, 8);
      draw();
    }, { passive: false });

    canvas.addEventListener("pointerdown", function (event) {
      dragStart = { x: event.clientX, y: event.clientY, panX, panY };
      canvas.setPointerCapture(event.pointerId);
    });

    canvas.addEventListener("pointermove", function (event) {
      if (!dragStart) {
        return;
      }
      panX = dragStart.panX + (event.clientX - dragStart.x);
      panY = dragStart.panY + (event.clientY - dragStart.y);
      if (context !== screen && Math.abs(panX - originX) <= margin && Math.abs(panY - originY) <= margin) {
        present();
      } else {
        draw();
      }
    });

    function endDrag() {
      dragStart = null;
      if (!Number.isInteger(panX - originX) || !Number.isInteger(panY - originY)) {
        draw();
      }
    }

    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    draw();
    return { redraw: draw };
  }

  function renderPacked(rootId) {
    const data=JSON.parse(document.getElementById(rootId+"-payload").textContent);
    function unpack(str, Type) {
      let bytes;
      if (Uint8Array.fromBase64) bytes=Uint8Array.fromBase64(str);
      else {
        const raw=atob(str);
        bytes=new Uint8Array(raw.length);
        for(let i=0;i<raw.length;i++) bytes[i]=raw.charCodeAt(i);
      }
      if(new Uint8Array(new Uint32Array([1]).buffer)[0]!==1){
        const view=new DataView(bytes.buffer);
        for(let i=0;i<bytes.length;i+=4)view.setUint32(i,view.getUint32(i,true),false);
      }
      return new Type(bytes.buffer);
    }
    return renderBuffers(rootId,unpack(data.xy,Float32Array),unpack(data.links,Uint32Array),{
      ...data,colors:data.colors && unpack(data.colors,Uint32Array)
    });
  }

  window.LargeGraphsOffline = { render, renderBuffers, renderPacked };
})();
