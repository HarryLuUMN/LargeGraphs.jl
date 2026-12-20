# Same-host graph rendering study

- Offscreen — LargeGraphs had a lower median than the fastest Makie alternative on **9/9** graphs. The paired 95% interval for the ratio was entirely above 1 on 9/9 graphs.
- Browser — LargeGraphs had a lower median than the fastest Makie alternative on **9/9** graphs. The paired 95% interval for the ratio was entirely above 1 on 9/9 graphs.

Each median compares 10 measured rounds after a separate warmup. Offscreen
and browser measurements use different endpoints and are ranked separately.
All five implementations ran sequentially in a single job on the same VM.
LargeGraphs beat both native Makie backends in 90 of 90 offscreen
rounds and WGLMakie in 90 of 90 browser rounds.

The previous LargeGraphs viewer had a slightly lower browser median on
three graphs. The new viewer added 2.18 ms at 1,000 vertices, 1.71 ms at
2,500 vertices and 1.55 ms on Cora. The paired intervals for the old/new
ratio include 1 on the first and last of these graphs. At 2,500 vertices
the interval was 0.9406–0.9992. This small difference is sensitive to the
sample and no multiple-comparison adjustment was applied. At 100,000
vertices the new viewer took 835 ms offscreen and 995 ms in Chromium,
down from 3,039 ms and 1,368 ms respectively.

![Median frame times and 95% bootstrap intervals](paired.png)

