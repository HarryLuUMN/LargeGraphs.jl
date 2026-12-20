# LargeGraphs.jl system comparison

[Experiment status](STATUS.md) · [12-round follow-up](leaders.md) · [All before and after tables](tables.md) · [Per-change timings](pilot/changes.csv) · [Protocol and reproduction](../../system/README.md)

On an Apple M4 Pro, the optimized viewer took **14.0 ms** to render and read back a 100,000-vertex graph. The previous viewer took 93.7 ms and the fastest completed external renderer took 37.3 ms. On a separate one-million-vertex graph with three million explicit short edges, the optimized viewer took **36.4 ms** across seven timed trials. All timings include a full 1200 × 800 pixel readback.

The strongest results are for large graphs, notebook-style output and simulated dragging. The original mixed run still favored D3 for the first frame on Facebook, 10K and 25K. All results describe this machine and these adapters.

![Linear first-frame and camera latency plots](performance.png)

## How often did the optimized system lead?

Each cell counts graph sizes where the median was lower. Each external reference is the fastest complete competing series for that metric and size. Counts describe rankings. Effect sizes, uncertainty and regressions are in the [scorecard](scorecard.csv).

| Task | vs prior LargeGraphs | vs fastest frozen rival | vs fastest rerun rival |
|---|---:|---:|---:|
| First frame from fixed coordinates | 4/6 | 4/6 | 3/6 |
| Pan | 2/6 | 6/6 | 6/6 |
| Zoom | 6/6 | 3/6 | 3/6 |
| First frame, three pans and three zooms | 5/6 | 6/6 | 6/6 |
| Warm notebook-style output | 3/4 | 4/4 | 4/4 |
| Simulated drag update | 4/4 | 4/4 | 4/4 |
| Initialization and 12 pinned updates | 4/4 | 4/4 | 4/4 |
| Shared Julia layout through first frame | 2/4 | 2/4 | 2/4 |
| Direct Julia layout through first frame | — | — | 2/4 |

The summed session is an exploratory measure. It adds all seven measured operations inside a trial before taking the median. At 10K the session lead was only 1.07×, with a descriptive 95% interval of 0.94–1.33. At 25K and 100K it was 2.12× and 3.81×. Each of those two larger graphs cleared a 1.25× threshold against every complete rival in all seven rounds. The [round-level sign analysis](robustness.csv) gives a Holm-adjusted one-sided value of 0.046875 within this metric for each. Trial order can induce dependence, and the adjustment does not cover other metrics.

## A million vertices

| Viewer | First frame, median ms | Middle 50%, ms |
|---|---:|---:|
| LargeGraphs | 36.4 | 35.7–36.9 |
| GraphWaGu | 155.9 | 154.5–164.4 |
| D3 Canvas | 260.3 | 256.8–312.5 |
| Cosmos | 318.5 | 303.7–329.9 |

[Seven-round data](scale) · [Summary](scale-summary.csv) · [Comparison](scale-comparison.csv)

The capacity graph uses repeated communities, with every edge materialized before timing. The frozen and final single trials were 250.9 and 47.8 ms for LargeGraphs. The separate seven-round follow-up repeated all four systems and found a 4.28× median lead over GraphWaGu. These are fixed-position results. Graph generation and layout are outside the timer.

## What changed?

- Small static graphs batch lines and round markers on Canvas. Larger graphs and live views use WebGL2 when supported, with indexed endpoint pairs, a position texture and antialiased edge strips. Unsupported configurations keep a software fallback.
- A full frame can be reused for integer-pixel translations if nothing needed for the move was clipped. Zoom, fractional movement and simulation redraw the graph.
- The optional Julia method [sfdp_positions](../../../examples/DirectSFDP.ipynb) reuses an undirected simple graph's adjacency lists. All ten viewers received the same method in the separate direct track. The original layout track remains in both main phases.

## Reproducibility

- [Baseline](base) has 920 scheduled records. [Full rerun](final) has 1,160, including an additional 240 direct-layout records. Each snapshot contains the deployed viewer, jobs, samples, artifact and image digests, and a SHA-256 manifest. [Coverage](coverage.csv) separates warmups, measurements, failures and skips.
- [Failures](failures.csv) remain visible. At 100K, G6 exited in both phases and Cytoscape timed out in the baseline. The rerun's 25K LargeGraphs series timed out on the last measured trial. A [complete ten-viewer repeat](repeat) supplies that size. One direct-layout 1K LargeGraphs warmup timed out. All five measured rounds completed. No failed series counts toward a win.
- [Browser adapters](../../system/README.md) include D3 Canvas, Sigma 3 and 4, Cosmos, Cytoscape, vis-network, NetV, GraphWaGu and G6. The host track compares PyVis, ipysigma, Cosmograph, HoloViews with Datashader, and a static GraphMakie PNG. It times warm host processing through browser readback, excluding Jupyter startup and websocket transport. The drag comparison uses D3 force and LargeGraphs with different force models.
- [Timing summaries](summary.csv) · [Trial sums by system](sessions.csv) · [Pilot variants](pilot) · [Fixed-image comparisons](visual.csv) · [Capacity-image comparisons](capacity-visual.csv)

## What held up after changing the order?

The rotating schedule often put the same two adapters next to each other. The [balanced study](order-comparison.csv) gave each of ten viewers every position once per graph. Facebook first-frame medians shifted from 17.1 to 8.85 ms for LargeGraphs and from 9.9 to 9.60 ms for D3. On 10K the corresponding results shifted from 19.3 to 9.55 ms and from 9.3 to 8.20 ms. Neither balanced ratio had a descriptive 95% interval entirely above one. The [per-trial positions](order-details.csv) show substantial variability.

The [pinned follow-up](leaders.md) compared LargeGraphs with the three renderers that led at least one external fixed endpoint in the full rerun. It used 12 measured rounds at every size, balancing order and checking the actual script digests. LargeGraphs led on six of seven first frames. D3 led on Facebook by 0.30 ms. At 25K, 100K and 1M, LargeGraphs cleared the 1.25× threshold against all three competitors on every trial. At 1M the paired medians were 38.35 ms and 155.95 ms for LargeGraphs and GraphWaGu.

![Pinned comparison across four viewers](leaders.png)

## Later quality corrections

The first pinned high-zoom check found a coverage discrepancy on the 1K graph. Two small-graph fixes followed the main benchmark. The current build allocates a WebGL surface at 2× magnification when supported. It reuses that surface and keeps the original input handlers. At 1K, entering 2× zoom took 5.45 ms and the next two zooms took 1.45 and 1.65 ms. The original uncorrected path entered at 1.50 ms. All 54 camera checks passed on the latest build. The [quality log](qa) preserves the mismatch, both fixes and the initial cached-script incident.

Both affected graphs were retested with every browser adapter after each correction. The latest 1K and Cora first frames were 2.85 and 3.30 ms, versus D3 at 2.95 and 3.85 ms. At ordinary zoom, Cora still trails GraphWaGu, 1.80 vs 1.45 ms. The earlier tables remain tied to their original code.

[First correction](corrected-comparison.csv) · [Latest rerun](detail-comparison.csv) · [Additional Canvas tests](pilot/followup) · [WebGL startup tests](pilot/startup) · [Verified snapshot inventory](inventory.json)
