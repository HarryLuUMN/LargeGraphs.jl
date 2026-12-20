# LargeGraphs.jl system comparison

[Experiment status](STATUS.md) · [All before and after tables](tables.md) · [Per-change timings](pilot/changes.csv) · [Protocol and reproduction](../../system/README.md)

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

The full rerun and million-vertex follow-up are frozen. An additional balanced-order study and pinned-script checks are tracked in the [status log](STATUS.md).