[Run and screenshots](https://github.com/HarryLuUMN/LargeGraphs.jl/actions/runs/50570871789) · [All measurements](samples.jsonl) · [Latency, P95 and confidence intervals](latency.csv) · [Paired ratios](ratios.csv)

## Offscreen comparison

The timer ends at full pixel readback. LargeGraphs includes HTML writing and the offline viewer in Node/Skia. GLMakie and CairoMakie include GraphMakie figure construction and `colorbuffer`.

Medians in milliseconds. Speedups divide the previous viewer or the fastest Makie median by the new LargeGraphs median. A ratio above 1 favors the new viewer. Wins count rounds in which it beat all Makie alternatives in that group.

| Graph / vertices | LargeGraphs new | LargeGraphs previous | GLMakie | CairoMakie | Previous / new | Fastest Makie / new (95% CI) | Wins |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1,000 | **17.83** | 36.53 | 109.73 | 50.08 | 2.05× | 2.81× (2.10–3.19) | 10/10 |
| 2,500 | **26.31** | 76.90 | 126.68 | 107.08 | 2.92× | 4.07× (3.83–4.15) | 10/10 |
| 5,000 | **41.88** | 147.50 | 166.88 | 200.01 | 3.52× | 3.98× (3.57–4.63) | 10/10 |
| 10,000 | **89.88** | 295.47 | 245.36 | 373.76 | 3.29× | 2.73× (2.56–3.50) | 10/10 |
| 25,000 | **215.75** | 742.41 | 487.67 | 926.67 | 3.44× | 2.26× (2.11–2.58) | 10/10 |
| 50,000 | **402.28** | 1,468.64 | 876.11 | 1,792.32 | 3.65× | 2.18× (1.98–2.29) | 10/10 |
| 100,000 | **835.09** | 3,039.37 | 1,676.60 | 3,546.89 | 3.64× | 2.01× (1.87–2.09) | 10/10 |
| Cora (2,708) | **23.22** | 40.61 | 97.70 | 45.22 | 1.75× | 1.95× (1.78–2.27) | 10/10 |
| Facebook (4,039) | **108.64** | 317.15 | 230.35 | 334.16 | 2.92× | 2.12× (1.85–2.25) | 10/10 |

<details>
<summary>Per-method latency distributions in milliseconds</summary>

| Graph / vertices | Method | Median | 95% CI of median | P95 | Min | Max |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1,000 | LargeGraphs new | 17.83 | 15.70–23.97 | 27.74 | 14.94 | 28.27 |
| 1,000 | LargeGraphs previous | 36.53 | 33.88–39.38 | 40.52 | 32.94 | 41.07 |
| 1,000 | GLMakie | 109.73 | 108.62–111.55 | 120.06 | 98.40 | 126.24 |
| 1,000 | CairoMakie | 50.08 | 49.95–50.32 | 51.21 | 49.79 | 51.82 |
| 2,500 | LargeGraphs new | 26.31 | 25.77–28.08 | 32.97 | 24.56 | 36.18 |
| 2,500 | LargeGraphs previous | 76.90 | 75.80–82.74 | 83.56 | 74.80 | 83.87 |
| 2,500 | GLMakie | 126.68 | 125.11–134.63 | 147.26 | 124.60 | 152.08 |
| 2,500 | CairoMakie | 107.08 | 106.86–107.53 | 110.67 | 106.09 | 112.95 |
| 5,000 | LargeGraphs new | 41.88 | 40.33–48.07 | 51.13 | 39.93 | 51.53 |
| 5,000 | LargeGraphs previous | 147.50 | 146.26–153.88 | 155.32 | 141.63 | 155.46 |
| 5,000 | GLMakie | 166.88 | 165.84–190.43 | 195.25 | 165.04 | 196.45 |
| 5,000 | CairoMakie | 200.01 | 199.41–201.07 | 201.48 | 199.25 | 201.71 |
| 10,000 | LargeGraphs new | 89.88 | 73.47–96.42 | 98.91 | 72.77 | 100.13 |
| 10,000 | LargeGraphs previous | 295.47 | 291.59–308.49 | 312.33 | 285.36 | 313.64 |
| 10,000 | GLMakie | 245.36 | 244.69–264.33 | 274.90 | 243.68 | 283.21 |
| 10,000 | CairoMakie | 373.76 | 373.36–374.09 | 374.62 | 373.02 | 375.00 |
| 25,000 | LargeGraphs new | 215.75 | 190.50–232.40 | 293.03 | 169.17 | 340.70 |
| 25,000 | LargeGraphs previous | 742.41 | 737.28–754.81 | 775.18 | 733.44 | 788.29 |
| 25,000 | GLMakie | 487.67 | 485.72–505.32 | 519.18 | 484.26 | 525.29 |
| 25,000 | CairoMakie | 926.67 | 925.19–929.90 | 933.58 | 923.91 | 934.84 |
| 50,000 | LargeGraphs new | 402.28 | 379.27–446.35 | 472.68 | 342.07 | 481.52 |
| 50,000 | LargeGraphs previous | 1,468.64 | 1,448.29–1,498.71 | 1,518.33 | 1,422.19 | 1,522.07 |
| 50,000 | GLMakie | 876.11 | 867.91–882.58 | 887.46 | 858.53 | 891.21 |
| 50,000 | CairoMakie | 1,792.32 | 1,789.03–1,797.60 | 1,809.41 | 1,786.19 | 1,817.75 |
| 100,000 | LargeGraphs new | 835.09 | 809.01–895.48 | 931.75 | 791.15 | 954.42 |
| 100,000 | LargeGraphs previous | 3,039.37 | 2,993.28–3,111.57 | 3,143.20 | 2,899.54 | 3,149.85 |
| 100,000 | GLMakie | 1,676.60 | 1,664.72–1,690.33 | 1,695.27 | 1,656.37 | 1,695.80 |
| 100,000 | CairoMakie | 3,546.89 | 3,536.42–3,557.97 | 3,571.96 | 3,535.63 | 3,578.41 |
| Cora (2,708) | LargeGraphs new | 23.22 | 19.88–25.41 | 28.51 | 19.28 | 30.69 |
| Cora (2,708) | LargeGraphs previous | 40.61 | 39.85–43.05 | 48.71 | 38.00 | 51.57 |
| Cora (2,708) | GLMakie | 97.70 | 97.31–98.18 | 113.06 | 96.65 | 125.11 |
| Cora (2,708) | CairoMakie | 45.22 | 44.86–45.53 | 45.78 | 44.50 | 45.85 |
| Facebook (4,039) | LargeGraphs new | 108.64 | 104.39–125.39 | 149.49 | 94.33 | 162.78 |
| Facebook (4,039) | LargeGraphs previous | 317.15 | 305.93–334.58 | 364.09 | 299.90 | 377.30 |
| Facebook (4,039) | GLMakie | 230.35 | 224.01–241.27 | 256.99 | 222.26 | 261.96 |
| Facebook (4,039) | CairoMakie | 334.16 | 333.29–337.10 | 340.08 | 327.27 | 340.17 |

</details>

## Browser comparison

The timer adds Julia export to navigation through full 1,200 × 800 RGBA readback in Chromium for all three implementations. This includes transfer over localhost, page parsing, rendering and copying the canvas. PNG encoding and delivery to the harness are excluded.

Medians in milliseconds. Speedups divide the previous viewer or the fastest Makie median by the new LargeGraphs median. A ratio above 1 favors the new viewer. Wins count rounds in which it beat all Makie alternatives in that group.

| Graph / vertices | LargeGraphs new | LargeGraphs previous | WGLMakie | Previous / new | Fastest Makie / new (95% CI) | Wins |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1,000 | 44.64 | **42.46** | 690.83 | 0.95× | 15.48× (15.16–15.93) | 10/10 |
| 2,500 | 62.15 | **60.44** | 886.50 | 0.97× | 14.26× (14.08–14.64) | 10/10 |
| 5,000 | **87.34** | 91.99 | 1,209.38 | 1.05× | 13.85× (13.34–14.44) | 10/10 |
| 10,000 | **139.08** | 156.65 | 1,806.13 | 1.13× | 12.99× (12.62–13.59) | 10/10 |
| 25,000 | **308.25** | 360.47 | 3,742.09 | 1.17× | 12.14× (11.94–13.34) | 10/10 |
| 50,000 | **528.96** | 690.79 | 6,765.38 | 1.31× | 12.79× (11.93–13.27) | 10/10 |
| 100,000 | **994.63** | 1,367.95 | 12,943.94 | 1.38× | 13.01× (12.55–13.52) | 10/10 |
| Cora (2,708) | 53.90 | **52.35** | 710.19 | 0.97× | 13.18× (12.27–13.66) | 10/10 |
| Facebook (4,039) | **191.68** | 251.51 | 2,207.21 | 1.31× | 11.51× (10.60–12.01) | 10/10 |

<details>
<summary>Per-method latency distributions in milliseconds</summary>

| Graph / vertices | Method | Median | 95% CI of median | P95 | Min | Max |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1,000 | LargeGraphs new | 44.64 | 43.26–45.48 | 46.41 | 42.55 | 47.08 |
| 1,000 | LargeGraphs previous | 42.46 | 41.29–44.43 | 45.49 | 40.44 | 46.18 |
| 1,000 | WGLMakie | 690.83 | 684.66–695.18 | 701.47 | 679.42 | 704.20 |
| 2,500 | LargeGraphs new | 62.15 | 60.48–63.62 | 64.84 | 59.17 | 65.13 |
| 2,500 | LargeGraphs previous | 60.44 | 57.97–61.23 | 62.10 | 57.19 | 62.64 |
| 2,500 | WGLMakie | 886.50 | 882.56–899.66 | 904.41 | 870.20 | 905.86 |
| 5,000 | LargeGraphs new | 87.34 | 84.77–90.26 | 93.38 | 83.37 | 94.86 |
| 5,000 | LargeGraphs previous | 91.99 | 89.81–97.14 | 100.44 | 88.95 | 101.29 |
| 5,000 | WGLMakie | 1,209.38 | 1,197.44–1,223.39 | 1,227.67 | 1,191.51 | 1,230.48 |
| 10,000 | LargeGraphs new | 139.08 | 132.85–142.88 | 146.14 | 124.26 | 148.11 |
| 10,000 | LargeGraphs previous | 156.65 | 151.08–161.65 | 164.00 | 142.91 | 165.39 |
| 10,000 | WGLMakie | 1,806.13 | 1,794.04–1,823.74 | 1,845.66 | 1,781.79 | 1,860.32 |
| 25,000 | LargeGraphs new | 308.25 | 280.24–312.98 | 380.55 | 258.99 | 434.41 |
| 25,000 | LargeGraphs previous | 360.47 | 356.94–381.41 | 390.51 | 333.53 | 392.07 |
| 25,000 | WGLMakie | 3,742.09 | 3,725.16–3,768.33 | 3,788.41 | 3,696.82 | 3,792.78 |
| 50,000 | LargeGraphs new | 528.96 | 509.68–566.33 | 583.05 | 496.57 | 589.82 |
| 50,000 | LargeGraphs previous | 690.79 | 673.67–733.09 | 733.96 | 667.38 | 734.43 |
| 50,000 | WGLMakie | 6,765.38 | 6,717.31–6,778.64 | 6,808.62 | 6,643.13 | 6,824.77 |
| 100,000 | LargeGraphs new | 994.63 | 957.26–1,032.50 | 1,072.78 | 937.31 | 1,076.90 |
| 100,000 | LargeGraphs previous | 1,367.95 | 1,326.35–1,401.80 | 1,427.62 | 1,296.18 | 1,437.70 |
| 100,000 | WGLMakie | 12,943.94 | 12,927.59–13,029.35 | 13,046.40 | 12,874.85 | 13,047.73 |
| Cora (2,708) | LargeGraphs new | 53.90 | 52.35–57.61 | 59.38 | 50.09 | 60.14 |
| Cora (2,708) | LargeGraphs previous | 52.35 | 50.89–54.35 | 57.61 | 50.19 | 59.45 |
| Cora (2,708) | WGLMakie | 710.19 | 706.13–719.84 | 724.38 | 691.69 | 724.88 |
| Facebook (4,039) | LargeGraphs new | 191.68 | 183.57–208.12 | 227.66 | 182.70 | 239.12 |
| Facebook (4,039) | LargeGraphs previous | 251.51 | 239.14–268.83 | 300.08 | 235.78 | 319.00 |
| Facebook (4,039) | WGLMakie | 2,207.21 | 2,200.54–2,219.48 | 2,252.69 | 2,189.66 | 2,274.03 |

</details>

## What was controlled

- [Measured revision](https://github.com/HarryLuUMN/LargeGraphs.jl/commit/783cf6a2a50846cd34612ec792732b0f49616cb6) on AMD EPYC 9V74 (4 vCPUs). Julia 1.12.7 used four threads and OpenBLAS used one. Node 24.24.0, @napi-rs/canvas 0.1.97, Playwright 1.66.1, Chromium 161.0.8219.4, software GL and Chromium with SwiftShader enabled were used.
- GraphMakie 0.5.14 with GLMakie 0.11.11, CairoMakie 0.13.10 and WGLMakie 0.11.10 with Bonito 4.2.0. The [previous viewer](https://github.com/HarryLuUMN/LargeGraphs.jl/commit/d73911ebed5cce93cea3501b513cd343cf473ef0) uses the same Julia source. The job verifies this with a Git diff and swaps only the embedded offline viewer.
- Seven preferential attachment graphs with seed 55 and three links per new vertex (3n−6 edges). [Cora and Facebook](../README.md) use the same edge lists as the historical study, checked by Git blob ID. Cora has 2,708 vertices and 5,278 edges. Facebook has 4,039 vertices and 88,234 edges.
- SFDP was run once per graph with seed 156 and a limit of 80 iterations. Makie receives Float32 coordinates from the same quantized payload as the offline viewer. Canvas size was 1,200 × 800, marker diameter 4.8 px, edge width 1 px and edge opacity 0.7. Labels were hidden. Layout, graph generation, compilation warmup and process startup are excluded.
- One warmup followed by 10 balanced orders per graph. Every method appears twice at every position. The five forward rotations and their reversals balance the immediately preceding method. All measured rounds are retained. Julia garbage collection and backend activation occur outside the timed section.
- The same LargeGraphs export feeds both Skia and Chromium within a trial. Skia times payload parsing through full RGBA readback, excluding disk read and extraction. Each browser trial starts with a fresh context in a running browser. New contexts are created outside the timer. At the end of a drawing task, a microtask copies the connected graph canvas to a second canvas and reads all pixels. Navigation-relative performance.now() is recorded at readback. Frames must contain blue markers and nonblank area. The time captures the first qualifying rendered canvas, before any later asynchronous changes or display refresh. All 270 measured browser trials qualified on the first readback. For each graph and method the numbers of blue and nonblank pixels were stable across all 11 captures.
- The paired percentile bootstrap resamples whole rounds with replacement 20,000 times per graph, seed 156 + vertex count. Stage times are added before taking medians. For each bootstrap sample the fastest Makie median is selected again. Reported intervals are pointwise 95% intervals within this job. They omit between-machine variation. With ten trials, the linearly interpolated P95 depends only on the two slowest results.

The [initial attempt](https://github.com/HarryLuUMN/LargeGraphs.jl/actions/runs/50567413266)
timed out on a canvas bounding-box query during WGLMakie warmup at
100,000 vertices. That run used an external screenshot API. Its six
completed graph sizes are excluded. All nine graphs were measured again
in a single job with the in-page readback described above. The order was 1k, 100k, 2.5k, 5k, 10k, 25k, 50k, Cora and Facebook.
For all six shared sizes, the WGLMakie count of pixels with red below 245
matched the count in the pilot screenshots. This check detects gross changes
in coverage but does not test pixel-by-pixel equality.

These are first-frame measurements for this software-rendered configuration.
They do not quantify GPU throughput, steady-state interaction or other libraries.

## Reproduce

The [workflow](../../../../.github/workflows/paired.yml) pins the Julia rendering packages,
verifies the inputs, runs the [Julia driver](../../../scripts/paired.jl)
and [browser harness](../../../scripts/paired.cjs), and saves the resolved Julia
manifest and warmup screenshots in the run artifact. The raw file contains
495 records including 45 warmups. From the repository root, regenerate
both CSVs with Python 3.

```sh
python3 benchmarks/scripts/paired_report.py benchmarks/results/frames/paired
```
