# Offline canvas performance after batching

Across seven Linux workloads from 1,000 to 100,000 vertices, the fastest
historical competitor took **2.27–4.59×** as long as the new LargeGraphs
viewer. At 100,000 vertices the median dropped
from 3,542 ms to 653 ms for HTML generation and the first rendered frame.
The local measurements below isolate the rendering changes on one machine.

![Linux first-frame times and ratios across seven sizes](first-frame.png)

## Linux first frame

All values are milliseconds after layout. Smaller is faster. The last column
divides the lowest of the three historical competitor medians by the new
LargeGraphs median. Each Cairo entry uses the lower of the two previous
Cairo medians. Even the slowest of three new timed samples at each size was
faster than that size's best competitor median.

| Vertices | Old | New | Old / new | GLMakie | CairoMakie | WGLMakie | Best competitor / new |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 1,000 | 51.79 | **21.69** | 2.39× | 117.54 | 49.20 | 441.78 | 2.27× |
| 2,500 | 95.77 | **25.03** | 3.83× | 140.56 | 105.22 | 496.99 | 4.20× |
| 5,000 | 182.97 | **39.97** | 4.58× | 183.58 | 196.84 | 549.04 | 4.59× |
| 10,000 | 352.72 | **65.00** | 5.43× | 286.08 | 370.22 | 720.52 | 4.40× |
| 25,000 | 852.58 | **173.38** | 4.92× | 576.49 | 920.91 | 1,143.41 | 3.33× |
| 50,000 | 1,763.03 | **304.29** | 5.79× | 1,052.47 | 1,787.04 | 1,710.67 | 3.46× |
| 100,000 | 3,542.25 | **653.07** | 5.42× | 1,972.48 | 3,531.22 | 3,187.94 | 3.02× |

