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
      nodes: (Array.isArray(payload.nodes) ? payload.nodes : []).map(function (node) {
        return Object.assign({ size: 1 }, node);
      }),
      edges: (Array.isArray(payload.edges) ? payload.edges : []).map(function (edge) {
        return Object.assign({ size: 1 }, edge);
      }),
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

    const nodes = Array.isArray(payload.nodes) ? payload.nodes : [];
    const edges = Array.isArray(payload.edges) ? payload.edges : [];
    const nodeMap = new Map();
    const positions = nodes.map(function (node) {
      const point = { x: 0, y: 0, node };
      nodeMap.set(String(node.id), point);
      return point;
    });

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
    }

    function draw() {
      originX = panX;
      originY = panY;
      const pad = context === screen ? 0 : margin;
      context.clearRect(-pad, -pad, width + 2 * pad, height + 2 * pad);
      context.fillStyle = payload.config?.background || "#ffffff";
      context.fillRect(-pad, -pad, width + 2 * pad, height + 2 * pad);

      project();
      context.lineCap = "round";
      context.globalAlpha = 0.7;
      let lastColor, lastWidth;
      for (const edge of edges) {
        const a = nodeMap.get(String(edge.source));
        const b = nodeMap.get(String(edge.target));
        if (!a || !b) {
          continue;
        }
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
      for (const p of positions) {
        const node = p.node;
        const radius = clamp((Number(node.size) || 1) * 2.4, 2, 14);
        context.beginPath();
        context.arc(p.x, p.y, radius, 0, 2 * Math.PI);
        context.fillStyle = node.color || "#2563eb";
        context.fill();

        if (payload.config?.labelDensity !== 0 && node.label) {
          context.fillStyle = "#0f172a";
          context.font = "500 12px ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
          context.textBaseline = "middle";
          context.fillText(String(node.label), p.x + radius + 4, p.y);
        }
      }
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
