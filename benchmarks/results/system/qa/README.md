# Rendering checks

Each [verified record](samples.jsonl) compares nine views against the software rasterizer. The sequence includes clipped frames, fractional offsets, a return to the initial camera and a separate check of a live simulation step. The threshold is mean absolute error of 3 on 8-bit RGB channels. A round trip must reproduce the original frame exactly.

The [first attempt](initial-smoke) ran a cached timing script and was excluded. The [pinned original](before-detail) exceeded the threshold on the 1K graph at 2.25× zoom. It failed on the first of two deep views at 3.071. A diagnostic pass measured 4.586 on the second. The corrected small-graph path uses the clipped software kernel at 2× or greater on eligible canvases. Both views now agree exactly. Across six graphs and 54 camera positions the largest error is 1.876. All six round trips and live-marker checks passed.

The timed viewer in [final](../final) predates this correction. Its measured zoom sequence never exceeds 1.16×. The pinned leaderboard also uses that archived viewer for comparability. These checks use the corrected viewer. The change can add work when zooming in deeply on a small graph.

## Reusing a WebGL detail surface

The first correction used a software kernel for each deep zoom. The subsequent
build allocates an auxiliary WebGL surface on demand. It preserves the main
Canvas and its pointer handlers. If WebGL is unavailable, the kernel remains
the fallback. The initial transition has a measurable cost. The next two zooms
on the new build were about three times faster than on the software correction.

| Graph | Build | Enter 2× | 2.25× | 2.5× |
|---|---|---:|---:|---:|
| 1K | Software correction | 5.65 | 4.90 | 4.75 |
| 1K | Reused WebGL | 5.45 | 1.45 | 1.65 |
| Cora | Software correction | 4.80 | 4.60 | 4.35 |
| Cora | Reused WebGL | 5.20 | 1.50 | 1.50 |

Medians are in ms across 12 trials in each condition. The two 1K deep views
now have channel errors of 0.116 and 0.170. The original uncorrected 1K
Canvas took 1.50 ms at entry but exceeded the quality threshold. The
[earlier comparison](detail.csv) and [updated comparison](lazy/detail.csv)
are separate measurement blocks.

[Verified camera frames](lazy/verify-view/samples.jsonl) · [Tuning trials](tuning) · [Pinned archive replay](replay.csv)

All 14 archived PNG files were reproduced byte for byte from the two pinned
viewers. The zoom tuning trials compare the first correction, a clipped
buffer with no extra pan margin, a software-backed Canvas and a second WebGL
surface. One Crop iframe stalled before loading. It resumed from the first
unrecorded row. The selected build was tested again in a fresh series.
