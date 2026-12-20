# LargeGraphs.jl pilot study

Frozen on 2026-12-20 from [de3ea86](https://github.com/HarryLuUMN/LargeGraphs.jl/tree/de3ea8692e141dd1d96531e1b973a67d83a58aec). The [benchmark snapshot](benchmarks/) retains the original inputs available in Git, runners, reports, plots and trial records. Keep new runs outside this directory.

## Apple M4 Pro system study

Start with the [findings](benchmarks/results/system/README.md) and [before and after tables](benchmarks/results/system/tables.md). The [inventory](benchmarks/results/system/inventory.json) covers eight sealed batches and 3,216 scheduled records, including 2,780 valid measured trials. See the [batch breakdown](benchmarks/results/system/STATUS.md), [failures](benchmarks/results/system/failures.csv) and [quality checks](benchmarks/results/system/qa/).

The optimized viewer led on three of six fixed-layout first-frame cases in the full rerun. The [12-round follow-up](benchmarks/results/system/leaders.md) tests a selected subset of viewers. Keep that comparison, the million-node capacity runs and the corrected zoom experiments separate from the full rerun.

## Earlier experiments

| Study | Records |
| --- | --- |
| CPU Chromium and SwiftShader | [Methods](benchmarks/results/cross/README.md) · [Tables](benchmarks/results/cross/tables.md) · [Browser trials](benchmarks/results/cross/browser.jsonl) · [Force trials](benchmarks/results/cross/motion.jsonl) |
| Julia and Makie | [Paired measurements](benchmarks/results/frames/paired/README.md) |
| Layout and export | [Visualization report](benchmarks/results/visualization.md) · [Raw outputs](benchmarks/results/raw/) |

Do not pool timings across hosts or endpoints. Pixel readback measures image availability. Display latency and layout quality require separate evaluation.

## Verify and reproduce

From the repository root, verify the entire tracked snapshot against the source commit. A clean comparison produces no output.

```sh
git diff --exit-code de3ea8692e141dd1d96531e1b973a67d83a58aec:benchmarks HEAD:pilot-study/benchmarks
```

For repository-relative links and reruns, use the [original checkout](https://github.com/HarryLuUMN/LargeGraphs.jl/tree/de3ea8692e141dd1d96531e1b973a67d83a58aec/benchmarks). Run the archived checks in a separate worktree with the dependencies in the [protocol](benchmarks/system/README.md).

```sh
git worktree add --detach ../largegraphs-pilot de3ea8692e141dd1d96531e1b973a67d83a58aec
cd ../largegraphs-pilot
python3 benchmarks/system/verify_study.py benchmarks/results/system
python3 benchmarks/cross/validate.py benchmarks/results/cross
```

The frozen Git tree ID for `benchmarks/` is `25ddc794d9eac691dce7967e626d3a0af308478b`.
