# LargeGraphs Examples

This directory is organized by workflow rather than by feature list.

## Core examples

Start with these four unless you already know exactly what you need.

### 1. `demo_staged_pipeline.ipynb`
Use this first.

It demonstrates the recommended staged workflow:
- `layout_graph(...)`
- `assemble_graph(...)`
- `render(...)`
- `savehtml(...)`

This is the best entry point when you want to understand the package structure and the recommended default workflow.

### 2. `demo_notebook.ipynb`
Use this for the general notebook rendering workflow.

It shows:
- notebook rendering
- multiple layout styles
- large-graph viewing patterns

### 3. `demo_networklayout_layouts.ipynb`
Use this when you want the current recommended fast force-directed path.

It focuses on:
- `algorithm=:network_spring`
- `algorithm=:sfdp`
- the `NetworkLayout.jl`-backed options that currently provide the best default speed

### 4. `demo_graphsjl.ipynb`
Use this when your upstream data already lives in `Graphs.jl`.

It shows how to render `Graphs.AbstractGraph` values directly with `node_mapper` and `edge_mapper`.

## Additional examples

### `demo_layout_functions.ipynb`
Use this when layout comparison itself is the main question.

### `demo_interactions.ipynb`
Use this when you want Julia-side interaction state in IJulia.

It focuses on:
- click / hover state
- selected neighbors
- interaction event capture

### `demo_webgpu_runtime.ipynb`
Use this when you want to try the experimental `runtime=:webgpu` path.

It focuses on:
- opt-in WebGPU/WebGL rendering
- the same notebook interaction workflow with a different browser runtime
- self-contained HTML export for the WebGPU path

### `demo_gallery_build.ipynb`
Use this when you want to rebuild the standalone gallery from a notebook-shaped workflow.

It focuses on:
- calling the gallery build script
- locating `gallery/build/`
- understanding how the showcase output differs from tutorial examples
### `demo_large_graph.jl`
Use this for script-driven standalone export outside a notebook.

It writes HTML directly to disk and is a good reference for batch or report workflows.

## Suggested paths by task

### I want the default way to use the package
Start with:
- `demo_staged_pipeline.ipynb`
- then `demo_networklayout_layouts.ipynb`

### I want the shortest path to seeing a graph in a notebook
Start with:
- `demo_notebook.ipynb`
- then `demo_networklayout_layouts.ipynb` if you want the recommended fast default layout path

### I already use `Graphs.jl`
Start with:
- `demo_graphsjl.ipynb`

### I need to decide which layout to use
Start with:
- `demo_networklayout_layouts.ipynb`
- `demo_layout_functions.ipynb`
- then read `docs/src/layout-guide.md`
- and compare against the staged workflow in `demo_staged_pipeline.ipynb` when you want to separate layout from rendering

### I care about notebook interactivity
Start with:
- `demo_interactions.ipynb`

### I want to try the experimental GPU browser runtime
Start with:
- `demo_webgpu_runtime.ipynb`

### I want standalone HTML output from a script
Start with:
- `demo_large_graph.jl`

### I want a browseable showcase site
Start with:
- <https://github.com/HarryLuUMN/LargeGraphGallery>

## One million vertices

Open [million.html](million/million.html) locally in a browser. Drag to pan,
use the wheel or double-click to zoom, and select 深入社群 to jump to a community.
全图 restores the overview. The demo runs entirely offline.

This synthetic graph repeats one 1,000-vertex SFDP layout in 1,000
rotated, scaled communities across 20 colored regions. Each community has
2,994 internal edges and six outgoing links, giving 3,000,000 edges.
The custom viewer shares the offline line rasterizer, uses the repeated
topology to keep the file small, and skips offscreen communities on zoom.
The benchmark uses a different graph and the standard viewer.

Rebuild from the repository root with `julia --project=. examples/million/build.jl`.

### Same data in GraphMakie

The [Makie demo job](../.github/workflows/million-demo.yml) reconstructs
the exact coordinates and edge list from the offline example, checks graph
counts, and renders with GLMakie and WGLMakie. The artifact includes the
two standalone browser pages and the rendered frames. Serve the extracted
directory locally and open `makie.html` for WGLMakie or `million.html` for
the custom LargeGraphs demo. This is a single demonstration with different
styles and storage formats, separate from the repeated frame benchmarks.

### Local Julia notebook

[MillionGraphs.ipynb](million/MillionGraphs.ipynb) embeds the synthetic demo
and reconstructs its graph in Julia. Start with the first two code cells in
IJulia 1.12. The remaining cells create a separate package environment and
display each result inline. LargeGraphs retains its viewer controls.
GLMakie renders offscreen and WGLMakie uses a standalone WebGL canvas.
Pan or zoom these two previews and double-click to reset the viewport.
GL timings include pixel readback. Web timings separate Julia export
from first-frame readback and exclude notebook transport. Run in order
in a trusted notebook with scripts and WebGL enabled.
Select 10,000, 100,000 or 1,000,000 vertices. Large inline outputs may
exceed frontend limits. Files remain under `million-output/`.
