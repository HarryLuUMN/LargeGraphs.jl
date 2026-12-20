# Rendering checks

Each [verified record](samples.jsonl) compares nine views against the software rasterizer. The sequence includes clipped frames, fractional offsets, a return to the initial camera and a separate check of a live simulation step. The threshold is mean absolute error of 3 on 8-bit RGB channels. A round trip must reproduce the original frame exactly.

The [first attempt](initial-smoke) ran a cached timing script and was excluded. The [pinned original](before-detail) exceeded the threshold on the 1K graph at 2.25× zoom. It failed on the first of two deep views at 3.071. A diagnostic pass measured 4.586 on the second. The corrected small-graph path uses the clipped software kernel at 2× or greater on eligible canvases. Both views now agree exactly. Across six graphs and 54 camera positions the largest error is 1.876. All six round trips and live-marker checks passed.

The timed viewer in [final](../final) predates this correction. Its measured zoom sequence never exceeds 1.16×. The pinned leaderboard also uses that archived viewer for comparability. These checks use the corrected viewer. The change can add work when zooming in deeply on a small graph.
