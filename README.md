<p align="center">
  <img src="new_logo.png" width="520" alt="LargeGraphs.jl logo">
</p>

# LargeGraphs

`LargeGraphs` is a lightweight Julia package for rendering interactive graph
visualizations with [Sigma.js](https://www.sigmajs.org/) in IJulia and Jupyter
notebooks. It accepts plain Julia collections, includes a lightweight batch of
classic layout algorithms, accepts `Graphs.jl` graph objects, produces
notebook-friendly HTML, and can export standalone HTML files for sharing
outside Julia.

## Why this package

- Targets notebook workflows where fast visual inspection matters.
- Accepts lightweight Julia data structures instead of requiring a graph type.
- Also works directly with `Graphs.jl` when a project already uses the Julia graph ecosystem.
- Keeps the package surface small enough to understand quickly.
- Supports standalone HTML export for demos and reports.

## Alpha status

`LargeGraphs` is currently best treated as an alpha-stage package for notebook-first graph visualization.

It is a good fit when you want:

- quick interactive graph views in IJulia or Jupyter
- direct rendering from plain Julia collections or `Graphs.jl`
- lightweight standalone HTML export for demos, reports, or sharing
- a small API surface that is easy to understand and adapt

It is not yet the right fit when you need:

- a long-term stable public API guarantee
- exhaustive layout controls comparable to dedicated graph drawing systems
- large-scale benchmark coverage across many datasets and machines
- polished production UX around packaging, hosting, and lifecycle management of exported assets

Current alpha focus:

- make the staged pipeline the clearest default workflow
- keep the fast `:sfdp` path stable and well-documented
- validate the core notebook flows with a small set of representative examples
- collect feedback from early users before widening the API surface further

The latest notebook smoke-check status is summarized in `docs/src/validation.md`.

If you are trying the package for the first time, start with:

1. `examples/demo_staged_pipeline.ipynb`
2. `examples/demo_notebook.ipynb`
3. `examples/demo_networklayout_layouts.ipynb`
4. `https://github.com/HarryLuUMN/LargeGraphGallery`

## Installation

### Add from a local checkout

```julia
using Pkg
Pkg.develop(path=".")
Pkg.instantiate()
```

### Add from a Git repository

```julia
using Pkg
Pkg.add(url="git@github.com:HarryLuUMN/LargeGraphs.jl.git")
```

### Notebook prerequisite

Install `IJulia` in the Julia environment that backs your notebook kernel:

```julia
using Pkg
Pkg.add("IJulia")
```

If the package is installed in one environment and the notebook kernel points
at another, `using LargeGraphs` will fail inside the notebook even if it works
from the terminal.

## Primary workflows

Use the staged pipeline as the default workflow, then choose one-shot rendering
or direct `Graphs.jl` input when that better matches your notebook.

| Workflow | Best for | Core calls |
| --- | --- | --- |
| Staged pipeline (recommended) | Reusing one layout across multiple renders/exports | `layout_graph` -> `assemble_graph` |
| One-shot convenience | Fast iteration in a single call | `render` |
| `Graphs.jl` input | Existing `Graphs.jl` projects | `render(g; node_mapper=..., edge_mapper=...)` |

### Staged pipeline (recommended)

```julia
using LargeGraphs

layouted = layout_graph(
    nodes,
    edges;
    layout=:force_directed,
    algorithm=:forceatlas2,
    iterations=60,
    seed=7,
)

viz = assemble_graph(
    layouted;
    config=SigmaConfig(height="520px", background="#f8fafc"),
)

display(viz)
savehtml("graph.html", viz)
```

### One-shot convenience

```julia
using LargeGraphs

nodes = [
    (id="a", size=3.0, label="A", color="#2563eb"),
    (id="b", size=2.5, label="B", color="#059669"),
    (id="c", size=2.0, label="C", color="#d97706"),
]

edges = [
    (source="a", target="b", size=0.8, color="#94a3b8"),
    (source="a", target="c", size=0.8, color="#cbd5e1"),
]

viz = render(
    nodes,
    edges;
    layout=:force_directed,
    algorithm=:sfdp,
    iterations=80,
    seed=7,
    height="520px",
    background="#f8fafc",
    hide_edges_on_move=true,
    max_node_size=12.0,
)

display(viz)
savehtml("graph.html", viz)
```

### Graphs.jl input

```julia
using Graphs
using LargeGraphs

g = path_graph(6)

viz = render(
    g;
    layout=:circular,
    node_mapper=v -> (id="v$v", label="Node $v", size=1.5),
    edge_mapper=e -> (source="v$(src(e))", target="v$(dst(e))", color="#94a3b8"),
)
```

## Notebook Usage

`SigmaGraph` implements HTML display, so a notebook cell only needs to evaluate
or `display` the value returned by `render(...)` or `graph(...)`.

The repository includes:

- `examples/demo_staged_pipeline.ipynb` for the recommended staged workflow.
- `examples/demo_notebook.ipynb` for the general notebook path.
- `examples/demo_networklayout_layouts.ipynb` for the current fast default layout path.
- `examples/demo_graphsjl.ipynb` for direct `Graphs.jl` rendering.
- `examples/demo_webgpu_runtime.ipynb` for the experimental WebGPU/WebGL runtime path.
- `examples/demo_gallery_build.ipynb` for the standalone gallery build workflow.
- `examples/demo_layout_functions.ipynb` for direct layout function comparison.
- `examples/demo_interactions.ipynb` for click/hover interaction and Julia-side state updates.
- `examples/demo_large_graph.jl` for script-based standalone export.
- `examples/README.md` for a workflow-oriented example index.

Typical notebook setup:

```julia
using Pkg
Pkg.activate(isdir(joinpath(pwd(), "src")) ? pwd() : joinpath(pwd(), ".."))
Pkg.instantiate()

using LargeGraphs
```

When a graph does not render in Jupyter, open the browser console first. The
viewer loads Sigma.js and Graphology as browser ESM modules, so frontend errors
usually show up there immediately.

## Gallery

The standalone gallery now lives in a separate repository:

- Repo: <https://github.com/HarryLuUMN/LargeGraphGallery>

This keeps the main `LargeGraphs.jl` package focused on the library, docs, and examples while the gallery evolves independently as a showcase/deployment surface.

## Benchmarks

A first rendering benchmark scaffold that compares `LargeGraphs` and `GraphMakie`
is available under `benchmarks/`.

Run a quick smoke benchmark from the repository root:

```bash
julia --project=benchmarks benchmarks/scripts/run_smoke.jl
```

Why this matters for early users:

- the current fast path is not just smaller on artifact size, it is also competitive on end-to-end smoke benchmarks
- the staged pipeline makes it easy to see where time is spent and to swap layout strategies without rewriting the rest of your workflow
- when you use `algorithm=:sfdp`, the package now has a clear default that is both practical and easy to explain

Current benchmark takeaway:

- in the latest smoke benchmark, `LargeGraphs` is faster than `GraphMakie` on the checked scenarios when using the `:sfdp` path
- exported artifacts are also much smaller, which is useful for notebook sharing and standalone HTML demos
- the benchmark suite is still intentionally small, so treat the current result as an encouraging signal rather than a final universal ranking

## NetworkLayout Integration

For large exploratory views, start Julia with `julia -t auto` and use
`algorithm=:sfdp`. The solver uses [NetworkLayout.jl](https://juliagraphs.org/NetworkLayout.jl/stable/)
for initialization and chooses a CPU implementation based on the number of nodes.

Typical usage:

```julia
viz = render(
    nodes,
    edges;
    layout=:force_directed,
    algorithm=:sfdp,
    iterations=80,
    seed=7,
)
```

With `sfdp_method=:auto`, graphs under 128 nodes use NetworkLayout. From
128 nodes, force updates run synchronously across Julia threads. From 1,500
nodes, the solver also approximates distant repulsion. This changes seeded
coordinates. Pass `sfdp_method=:networklayout` to reproduce the original
solver, or `:direct` to evaluate every pair with synchronous updates.

The [visualization benchmarks](benchmarks/results/visualization.md) cover
layout, assembly, export and offline canvas drawing. The speedup depends on
graph size, the thread count and the rendering stage.
The [same-host rendering study](benchmarks/results/frames/paired/README.md)
compares the old and new offline viewer against GraphMakie with CairoMakie,
GLMakie and WGLMakie. It reports separate offscreen and Chromium timings,
P95 values and paired bootstrap intervals across nine graphs.
The [offline canvas comparison](benchmarks/results/frames/batched/README.md)
includes seven graph sizes, two real networks, a million-node capacity test
and a breakdown of the time saved by each rendering change.

## API Overview

### Constructors

- `NodeSpec(id; x, y, size, label, color, attributes)`
- `EdgeSpec(source, target; id, size, label, color, attributes)`
- `SigmaConfig(; profile, width, height, background, camera_ratio, render_edge_labels, hide_edges_on_move, label_density, label_grid_cell_size, max_node_size, min_node_size)`

### Main functions

- `graph(nodes, edges; id, config, layout=nothing, layout_kwargs...)` normalizes graph data into a `SigmaGraph`.
- `graph(g::Graphs.AbstractGraph; id, config, layout=nothing, node_mapper, edge_mapper, layout_kwargs...)` normalizes a `Graphs.jl` graph into a `SigmaGraph`.
- `layout_graph(nodes, edges; layout=nothing, layout_kwargs...)` runs the layout stage and returns positioned nodes with normalized edges.
- `assemble_graph(layouted_or_nodes, edges=nothing; id, config, runtime=:auto, interaction_state, ...)` builds a `SigmaGraph` from already-positioned graph data.
- `render(nodes, edges; layout=nothing, runtime=:auto, kwargs..., layout_kwargs...)` builds a `SigmaGraph` with inline render options.
- `render(g::Graphs.AbstractGraph; layout=nothing, node_mapper, edge_mapper, runtime=:auto, kwargs..., layout_kwargs...)` renders a `Graphs.jl` graph directly.
- `InteractionState()` records click and hover events back into Julia when the graph is displayed in IJulia.
- `savehtml(path, graph; runtime=:auto)` writes a standalone HTML file.
- `savehtml(path, nodes, edges; runtime=:auto, kwargs...)` combines rendering and export in one call.
- `random_layout(nodes; seed, extent)` assigns random coordinates.
- `circular_layout(nodes; radius, start_angle)` places nodes on a circle.
- `grid_layout(nodes; columns, spacing)` places nodes on a centered grid.
- `orthogonal_layout(nodes, edges; extent, layer_spacing, component_spacing)` places nodes on a grid with alternating orthogonal levels.
- `spectral_layout(nodes, edges; extent, seed)` computes a spectral embedding from the graph Laplacian.
- `tree_layout(nodes, edges; algorithm=:layered, kwargs...)` runs tree-oriented layouts with `:layered` and `:radial`.
- `force_directed_layout(nodes, edges; algorithm=:fruchterman_reingold, backend=:auto, kwargs...)` runs a force-directed family with `:fruchterman_reingold`, `:kamada_kawai`, `:forceatlas2`, `:network_spring`, or `:sfdp`. The experimental CUDA path is available for Fruchterman-Reingold via `backend=:gpu` or `algorithm=:fruchterman_reingold_gpu`.
- `spring_layout(nodes, edges; iterations, seed, extent, gravity, cooling, backend=:auto)` remains as a compatibility alias for Fruchterman-Reingold and can also request the experimental GPU backend.

## Choose a layout

See `docs/src/layout-guide.md` for the full guide. Short version:

- `:random` for very large graphs and quick previews
- `:spectral` for denser graphs when you want cheap structure-aware placement
- `:tree` for rooted or hierarchical data
- `:force_directed` with `algorithm=:sfdp` as the recommended default for natural-looking layouts

### Layout usage

You can call a layout function directly when you want explicit positioned nodes:

```julia
positioned_nodes = circular_layout(nodes; radius=2.5)
viz = render(positioned_nodes, edges; height="520px")
```

Or you can let `render` apply the layout for you:

```julia
viz = render(nodes, edges; layout=:force_directed, algorithm=:sfdp, iterations=80, seed=3)
```

Tree-shaped data can use a tree-specific layout:

```julia
viz = render(nodes, edges; layout=:tree, algorithm=:layered, root="a", extent=2.0)
```

When you want to split layout from rendering, use the staged pipeline directly:

```julia
layouted = layout_graph(nodes, edges; layout=:force_directed, algorithm=:sfdp, iterations=80, seed=7)
viz = assemble_graph(layouted; config=SigmaConfig(height="520px"))
savehtml("graph.html", viz)
```

`layout` accepts:

- symbols: `:random`, `:circular`, `:grid`, `:orthogonal`, `:spectral`, `:tree`, `:spring`, `:force_directed`
- strings with the same names
- a custom callable of the form `(nodes, edges; kwargs...) -> positioned_nodes`

With `layout=:tree`, select the specific algorithm via `algorithm=`:
- `:layered`
- `:radial`

With `layout=:force_directed`, select the specific algorithm via `algorithm=`:
- `:fruchterman_reingold`
- `:fruchterman_reingold_gpu` (experimental alias for Fruchterman-Reingold on `backend=:gpu`)
- `:kamada_kawai`
- `:forceatlas2`
- `:network_spring`
- `:sfdp`

Set `backend=:gpu` to request the experimental CUDA-backed Fruchterman-Reingold implementation. `LargeGraphs` keeps CUDA as an optional weak dependency: if the `CUDA.jl` extension is not installed or the active machine does not have a functional CUDA runtime, the package warns once and falls back to the existing CPU solver.

```julia
layouted = layout_graph(
    nodes,
    edges;
    layout=:force_directed,
    algorithm=:fruchterman_reingold,
    backend=:gpu,
    iterations=120,
    seed=7,
)
```

## Rendering Profiles

The rendering pipeline accepts `profile=` in `SigmaConfig(...)`, `graph(...)`, `render(...)`, and `assemble_graph(...)`.

Available profiles:

- `:default` — current baseline viewer settings
- `:dense` — lower label density and hide edges while moving for denser graphs
- `:large` — more aggressive label reduction and smaller node sizing for larger graphs
- `:presentation` — stronger labels and larger node sizing for demos or screenshots

Explicit keyword arguments still override the profile defaults. For example:

```julia
viz = render(nodes, edges; profile=:large, label_density=0.8)
```

## Experimental WebGPU Runtime

`LargeGraphs` now includes an experimental browser runtime selected with
`runtime=:webgpu`.

Use it when you want:

- an opt-in GPU renderer that prefers WebGPU and falls back to WebGL in the browser
- the same Julia-side graph, layout, and interaction APIs as the default notebook path
- self-contained HTML export without relying on PixiJS CDNs

Typical usage:

```julia
viz = render(
    nodes,
    edges;
    layout=:force_directed,
    algorithm=:sfdp,
    runtime=:webgpu,
    height="560px",
)

display(viz)
savehtml("graph-webgpu.html", viz)
```

Current status:

- experimental and opt-in only
- targeted at the main notebook and standalone HTML workflows
- keeps the current Sigma.js runtime as the default and recommended baseline
- optimized first for correctness and workflow compatibility rather than the largest possible graphs

### Accepted input forms

Nodes can be provided as:

- `NodeSpec`
- named tuples such as `(id="a", x=0.0, y=1.0, color="#2563eb")`
- dictionaries with string or symbol keys
- tuples of the form `(id, x, y, size=1.0, label=nothing)`

Edges can be provided as:

- `EdgeSpec`
- named tuples such as `(source="a", target="b", size=0.8)`
- dictionaries with string or symbol keys
- tuples of the form `(source, target, size=1.0, label=nothing)`

You can also pass a `Graphs.jl` graph object directly to `graph(...)` or `render(...)`.
Use `node_mapper` and `edge_mapper` when you want labels, sizes, colors, or
extra attributes derived from graph vertices and edges.

## Notebook Interactions

The viewer now supports:

- hover tooltips
- click-to-select
- neighbor highlighting for the selected node
- optional Julia-side state updates through `IJulia`

Typical usage:

```julia
using LargeGraphs

state = InteractionState()
viz = render(
    nodes,
    edges;
    interaction_state=state,
    layout=:force_directed,
    iterations=80,
    hide_edges_on_move=true,
)

display(viz)
```

After you interact with the graph in the notebook, inspect the state from a new cell:

```julia
selected_node(state)
selected_neighbors(state)
hovered_node(state)
interaction_events(state)
```

Julia-side event updates require `IJulia` and are intended for notebook use.
The browser-side tooltip, selection, and highlight behavior still works in exported HTML.

Runtime choices:

- `runtime=:auto` keeps the existing default notebook/export behavior
- `runtime=:sigma` forces the Sigma.js browser runtime
- `runtime=:webgpu` requests the experimental PixiJS-backed runtime that prefers WebGPU and falls back to WebGL
- `runtime=:offline_canvas` forces the lightweight offline canvas export runtime

## Examples

### Save directly to HTML

```julia
savehtml(
    "report-graph.html",
    nodes,
    edges;
    layout=:grid,
    columns=4,
    width="100%",
    height="720px",
    background="#ffffff",
)
```

### Mix typed and untyped graph items

```julia
nodes = [
    NodeSpec("hub"; x=0.0, y=0.0, size=4.0, label="Hub", color="#1d4ed8"),
    Dict("id" => "leaf-1", "x" => -1.0, "y" => 0.5, "color" => "#0f766e"),
    (id="leaf-2", x=1.0, y=-0.2, color="#b45309"),
]

edges = [
    EdgeSpec("hub", "leaf-1"; size=0.7, color="#cbd5e1"),
    (source="hub", target="leaf-2", size=0.7, color="#cbd5e1"),
]

display(render(nodes, edges; render_edge_labels=false))
```

### Use a custom layout function

```julia
function diagonal_layout(nodes, edges; gap=1.0)
    [
        NodeSpec(node.id; x=index * gap, y=-index * gap, size=node.size, label=node.label, color=node.color, attributes=node.attributes)
        for (index, node) in pairs(nodes)
    ]
end

display(render(nodes, edges; layout=diagonal_layout, gap=0.75))
```

## Troubleshooting

### `using LargeGraphs` fails in the notebook

The notebook kernel is usually using a different Julia environment than the one
where the package was added. Activate the intended environment in the notebook
before importing the package.

### The output cell stays blank

Open the browser developer console. Frontend loading failures, blocked network
requests, or JavaScript module errors surface there.

### The exported HTML opens but the graph does not appear

The standalone HTML still loads Sigma.js dependencies from a CDN at runtime. If
the viewing environment blocks external network access, the graph cannot finish
bootstrapping.

### Large graphs feel slow

Reduce labels, lower node sizes, and enable `hide_edges_on_move=true`. The demo
script uses these settings for a reason. Force-directed layouts (`:spring` and
`:force_directed`) use iterative simulation and are generally more expensive
than `:random`, `:circular`, `:grid`, or `:tree`.

## Limitations

- This package currently targets notebook and HTML export workflows, not native GUI rendering.
- The frontend depends on CDN-hosted Sigma.js and Graphology modules.
- The package includes lightweight layouts, not a full graph drawing toolkit.
- Validation of duplicate node IDs or missing referenced nodes is delegated to the browser-side graph construction path.
- Force-directed algorithms use iterative simulation, often with `O(iterations * (n^2 + m))` style costs, so they are not intended for very large graphs.
- Very large graphs still depend on browser memory and WebGL performance.

## Documentation

The repository includes a small `Documenter.jl` site under `docs/`. The source
pages live in `docs/src/`, and you can build them locally with:

```bash
julia --project=docs -e 'using Pkg; Pkg.develop(PackageSpec(path=pwd())); Pkg.instantiate()'
julia --project=docs docs/make.jl
```

Source pages:

- [`docs/src/index.md`](docs/src/index.md)
- [`docs/src/api.md`](docs/src/api.md)
- [`docs/src/notebooks.md`](docs/src/notebooks.md)
- [`docs/src/troubleshooting.md`](docs/src/troubleshooting.md)

## Repository Layout

- `src/LargeGraphs.jl`: package source and public API.
- `assets/sigma-viewer.js`: browser bootstrap for the default Sigma.js runtime.
- `assets/runtime-core.js`: shared browser runtime shell for Sigma.js and WebGPU rendering.
- `assets/webgpu-viewer.js`: bundled experimental WebGPU/WebGL runtime.
- `examples/demo_notebook.ipynb`: notebook demo.
- `examples/demo_webgpu_runtime.ipynb`: experimental WebGPU runtime demo.
- `examples/demo_large_graph.jl`: script demo with standalone export.
- `test/runtests.jl`: package tests.

### Packed offline rendering

For a graph with known coordinates, `packed_graph` avoids one JSON object per
node and edge. It returns an HTML-displayable view for Julia notebooks and
standalone exports. See [PackedGraphs.ipynb](examples/PackedGraphs.ipynb).

```julia
using Graphs, LargeGraphs
g = cycle_graph(1000)
xy = [(cospi(2i/nv(g)), sinpi(2i/nv(g))) for i in vertices(g)]
view = packed_graph(g, xy; node_color="#2563eb")
savehtml("cycle.html", view)
```

This experimental path supports pan, zoom, one marker size in (0,2], optional
per-node `colors` (hex RGB), one edge color and one-pixel straight lines.
It embeds Float32 coordinates, UInt32 endpoints and the renderer. It omits
labels, arrows, original IDs and arbitrary metadata. Use the standard graph
format for these. Layout is separate. The standard offline viewer also uses
the new raster kernel for compatible styles. JS rendering is retained for
other styles and for environments that block WebAssembly.

Rebuild the embedded kernel with LLVM clang and wasm-ld on PATH using
`sh assets/raster/build.sh`. No compiler, server or CDN is needed to view
an exported graph. JS hosts can call
`LargeGraphsOffline.renderBuffers(rootId, xy, links, options)` with interleaved
Float32 coordinates, zero-based Uint32 endpoint pairs and a host containing
a sized `.large-graphs-jl-stage`. Keep coordinates immutable for the view's
lifetime. The fast camera accepts `setCamera(zoom, dx, dy)` in screen pixels.

### Live force layout

The experimental `packed_graph(g, xy; simulation=true)` view uses the supplied
positions as a starting point. It runs a browser-side spring simulation with
velocity damping, multilevel grid repulsion and centering. Drag a node to pin
it temporarily. Releasing it lets the layout settle. Drag empty space to pan
and use the wheel to zoom. Positions stay in the browser. No Julia server is
needed after export. See the last cell in [PackedGraphs.ipynb](examples/PackedGraphs.ipynb).

The live mode needs WebAssembly and a supported canvas size (each side
73–4096 CSS pixels and at most four million pixels in total). Otherwise
the view supports static pan and zoom. The default stays fixed. Live
positions are approximate and may differ from D3 or the Julia SFDP solver.
Rebuild its separate module with `sh assets/raster/build-force.sh`.

JS hosts loading both viewer scripts can set `simulation: {autostart: false}`
in `renderBuffers`, then call `view.motion.tick(k)`, `start()`, `stop()`
or `restart()`. Set `simulation.screenCoordinates` to true for input in
top-left-origin canvas pixels. Other options include `distance` (100 px)
and repulsion `strength` (4000 divided by vertex count).

### Cross-language benchmarks

See the [rendering and live layout study](benchmarks/results/cross/README.md)
for the tested machines, [per-size tables](benchmarks/results/cross/tables.md),
first frames, camera updates, force steps, per-change measurements and raw trials.
Each comparison uses a single CPU runner with software WebGL.
