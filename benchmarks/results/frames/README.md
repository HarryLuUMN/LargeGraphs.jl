# First-frame comparison on shared coordinates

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
