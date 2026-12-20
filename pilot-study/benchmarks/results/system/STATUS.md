# Benchmark status

**Complete · 8 sealed snapshots · 3,216 scheduled records · 2,780 valid measured trials**

[Read the findings](README.md) · [Full before and after tables](tables.md) · [Pinned comparison](leaders.md) · [Machine-readable inventory](inventory.json) · [Quality checks](qa)

Track branch `perf/system-study`. Each snapshot has a SHA-256 manifest. Records below include warmups, failed and skipped jobs. Totals include follow-ups and the repeated block. Rankings use complete series within each study, without pooling phases.

| Snapshot | Purpose | Records | Measured | Warmups | Failed | Skipped |
|---|---|---:|---:|---:|---:|---:|
| [base](base) | Original viewer | 920 | 770 | 134 | 2 | 14 |
| [final](final) | All systems plus direct layout | 1160 | 976 | 174 | 3 | 7 |
| [repeat](repeat) | All ten viewers at 25K | 80 | 70 | 10 | 0 | 0 |
| [scale](scale) | Seven rounds at 1M | 32 | 28 | 4 | 0 | 0 |
| [order](order) | Balanced ten-viewer comparison | 220 | 200 | 20 | 0 | 0 |
| [leaders](leaders) | Pinned four-viewer comparison | 364 | 336 | 28 | 0 | 0 |
| [corrected](corrected) | First deep-zoom correction | 220 | 200 | 20 | 0 | 0 |
| [detail](detail) | Latest small-graph rerun | 220 | 200 | 20 | 0 | 0 |

## Tracking and verification

Use [the branch history](https://github.com/HarryLuUMN/LargeGraphs.jl/commits/perf/system-study/) for incremental results. The original baseline was sealed in `7d14fdd`, the full rerun in `52b55a9`, the pinned follow-up in `9702c75` and the latest two-graph block in `c8f30a3`. The archived viewers and the current code are identified by their hashes.

From the checkout root, run `python3 benchmarks/system/verify_study.py benchmarks/results/system` and compare the output with [inventory.json](inventory.json). All 14 archived first-frame images matched in the [pinned replay](qa/replay.csv). The Julia tests passed 327 assertions. Three JavaScript checks passed for rasterization, packed graphs and force interactions. Both coordinate APIs matched on all four layout graphs.

The all-system first-frame sweep remains incomplete as a performance goal. See [failures](failures.csv), [trial-level robustness](robustness.csv), [the analysis of order effects](order-details.csv) and [the reproduction guide](../../system/README.md).
