# LargeGraphs.jl rendering and live layout benchmarks

LargeGraphs had the lowest median time to the first readable image on **nine of nine graphs** in software-rendered Chromium. D3 with a batched Canvas renderer was the fastest external alternative on every graph. The margin was 0.5 ms at 1,000 vertices. At 100,000 vertices, the medians were 177.1 ms for LargeGraphs and 530.1 ms for D3.

With a live layout, LargeGraphs took 38.23 ms per update at 20,000 vertices, including calculation, drawing and full pixel readback. Lightgraph took 257.53 ms. Across seven sizes, LargeGraphs won 35 of 35 measured frame pairs against lightgraph and 35 of 35 force calculation pairs against Moonforce. The synchronous submission comparison was closer, with 33 of 35 wins against lightgraph.

[All timing tables](tables.md) · [Quartiles and medians](times.csv) · [Paired ratios](comparisons.csv) · [Input hashes](inputs.sha256)

![Fixed-position rendering times](rendering.svg)

![Live simulation and frame times](motion.svg)

![Viewer and file export changes](changes.svg)

## What changed

The previous viewer comes from [5c740ef](https://github.com/HarryLuUMN/LargeGraphs.jl/commit/5c740ef0e8acb9396942b9927aca48ae2f8548eb). The original JSON path and new paths were measured side by side in the fixed-position job. The standard viewer still supports JSON. The optional [packed viewer](../../../examples/PackedGraphs.ipynb) supports uniform-size markers with per-node RGB colors, one style of straight edges, pan and zoom. It omits labels, arrows, IDs and metadata. The live version can also drag nodes and update the layout in the browser.

| Change at 100,000 vertices | Before | After | Ratio |
| --- | ---: | ---: | ---: |
| Original JSON to new JSON with a Wasm rasterizer, Skia | 685.40 ms | 400.36 ms | 1.71× |
| JSON objects to packed geometry, Skia | 400.36 ms | 170.54 ms | 2.35× |
| Supply typed arrays directly, bypassing base64 decoding, Skia | 170.54 ms | 147.31 ms | 1.16× |
| Julia export to a self-contained file | 249.49 ms | 17.80 ms | 14.01× |
| Open a standalone HTML file in Chromium | 904.90 ms | 255.20 ms | 3.55× |
| Export plus navigation, median of trial sums | 1,154.39 ms | 271.38 ms | 4.25× |
| File size in decimal MB | 28.212 | 4.294 | 6.57× |

The first three rows progressively remove work from the same rendering path. The other rows describe file export and navigation. The ratios do not combine across different endpoints.

## Test machines and timing rules

| Job | Host | Main software | Run |
| --- | --- | --- | --- |
| Fixed positions | 4 vCPUs, AMD EPYC 7763 | Julia 1.12.7, Chromium 161.0.8219.4, Node 24.24.0 | [50583608725](https://github.com/HarryLuUMN/LargeGraphs.jl/actions/runs/50583608725) |
| Live force layout | 4 vCPUs, Intel Xeon Platinum 8370C | Chromium 161.0.8219.4, Node 24.24.0, MoonBit 0.1.20261207 | [50584771143](https://github.com/HarryLuUMN/LargeGraphs.jl/actions/runs/50584771143) |

Each row represents a separate GitHub-hosted Linux VM. Every comparison uses results from one job. All references were run in the same job as their LargeGraphs counterpart. Chromium used CPU Canvas and SwiftShader for WebGL, which substantially affects GPU-oriented libraries. These results do not cover hardware WebGL, WebGPU, CUDA, RAPIDS cuGraph or display refresh rates.

Every graph and method had one discarded warmup and five measured trials. Each browser trial opened a new page. The execution order rotated each round. Different language processes ran sequentially. The timer includes page-local initialization costs within the tested call. All five measured samples were retained. A win means a lower median. The competing method was chosen separately per size and endpoint. Ratios divide its median by the LargeGraphs median. The browser intervals use the 2.5th and 97.5th percentiles of all 3,125 paired resamples of five rounds. The intervals are descriptive and do not adjust for selecting a competitor or making multiple comparisons. Offscreen results use separate processes without paired intervals.

## Fixed positions

[Exact checkout](https://github.com/HarryLuUMN/LargeGraphs.jl/tree/6e543f2431498106f93623027fbcbfcfb33ca414) · [Job definition](../../../.github/workflows/cross.yml) · [Viewer adapters](../../cross/adapters.js)

Seven preferential attachment graphs have 3n − 6 edges and seed 55. [Cora](https://raw.githubusercontent.com/asolayman/cora_dataset/master/cora.cites) (2,708 vertices, 5,278 edges) and [Facebook](https://raw.githubusercontent.com/alyssonmessias/datasets/master/facebook_combined.txt) (4,039 vertices, 88,234 edges) were loaded as undirected simple graphs. Julia computed one SFDP layout for each graph with seed 156 and an iteration limit of 80. The two real graphs have different densities, so they appear in the tables only.

### Browser

The timer starts with the viewer code and arrays in memory. Inputs are interleaved Float32 coordinates and zero-based UInt32 endpoint pairs. The old viewer receives matching compact JSON already in the DOM. The timer covers viewer construction, translation into library-specific graph objects, fitting, drawing, compositing visible canvases and reading 1,200 × 800 RGBA pixels. Network, input transport, file I/O and coordinate layout are excluded. These measurements do not include Julia compilation or notebook startup.

LargeGraphs uses the public `renderBuffers` method. D3 7.9 uses Canvas with D3 zoom and up to 256 segments or vertices per path. Sigma 3.0.2 and 4.1.2 use Graphology, Cosmos.gl 3.6.2 disables simulation and Cytoscape.js 3.33.3 uses a preset layout. The vis-network 9.1.2 measurement covers the JavaScript viewer used in PyVis, excluding Python serialization. These libraries differ in the cost of indexing and supporting features beyond the requested drawing.

All viewers use unlabeled blue markers, straight gray edges and a white background. Target marker diameter is 4.8 CSS pixels and edges are about one pixel wide. Antialiasing, blending of overlapping strokes and tessellation can differ. Validation requires visible graph bounds, node and non-node ink, and pixel differences after both camera operations. A 24 px horizontal pan and a 1.08× zoom are timed separately with readback. Small integer pans can reuse the existing image with a 128 px margin. A zoom requires redrawing.

### Offscreen images and HTML

Node with @napi-rs/canvas 0.1.97 measures Skia pixels. The new JSON, packed and typed-array paths were compared to the old viewer at warmup. Mean absolute RGB error for the typed-array viewer across the nine graphs ranged from 0.14 to 0.57 intensity levels out of 255. The comparison includes Datashader 0.18.2 with antialiased lines and circular point spreading, Matplotlib 3.10.7 Agg with a line collection and scatter, and R 4.5.2 igraph 2.1.4 with ragg 1.5.2. The timer includes converting in-memory inputs and producing pixels. The renderers have different rasterization rules.

Export starts with a graph and known coordinates. The previous path gets normalized graph records. The new path receives the graph and positions. Opening a file starts at the browser time origin and ends after DOMContentLoaded and a full pixel readback. The combined estimate is the median of the five trial-by-trial sums of the independently timed stages.

### One million vertices

The [community demo](../../../examples/million/) was expanded into a million positions and three million explicit edges. Local links are shorter than in the preferential attachment sweep. The LargeGraphs viewer took 436 ms and D3 took 1,911.9 ms. Sigma 3, Sigma 4 and Cosmos.gl completed. The Cytoscape and vis-network pages crashed. Each viewer gets a single run with a 180 s process limit and no camera pass. This capacity check is excluded from the win counts. Crashes have no timing.

## Moving positions

[Exact checkout](https://github.com/HarryLuUMN/LargeGraphs.jl/tree/1cbaec4a8fb2b2999407017e1aced161891aecfe) · [Job definition](../../../.github/workflows/motion.yml) · [Trial implementation](../../motion/trial.js)

The live job measures the browser engine used by `packed_graph(g, xy; simulation=true)`. Each random graph has n vertices and 2n unique undirected edges with seed 42. Positions start in a 700 × 700 square centered at (600, 400). All methods get the same initial positions and edges. Browser models use a link distance of 100 px, repulsion strength 4000/n, centering and velocity damping. LargeGraphs uses a multilevel grid approximation in WebAssembly. D3 and Moonforce use Barnes–Hut. Different approximations produce different trajectories. Mean edge lengths and displacements check movement and scale. They do not establish equal layout quality or convergence.

- **Force** averages 12 synchronous updates after three untimed steps. Initialization, Wasm loading and extracting positions fall outside the timer. Python ForceAtlas2 uses Cython and Barnes–Hut with its own force model. It includes object initialization and result conversion amortized over a 12-step call, so it is reported separately.
- **Live** includes a simulation step, drawing and reading all Canvas pixels. Each run uses one untimed frame followed by 12 timed frames. Lightgraph uses its public `settle(1)` method with automatic fitting and warmup disabled. Separate simulations supply LargeGraphs force and frame measurements. Checks require changing pixels and finite positions.
- **Submit** ends at the synchronous drawing call or SVG attribute update. The networkD3 adapter runs the actual widget script and D3 4.9.1 with preconverted records. Its additional SVG geometry query forces layout without reading pixels. The table separates this value from Canvas readback. Browser drawing can defer work. None of these metrics are display FPS.
- **Dragging** uses a real mouse sequence in Chromium to check that a node follows the pointer at each size. Unit tests also cover release, coordinate transforms and approximation error on a point set.

## Reproduction

Run the recorded workflows at the linked revisions to reproduce the two jobs. Each workflow archives environment details, image samples and raw data. The JSONL files in this directory preserve every warmup and measured row. Row index `i=0` is a warmup except for the capacity run. The field `j` is execution order within a browser round. The browser pixel arrays store counts of blue, nonwhite and changed pixels followed by the left, right, top and bottom bounds of blue pixels.

Regenerate the tables and charts from this checkout with Python 3 and Node 20 or newer.

```sh
python3 benchmarks/cross/validate.py benchmarks/results/cross
node benchmarks/cross/report.mjs benchmarks/results/cross
```
