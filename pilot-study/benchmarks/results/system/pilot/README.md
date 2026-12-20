# Screening results

Every candidate ran alone against the immutable [baseline](../base). Use the
[formal rerun](../final) for comparisons with other systems. First-frame
times include pixel readback. These trials are tuning data. They do not
supply independent statistical evidence.

[All before and after timings](changes.csv) · [Experimental builds and raw trials](variants) · [Selected-viewer pixel checks](quality.csv)

![Tuning results](performance.png)

## First frame with fixed coordinates

The table shows median milliseconds. Each column is a separate graph. Cora
and Facebook have different densities from the synthetic series.

| Variant | 1K | Cora | Facebook | 10K | 25K | 100K |
|---|---:|---:|---:|---:|---:|---:|
| Frozen CPU rasterizer | 4.90 | 4.60 | 11.50 | 14.20 | 28.60 | 93.70 |
| Indexed WebGL with MSAA | 5.50 | 5.80 | 12.50 | 9.10 | 12.50 | 28.40 |
| Batched Canvas arcs | 3.10 | 3.80 | 8.70 | 8.20 | 15.30 | 38.20 |
| Retained paths | 3.40 | 3.80 | 9.60 | 8.70 | 14.80 | 43.40 |
| Native lines without MSAA, rejected | 5.60 | 5.50 | 8.20 | 7.40 | 8.50 | 12.90 |
| Round-cap markers | 3.00 | 3.30 | 8.20 | 6.90 | 12.50 | 27.80 |
| Analytic strips with expanded endpoints | 5.80 | 6.10 | 9.60 | 7.80 | 9.70 | 16.50 |
| Indexed position texture | 6.00 | 5.80 | 8.20 | 6.80 | 8.70 | 13.10 |
| Position texture with integer pan cache | 5.50 | 5.80 | 8.10 | 6.80 | 8.60 | 13.90 |
| Cached Canvas batch | 2.50 | 3.30 | 9.00 | 6.40 | 11.50 | 28.10 |
| Selected adaptive viewer | 2.90 | 3.20 | 8.70 | 7.40 | 9.20 | 13.10 |

## Interpretation

- LowAA lost 12–25% of gray edge coverage, so it was discarded. Texture and
  Tex2 failed the marker-color check. Their measured times are excluded.
  Two attempts with the same broken marker state in animation and capacity
  were also discarded. An early integration build with a JavaScript name
  collision and an obsolete service endpoint failed before selection.
- Tex3 supplies the integer default attribute required by the point pass.
  Blit reuses a fully visible frame only for exact whole-pixel translations.
  The small-graph path uses round caps. It has a slight difference in marker
  coverage documented in the pixel checks. It retains the full edge list.
- Select, SelectLive, SelectPipe, SelectHost and SelectCap use the same
  viewer. SFDP uses that viewer and the direct layout API. The SFDP rows in
  the CSV use the older pipeline as the reference. Direct is also measured
  for all viewers in the full rerun.
- Additional trials compare Canvas batch sizes, transparent surfaces and
  software backing. Some prototypes favor startup and others favor repeated
  camera moves. Selection used both, plus the image checks.
- A host preflight using HoloViews paths timed out on Facebook. All host
  baselines were rerun with batched Datashader lines and HoloViews image
  display before freezing. No results from the preflight are included.
