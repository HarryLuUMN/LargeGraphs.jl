# Notebook Guide

## Environment Setup

In an IJulia notebook, activate the environment that contains `LargeGraphs`
before importing the package:

```julia
using Pkg
Pkg.activate(isdir(joinpath(pwd(), "src")) ? pwd() : joinpath(pwd(), ".."))
Pkg.instantiate()
```

Then load the package:

```julia
using LargeGraphs
```

## Rendering

Any `SigmaGraph` value renders as HTML in the notebook output area:

```julia
viz = render(nodes, edges; layout=:force_directed, algorithm=:sfdp, iterations=80, seed=7, profile=:dense, height="600px")
display(viz)
```

Evaluating `viz` as the last expression in a cell also works.

If you already have a `Graphs.jl` graph, you can render it directly:

```julia
using Graphs

g = wheel_graph(8)
viz = render(
    g;
    layout=:circular,
    node_mapper=v -> (id="v$v", label="v$v", size=v == 1 ? 3.0 : 1.6),
)
```

If you want to inspect or reuse node coordinates before rendering, call a
layout directly:

```julia
positioned_nodes = grid_layout(nodes; columns=4, spacing=1.2)
viz = render(positioned_nodes, edges; height="600px")
```

To try the experimental WebGPU/WebGL runtime, opt in explicitly:

```julia
viz = render(
    nodes,
    edges;
    layout=:force_directed,
    algorithm=:sfdp,
    runtime=:webgpu,
    height="600px",
)
```

## Interaction State

For notebook exploration, you can capture click and hover state back into Julia:

```julia
using IJulia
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

After interacting with the graph in the output cell:

```julia
selected_node(state)
selected_neighbors(state)
hovered_node(state)
interaction_events(state)
```

The viewer also shows hover tooltips, supports click-to-select, and highlights
neighbors of the selected node in the browser.

## Offline packed views and node dragging

For an undirected `SimpleGraph`, [`sfdp_positions`](@ref) computes coordinates
in vertex order by reusing the graph's adjacency lists. Use this path when the
output only needs positions and edges. The general layout API remains useful
when you also need node metadata.

```julia
using Graphs, LargeGraphs
g = barabasi_albert(25_000, 3; seed=55)
xy = sfdp_positions(g; iterations=80, seed=156)
packed_graph(g, xy)
```

With uniform colors the packed viewer batches small, fixed graphs in Canvas 2D.
At 2× magnification or greater, small Canvas views can allocate a second
surface for subpixel edge coverage. They reuse WebGL 2 for later zooms
and fall back to the WebAssembly rasterizer when available within its
canvas limits. The first deep zoom pays for setup. Larger graphs and
simulations use WebGL 2 when hardware acceleration is available.
The renderer uploads the endpoints once and interpolates the opacity of each
line across two pixels. It can reuse a complete frame for whole-pixel pans.
Clipped views and fractional translations trigger a fresh draw. Vertex-specific
colors and systems without a suitable WebGL context retain the offline CPU
renderer. The accelerated paths are experimental. Browser rasterizers differ
slightly at stroke boundaries.

For a large graph with known positions, [`packed_graph`](@ref) returns
a self-contained HTML view. Use the result as the last expression in a cell.

```julia
using Graphs, LargeGraphs
g = barabasi_albert(2_000, 2; seed=42)
xy = [(sqrt(i)*cos(2.4i), sqrt(i)*sin(2.4i)) for i in vertices(g)]
view = packed_graph(g, xy; simulation=true, config=SigmaConfig(height="620px"))
view
```

Drag a node to hold it and release it to resume movement. Dragging empty
space pans the view and the wheel zooms. For fixed positions omit
`simulation=true`. Use `savehtml("live.html", view)` to share an offline
copy. Reloading starts from the original positions. Browser movement does
not modify the Julia input.

This experimental format uses one marker size, RGB hex colors, and
straight edges. It omits labels, arbitrary attributes, arrows, and Julia
interaction events. The live mode needs WebAssembly and a canvas between
73 and 4,096 CSS pixels on each side with at most four million pixels.
Outside these limits the viewer falls back to static pan and zoom.

## Demos in This Repository

For a workflow-oriented overview of the repository examples, see `examples/README.md` in the project root.


- `examples/DirectSFDP.ipynb` compares both layout APIs and renders a 25,000-vertex graph.
- `examples/PackedGraphs.ipynb` shows fixed and live offline views.
- `examples/demo_staged_pipeline.ipynb` shows the recommended staged workflow.
- `examples/demo_notebook.ipynb` shows notebook rendering workflows and large-graph viewing.
- `examples/demo_gallery_build.ipynb` shows how to build the standalone gallery from a notebook-friendly workflow.
- `examples/demo_layout_functions.ipynb` shows direct layout functions returning positioned nodes.
- `examples/demo_graphsjl.ipynb` shows the `Graphs.jl` input workflow.
- `examples/demo_interactions.ipynb` shows the notebook interaction workflow.
- `examples/demo_webgpu_runtime.ipynb` shows the experimental `runtime=:webgpu` workflow.
- `examples/demo_large_graph.jl` generates the same style of output from a script and writes HTML to disk.

## Practical Advice

- Keep labels sparse for large graphs.
- Use `profile=:dense` or `profile=:large` when panning feels sluggish or labels become cluttered.
- Use `:random`, `:circular`, `:grid`, `:spectral`, or `:tree` for cheaper layout options when the graph structure fits; for a natural-looking default, prefer `layout=:force_directed, algorithm=:sfdp`.
- Treat `runtime=:webgpu` as an experimental opt-in path; keep `:sigma` or `:auto` as the default baseline when you want the most established notebook behavior.
- Save a standalone HTML copy when you need to share results with someone outside Julia.
