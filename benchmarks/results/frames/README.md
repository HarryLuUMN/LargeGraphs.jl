# First-frame comparison on shared coordinates

[Same-host benchmark](paired/README.md) compares both viewer versions and three Makie backends in ten balanced rounds on each of nine graphs.

[Updated offline canvas results](batched/README.md) compare the new viewer with the historical timings below.

![Median time to a rasterized frame on Apple M4](local.png)

The two renderers received the same simple undirected graph and SFDP layout.
For 100,000 vertices with 299,994 edges, LargeGraphs took 2.55 s including
layout, HTML generation and Skia drawing. GraphMakie with CairoMakie took
6.97 s including the same layout. At this size, crossing the cached viewport
or zooming still took about 1.35 s.

## Local CPU results

Milliseconds, median of three timed trials after one warmup per size.
The ratio is GraphMakie time divided by LargeGraphs time. Each total is the
median of the per-trial sums. The median of individual stages can differ from
their contribution to that sum.

| Graph | Vertices | Edges | Shared layout | HTML + Skia | GraphMakie + Cairo | LargeGraphs total | GraphMakie total | Ratio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| PA | 1,000 | 2,994 | 8.15 | 18.86 | 68.78 | 27.02 | 76.94 | 2.85× |
| PA | 2,500 | 7,494 | 15.80 | 40.36 | 163.79 | 56.94 | 179.04 | 3.14× |
| PA | 5,000 | 14,994 | 32.26 | 76.56 | 322.11 | 108.82 | 355.25 | 3.26× |
| PA | 10,000 | 29,994 | 70.14 | 163.22 | 605.90 | 232.73 | 676.08 | 2.91× |
| PA | 25,000 | 74,994 | 218.91 | 372.54 | 1,565.54 | 602.48 | 1,776.33 | 2.95× |
| PA | 50,000 | 149,994 | 432.60 | 787.24 | 2,937.51 | 1,221.86 | 3,391.74 | 2.78× |
| PA | 100,000 | 299,994 | 981.20 | 1,573.12 | 5,987.87 | 2,554.32 | 6,969.07 | 2.73× |
| Cora | 2,708 | 5,278 | 17.94 | 20.00 | 63.54 | 39.07 | 81.83 | 2.09× |
| Facebook | 4,039 | 88,234 | 117.25 | 174.62 | 511.15 | 290.81 | 627.34 | 2.16× |

[Raw trials](samples.csv) · [Real network trials](real_samples.csv) · [Interaction and memory results](interaction.csv) · [Interaction samples](interaction.jsonl)

### Setup and scope

- macOS arm64, Apple M4 family, Julia 1.12.3 with eight threads, one BLAS thread, GraphMakie 0.5.14, CairoMakie 0.13.10, Node 22.22.3 and @napi-rs/canvas 0.1.97.
- PA uses the repository preferential attachment generator, seed 55 and three links per added vertex. The input graph is built outside the timer. All cases use SFDP with seed 156 and an 80-iteration limit. Timings exclude initial compilation.
- Cairo receives the coordinates decoded from the exported HTML, converted to Point2f. Both draw straight undirected edges without labels at 1200 × 800 with 4.8 px nodes and 1 px edges. Cairo uses one pixel per display unit, a hidden axis and a color buffer readback. The first 50k and 100k runs used a separate Julia process after replacing a payload regex that exceeded the matching limit. Warmups are excluded.
- LargeGraphs time adds Julia assembly and file generation to a separate timed call to the offline viewer in Node with a Skia canvas and pixel readback. HTML file read, DOM navigation, process startup, display refresh and compositing are excluded. Cairo timing includes figure creation and drawing. These measurements do not establish GPU or browser FPS.
- Each interaction trial starts a fresh Node process, reads the HTML and draws the scene. The pan column covers 30 moves of 3 × 1 pixels per trial. The border crossing and wheel zoom each trigger a full redraw. The memory column reports the median of the three Node process peak RSS values, excluding Julia. The chart uses logarithmic axes.

### Reproduce

From the repository root, instantiate the benchmark environment with Julia 1.12. The shell driver writes intermediate HTML to the ignored artifacts directory.

```sh
julia --project=benchmarks -e 'using Pkg; Pkg.instantiate()'
npm install --no-save @napi-rs/canvas@0.1.97
JULIA_NUM_THREADS=8 OPENBLAS_NUM_THREADS=1 INTERACTIONS=1 sh benchmarks/scripts/compare_frames.sh
```