[Linux medians and ranges](linux.csv) · [Raw trials including warmups](linux.jsonl) · [Previous measurements and versions](../README.md) · [Run logs](https://github.com/HarryLuUMN/LargeGraphs.jl/actions/runs/50566284293) · [Implementation](https://github.com/HarryLuUMN/LargeGraphs.jl/commit/e8fad73f1b7500615aa2183256d824354f1a155f)

Only LargeGraphs was rerun. The Linux frame job used a Xeon 6973P-C, Julia
1.12.7 with four threads, one BLAS thread, Graphs 1.15.0, Node 24.24.0 and
@napi-rs/canvas 0.1.97. All seven preferential attachment graphs use seed 55
and three links per new vertex. SFDP uses seed 156 and up to 80 iterations.
The canvas is 1200 × 800 with a 4.8 px marker diameter, 1 px straight
edges at 0.7 opacity, and no visible labels. No edge or node sampling is used.

One warmup per size precedes three timed trials. For trial i, the frame
time is Julia assembly and HTML writing plus viewer parsing, drawing and
pixel readback in Node/Skia for file i. The total adds the layout time from
the same trial. Medians are taken after addition. HTML file reading,
process startup and desktop compositing are excluded.

The historical jobs ran on separate software-rendered Linux VMs. GLMakie
and CairoMakie measure figure creation through color-buffer readback.
WGLMakie measures export and browser navigation through the first WebGL
draw, which may precede the remaining layers. Independent Makie jobs use
Float32 positions before HTML quantization. The timings compare these
specific workflows. They cannot establish hardware GPU performance, browser
frame rates or a ranking of every Julia renderer.

## Incremental changes on Apple M4

Viewer time only, including JSON parsing, in milliseconds. Within each
row, each column adds one change to the column on its left. All four
variants render exactly the same exported payloads on the same host.
This separate run excludes Julia and uses the same one warmup and three
timed samples per variant. Below 2,048 vertices marker masks are inactive,
so the final two entries at 1,000 measure run variation.

| Vertices | Original | Index endpoints and remove record copies | Batch edges | Reuse marker masks | Overall speedup |
|---:|---:|---:|---:|---:|---:|
| 1,000 | 16.66 | 16.27 | 7.14 | 7.11 | 2.34× |
| 10,000 | 140.40 | 136.49 | 45.20 | 26.33 | 5.33× |
| 100,000 | 1,438.97 | 1,308.88 | 408.12 | 237.47 | 6.06× |

[Stage medians](stages.csv) · [Raw stage trials](stages.jsonl)

## Apple M4 first frame and interaction

These are independent of the Linux measurements. Local tests used Julia
1.12.3 with eight threads, one BLAS thread, Node 22.22.3 and the same Skia
binding. Old values come from the [previous M4 comparison](../README.md).
The final column includes layout. All times are milliseconds.

| Graph | Vertices | Edges | Old frame | New frame | Old / new | GraphMakie + Cairo | New total |
|---|---:|---:|---:|---:|---:|---:|---:|
| PA | 1,000 | 2,994 | 18.86 | 7.95 | 2.37× | 68.78 | 18.24 |
| PA | 2,500 | 7,494 | 40.36 | 12.38 | 3.26× | 163.79 | 32.32 |
| PA | 5,000 | 14,994 | 76.56 | 19.71 | 3.88× | 322.11 | 51.52 |
| PA | 10,000 | 29,994 | 163.22 | 36.92 | 4.42× | 605.90 | 105.32 |
| PA | 25,000 | 74,994 | 372.54 | 108.45 | 3.44× | 1,565.54 | 314.29 |
| PA | 50,000 | 149,994 | 787.24 | 187.75 | 4.19× | 2,937.51 | 616.23 |
| PA | 100,000 | 299,994 | 1,573.12 | 356.08 | 4.42× | 5,987.87 | 1,406.10 |
| Cora | 2,708 | 5,278 | 20.00 | 9.62 | 2.08× | 63.54 | 27.03 |
| Facebook | 4,039 | 88,234 | 174.62 | 72.99 | 2.39× | 511.15 | 186.78 |

[Local medians and ranges](local.csv) · [Julia trials](julia.jsonl) · [Skia trials](skia.jsonl)

| Interaction at 100,000 vertices | Old | New |
|---|---:|---:|
| Pan inside cached border, per move | 0.883 ms | 0.599 ms |
| Cross cached border | 1,350.539 ms | 142.071 ms |
| Zoom | 1,340.589 ms | 142.108 ms |
| Node process peak RSS | 581.172 MiB | 326.625 MiB |

Each size had three fresh processes and 30 short moves per process.
Zoom and crossing the border each trigger a fresh draw. The 142 ms zoom
time at 100,000 vertices remains well above a 16.7 ms frame budget.

[Interaction medians](interaction.csv) · [Raw interactions](interaction.jsonl) · [Prior interactions](../interaction.csv)

## Fidelity and scope

For standard opaque styles, the viewer accumulates edge coverage at
overlapping pixels and reuses small circle masks at 1/16-pixel offsets.
Antialiasing differs slightly from native Canvas. Comparing the first
timed export of all nine local graphs against the old viewer yields a
mean absolute RGB error of 0.096–0.254 on a 0–255 scale. At 100,000
vertices this value was 0.096. The [pixel checks](pixels.jsonl) also
record RMS error and red-channel threshold counts. Ink counts original
pixels with red below 245, lost counts those that rise above 250, and
gain counts the reverse transition. These counts describe pixels. [Regression tests](../../../../test/offline-raster.cjs) also
cover smoothed pans, clipping, labels, mixed styles and zoom.

The fast path targets default standalone exports. See the
[style and canvas limits](../../../../docs/src/api.md#savehtml).
The online Sigma.js and WebGPU renderers are unchanged.

## Million-vertex capacity

One Linux sample after a 10,000-vertex warmup on a separate AMD EPYC
7763 runner. This case has 2,999,994 edges and no competitor timings.
The new HTML occupied 288,909,425 bytes. Peak RSS for the separate
Julia and Node processes was 3.16 GiB and 1.19 GiB, respectively.

| Stage | Old seconds | New seconds |
|---|---:|---:|
| Layout | 115.53 | 111.63 |
| Assembly and HTML | 4.55 | 4.29 |
| Viewer | 36.39 | 7.77 |
| Assembly through first frame | 40.95 | 12.06 |
| Total with layout | 156.48 | 123.69 |

[Capacity samples](capacity.jsonl) · [Historical samples](../cloud_samples.json)

## Reproduction

Run from the repository root with the implementation and reporting
scripts on this branch.
The [Linux workflow](../../../../.github/workflows/offline-frames.yml)
records both Linux jobs. Use the [previous input sources](../README.md)
for the two optional real networks. The example below runs only LargeGraphs.

```sh
julia --project=. -e 'using Pkg; Pkg.instantiate()'
npm install --no-save @napi-rs/canvas@0.1.97
node test/offline-raster.cjs
export LG_ONLY=1 JULIA_NUM_THREADS=8 OPENBLAS_NUM_THREADS=1
out=benchmarks/results/artifacts/offline
mkdir -p "$out"
julia --startup-file=no --project=. benchmarks/scripts/compare_frames.jl "$out" > "$out/julia.jsonl"
for n in 1000 2500 5000 10000 25000 50000 100000; do
    node benchmarks/scripts/offline_pan.cjs "$out/$n-"[0-3].html
done > "$out/skia.jsonl"
python3 benchmarks/scripts/frame_report.py "$out"
previous=$(git log -2 --format=%H -- assets/offline-viewer.js | tail -1)
python3 benchmarks/scripts/offline_stages.py "$out" "$previous" > "$out/stages.jsonl"
```
