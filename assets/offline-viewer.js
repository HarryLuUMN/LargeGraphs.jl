(function () {
  if (window.LargeGraphsOffline) {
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
    return {color: rgb(color), src, stride: canvas.width, tile, half};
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

  function render(rootId) {
    const root = document.getElementById(rootId);
    if (!root) {
      return null;
    }

    const stage = root.querySelector(".large-graphs-jl-stage");
    if (!stage) {
      return null;
    }

    const payload = parsePayload(root);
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

  window.LargeGraphsOffline = { render };
})();