Real inputs are two-column numeric edge lists. The reader indexes vertices in
order of appearance, collapses reciprocal links and removes loops.
[Cora](https://github.com/asolayman/cora_dataset/blob/master/cora.cites)
used Git blob d971e9d07e5f439864ac216697287faad7eb4406.
[Facebook](https://github.com/alyssonmessias/datasets/blob/master/facebook_combined.txt)
used Git blob 7b6b827383284f35eb671828b943f10a2fc62020.

```sh
out=benchmarks/results/artifacts/real
mkdir -p "$out"
OPENBLAS_NUM_THREADS=1 julia -t 8 --project=benchmarks benchmarks/scripts/compare_frames.jl "$out" cora.cites facebook_combined.txt > "$out/julia.jsonl"
for n in 2708 4039; do
    node benchmarks/scripts/offline_pan.cjs "$out/$n-"[0-3].html
done > "$out/skia.jsonl"
python3 benchmarks/scripts/frame_report.py "$out"
```

## Linux rendering comparison

![Rendering by backend on Linux](cloud.png)

[Stage medians](cloud.csv) · [Per-run data and capacity check](cloud_samples.json) · [Rendering jobs](https://github.com/HarryLuUMN/LargeGraphs.jl/actions/runs/50563004782) · [Complete WGLMakie rerun](https://github.com/HarryLuUMN/LargeGraphs.jl/actions/runs/50564310998) · [Capacity job](https://github.com/HarryLuUMN/LargeGraphs.jl/actions/runs/50563283557)

All times below are milliseconds after layout. Runners use four Julia threads
and software graphics on Ubuntu. They are separate virtual machines. The
Cairo series shown uses the same job as LargeGraphs to control for machine
variation. A second independent Cairo job is included in the CSV. The
independent job measured 3,531 ms at 100k, effectively tied with LargeGraphs.
Hardware GPU performance cannot be inferred from these data.

| Nodes | GLMakie | CairoMakie paired | LargeGraphs | WGLMakie to first WebGL draw |
| ---: | ---: | ---: | ---: | ---: |
| 1,000 | 117.5 | 60.7 | 51.8 | 441.8 |
| 2,500 | 140.6 | 127.2 | 95.8 | 497.0 |
| 5,000 | 183.6 | 240.8 | 183.0 | 549.0 |
| 10,000 | 286.1 | 449.8 | 352.7 | 720.5 |
| 25,000 | 576.5 | 1,114.8 | 852.6 | 1,143.4 |
| 50,000 | 1,052.5 | 2,170.4 | 1,763.0 | 1,710.7 |
| 100,000 | 1,972.5 | 4,307.0 | 3,542.3 | 3,187.9 |

- GraphMakie 0.5.14 with GLMakie 0.11.11 or CairoMakie 0.13.10 times figure construction through a complete color buffer. LargeGraphs includes HTML generation and the Node/Skia draw described above. The jobs use the same generator, seed and layout parameters. The paired Cairo run uses the exported quantized coordinates while independent Makie jobs use Float32 positions before HTML quantization.
- WGLMakie 0.11.10 with Bonito 4.2.0 measures static export plus navigation in a fresh Chromium page through completion of the first WebGL2 draw on the large canvas. This can precede drawing the remaining layers. It includes localhost page loading and excludes opening the browser. The first attempt timed out waiting for an animation frame at 50k. Only the complete rerun is used, capturing the timestamp via a console event immediately after WebGL finish. All 28 exports and 28 draw timings were verified.
- The stage boundaries differ across runtimes. Use these numbers to estimate the cost of these specific workflows. They do not measure steady-state throughput or establish a universal ranking.

### Capacity

One additional Linux run of LargeGraphs with 1,000,000 nodes and 2,999,994
edges took 115.53 s for layout, 4.55 s for assembly and export, and 36.39 s
for Skia. Total staged time was 156.48 s. HTML occupied 288,902,269 bytes.
Julia peak RSS was 3.16 GiB and Node peak RSS was 2.82 GiB in separate
processes. This is a capacity check with a 10k warmup, outside the median
comparison. A 10-million-node run was excluded because the current Node
loader reads one JSON string. Even the UUID keys alone for nearly 30 million
edges exceed the measured Node 22 string limit of 536,870,888 characters.
