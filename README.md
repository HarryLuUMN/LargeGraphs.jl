<p align="center">
  <img src="docs/tenra.webp" width="100%" alt="Tenra.jl">
</p>

# 天羅 · Tenra.jl

The Julia package formerly known as **LargeGraphs.jl** now uses `using Tenra`. The package UUID is unchanged. For the standalone browser engine, see [Tenra for JavaScript](https://github.com/HarryLuUMN/tenra).

**Fastest first frame on all 9 benchmark graphs** among seven viewers tested in CPU-only Chromium. At **100,000 nodes and 299,994 edges**, Tenra.jl drew the graph in **177 ms**. The fastest alternative, D3 Canvas, took **530 ms**.

Build interactive graphs in Julia, drag nodes in a live force layout, and share a self-contained HTML file that runs offline.

[Quick start](#quick-start) · [Interactive notebook](examples/PackedGraphs.ipynb) · [Million-node demo](examples/million/MillionGraphs.ipynb) · [Frozen pilot study](pilot-study/) · [Benchmark data](benchmarks/results/cross/tables.md) · [API](docs/src/api.md)

## Benchmarks

| Task | Nodes | Tenra.jl | Fastest alternative | Speedup |
| :--- | ---: | ---: | ---: | ---: |
| First frame | 1,000 | **13.6 ms** | D3 Canvas · 14.1 ms | 1.04× |
| First frame | 10,000 | **31.9 ms** | D3 Canvas · 67.6 ms | 2.12× |
| First frame | 100,000 | **177.1 ms** | D3 Canvas · 530.1 ms | 2.99× |
| Pan by 24 px | 100,000 | **3.7 ms** | D3 Canvas · 512.6 ms | 138.54× |
| Zoom to 1.08× | 100,000 | **134.8 ms** | D3 Canvas · 541.8 ms | 4.02× |
| Offscreen image | 100,000 | **147.3 ms** | Datashader · 630.6 ms | 4.28× |
| Force calculation | 20,000 | **16.8 ms** | Moonforce · 78.2 ms | 4.67× |
| Force step and redraw | 20,000 | **38.2 ms** | lightgraph · 257.5 ms | 6.74× |

**One million nodes, three million edges, 436 ms to first frame.** D3 Canvas took 1,912 ms on the same [community graph](examples/million/). This was a single capacity test, separate from the nine-graph comparison.

![First-frame and offscreen rendering times across seven graph sizes. Lower is faster.](benchmarks/results/cross/rendering.svg)

The table reports medians of five trials after warmup. Each comparison ran on one machine. The fixed-layout and live-layout suites used separate CPUs. Browser first-frame timing starts with coordinates and edges in memory and ends with all 1,200 × 800 pixels read back. It excludes layout, Julia startup and file loading. Chromium used software WebGL via SwiftShader. Hardware GPU performance remains untested.

[Full methodology](benchmarks/results/cross/README.md) · [All timings](benchmarks/results/cross/tables.md) · [Raw trials](benchmarks/results/cross/) · [Julia and GraphMakie comparison](benchmarks/results/frames/paired/README.md)

## Quick start

Install Tenra.jl and Graphs.jl in a Julia 1.9 or newer environment. For Jupyter, use the environment associated with your IJulia kernel.

```julia
using Pkg
Pkg.add(url="https://github.com/HarryLuUMN/tenra.jl.git")
Pkg.add("Graphs")
```

### Drag a node in a live graph

Run this in a notebook or a Julia session. The last line displays the graph inline in Jupyter. You can also open `network.html` in a browser.

```julia
using Graphs, Tenra

g = barabasi_albert(2_000, 2; seed=42)
xy = [(sqrt(i) * cos(2.4i), sqrt(i) * sin(2.4i)) for i in vertices(g)]

viewer = packed_graph(g, xy; simulation=true, config=SigmaConfig(height="600px"))
savehtml("network.html", viewer)
viewer
```

Drag a node to hold it in place, then release it to let the graph settle. Drag the background to pan and scroll to zoom. The simulation runs in the browser. Omit `simulation=true` to keep the supplied coordinates fixed.

### Let Julia compute the layout

Use the same graph to compute positions once and reuse them across views. Start Julia with `julia -t auto` to enable threaded layout.

```julia
data = layout_graph(g; layout=:force_directed, algorithm=:sfdp, iterations=80, seed=7)
positions = [(node.x, node.y) for node in data.nodes]

overview = packed_graph(g, positions)
savehtml("overview.html", overview)
overview
```

## Choose a viewer

| What you need | Start with | Example |
| --- | --- | --- |
| Fast pan and zoom with known positions | `packed_graph(g, xy)` | [Packed graphs](examples/PackedGraphs.ipynb) |
| A force layout that reacts to dragging | `packed_graph(g, xy; simulation=true)` | [Live simulation](examples/PackedGraphs.ipynb) |
| Labels, tooltips and neighbor selection | `render(nodes, edges; runtime=:sigma)` | [Notebook interactions](examples/demo_interactions.ipynb) |
| Multiple views of one layout | `layout_graph` followed by `assemble_graph` | [Staged pipeline](examples/demo_staged_pipeline.ipynb) |
| Experimental WebGPU rendering | `render(nodes, edges; runtime=:webgpu)` | [WebGPU demo](examples/demo_webgpu_runtime.ipynb) |

The packed viewer accepts a coordinate pair for every vertex in vertex order, one marker size, optional per-vertex RGB colors and straight edges. Use the Sigma.js viewer for labels, arrows, custom metadata and Julia interaction events.

### Start from plain Julia collections

```julia
using Tenra

nodes = [
    (id="a", label="Alice", color="#2563eb"),
    (id="b", label="Bo",    color="#059669"),
    (id="c", label="Cleo",  color="#d97706"),
]
edges = [(source="a", target="b"), (source="a", target="c")]

render(nodes, edges; layout=:circular, runtime=:sigma)
```

## How it works

- **Compact data.** The packed viewer stores Float32 coordinates and UInt32 edge endpoints in contiguous arrays. At 100,000 nodes, the standalone HTML file shrank from 28.21 MB to 4.29 MB.
- **WebAssembly rasterization.** The viewer draws antialiased edges and reuses precomputed coverage for circular markers. A 128 px margin lets short pans reuse pixels. Zooming redraws the scene.
- **Live forces.** The browser computes springs, damping and repulsion. A multilevel grid groups distant nodes so each update can skip many individual force calculations.

![Time per force step and time per complete frame, from 100 to 20,000 nodes.](benchmarks/results/cross/motion.svg)

<details>
<summary>Layout settings and browser requirements</summary>

The Julia SFDP solver uses [NetworkLayout.jl](https://juliagraphs.org/NetworkLayout.jl/stable/) for initialization. With `sfdp_method=:auto`, graphs below 128 vertices use NetworkLayout. From 128 vertices, synchronous updates run across Julia threads. From 1,500 vertices, the solver groups distant repulsion. Different solvers can produce different coordinates for the same seed. Use `:networklayout` for the original solver or `:direct` for synchronous all-pairs updates.

Live simulation requires WebAssembly and a canvas with each side between 73 and 4,096 CSS pixels and at most four million pixels overall. Outside these limits the viewer falls back to static pan and zoom. Moving nodes in a browser leaves the original Julia coordinates unchanged.

</details>

<details>
<summary>Use the renderer from JavaScript or rebuild the WebAssembly modules</summary>

Load [offline-viewer.js](assets/offline-viewer.js) for fixed positions. For moving positions, also load [force-viewer.js](assets/force-viewer.js). Supply a host element with a sized `.large-graphs-jl-stage` child and call `LargeGraphsOffline.renderBuffers(rootId, xy, links, options)`. Use interleaved Float32 coordinates and zero-based Uint32 endpoint pairs. Keep the coordinates immutable for the lifetime of the view.

Set `simulation: {autostart: false}` to control the layout with `view.motion.tick(k)`, `start()`, `stop()` or `restart()`. Use `view.setCamera(zoom, dx, dy)` for camera changes in screen pixels.

The compiled modules are embedded in the viewer scripts. To rebuild them, put LLVM clang and wasm-ld on your PATH and run the following from the repository root.

```sh
sh assets/raster/build.sh
sh assets/raster/build-force.sh
```

</details>

## Documentation and examples

Tenra.jl is in [alpha](docs/src/alpha-status.md). The packed viewer and live layout are experimental.

- [Notebook guide](docs/src/notebooks.md) · [Graphs.jl inputs](examples/demo_graphsjl.ipynb) · [Gallery](https://github.com/HarryLuUMN/LargeGraphGallery)
- [Layout guide](docs/src/layout-guide.md) · [Pipeline guide](docs/src/pipeline.md) · [API reference](docs/src/api.md)
- [Troubleshooting](docs/src/troubleshooting.md) · [Validation](docs/src/validation.md) · [Performance history](benchmarks/results/visualization.md)

Released under the [MIT License](LICENSE).
