# Complete measurements

Median milliseconds, lower is faster. Ratios are reference time divided by the new LargeGraphs time. Above 1 favors LargeGraphs.

The initial 25,000-vertex fixed run timed out for LargeGraphs. Its raw data remain in the final snapshot. All fixed results for that size below use a fresh, full rerun of all ten adapters, available in [repeat](repeat).

## First readable frame

| Graph | Before | After | Speedup | Fastest frozen rival | vs frozen | Fastest rerun rival | vs rerun | 95% interval | Rivals |
|---|---:|---:|---:|---|---:|---|---:|---|---:|
| 1,000 | 4.90 | 3.00 | 1.63× | D3 3.30 | 1.10× | D3 3.20 | 1.07× | 1.03–1.18 | 9/9 |
| Cora | 4.60 | 3.60 | 1.28× | D3 4.50 | 1.25× | D3 3.90 | 1.08× | 0.76–1.24 | 9/9 |
| Facebook | 11.50 | 17.10 | 0.67× | D3 9.60 | 0.56× | D3 9.90 | 0.58× | 0.45–0.70 | 9/9 |
| 10,000 | 14.20 | 19.30 | 0.74× | D3 10.00 | 0.52× | D3 9.30 | 0.48× | 0.42–0.54 | 9/9 |
| 25,000 | 28.60 | 16.00 | 1.79× | D3 16.20 | 1.01× | D3 15.60 | 0.98× | 0.82–1.03 | 9/9 |
| 100,000 | 93.70 | 14.00 | 6.69× | GraphWaGu 36.30 | 2.59× | GraphWaGu 37.30 | 2.66× | 2.42–3.52 | 8/9 |

## Pan

| Graph | Before | After | Speedup | Fastest frozen rival | vs frozen | Fastest rerun rival | vs rerun | 95% interval | Rivals |
|---|---:|---:|---:|---|---:|---|---:|---|---:|
| 1,000 | 1.40 | 1.20 | 1.17× | D3 1.70 | 1.42× | GraphWaGu 1.60 | 1.33× | 0.92–1.42 | 9/9 |
| Cora | 1.40 | 1.30 | 1.08× | GraphWaGu 1.70 | 1.31× | GraphWaGu 1.40 | 1.08× | 0.86–1.50 | 9/9 |
| Facebook | 1.40 | 1.60 | 0.88× | Cosmos 3.40 | 2.12× | Cosmos 3.40 | 2.12× | 1.79–2.77 | 9/9 |
| 10,000 | 1.40 | 1.40 | 1.00× | Cosmos 2.60 | 1.86× | Cosmos 2.70 | 1.93× | 1.56–2.14 | 9/9 |
| 25,000 | 1.40 | 1.70 | 0.82× | Cosmos 3.60 | 2.12× | Cosmos 3.60 | 2.12× | 1.80–2.47 | 9/9 |
| 100,000 | 1.30 | 1.40 | 0.93× | Cosmos 8.60 | 6.14× | Cosmos 8.80 | 6.29× | 6.07–6.92 | 8/9 |

## Zoom

| Graph | Before | After | Speedup | Fastest frozen rival | vs frozen | Fastest rerun rival | vs rerun | 95% interval | Rivals |
|---|---:|---:|---:|---|---:|---|---:|---|---:|
| 1,000 | 2.20 | 1.60 | 1.38× | GraphWaGu 1.50 | 0.94× | GraphWaGu 1.40 | 0.88× | 0.75–1.25 | 9/9 |
| Cora | 2.10 | 1.70 | 1.24× | GraphWaGu 1.50 | 0.88× | GraphWaGu 1.50 | 0.88× | 0.79–1.00 | 9/9 |
| Facebook | 5.60 | 3.50 | 1.60× | Cosmos 3.40 | 0.97× | Cosmos 3.20 | 0.91× | 0.68–1.10 | 9/9 |
| 10,000 | 7.30 | 2.20 | 3.32× | Cosmos 2.40 | 1.09× | Cosmos 2.30 | 1.05× | 0.88–1.42 | 9/9 |
| 25,000 | 15.00 | 2.40 | 6.25× | Sigma3 3.60 | 1.50× | Cosmos 3.70 | 1.54× | 1.40–1.73 | 9/9 |
| 100,000 | 53.30 | 6.20 | 8.60× | Cosmos 8.60 | 1.39× | Cosmos 8.60 | 1.39× | 1.27–1.58 | 8/9 |

## First frame and six camera updates

| Graph | Before | After | Speedup | Fastest frozen rival | vs frozen | Fastest rerun rival | vs rerun | 95% interval | Rivals |
|---|---:|---:|---:|---|---:|---|---:|---|---:|
| 1,000 | 15.80 | 11.00 | 1.44× | D3 12.30 | 1.12× | D3 13.20 | 1.20× | 1.15–1.30 | 9/9 |
| Cora | 15.20 | 13.20 | 1.15× | D3 16.70 | 1.27× | D3 17.80 | 1.35× | 1.20–1.50 | 9/9 |
| Facebook | 32.80 | 33.60 | 0.98× | D3 46.70 | 1.39× | D3 45.30 | 1.35× | 1.17–1.62 | 9/9 |
| 10,000 | 40.70 | 31.40 | 1.30× | GraphWaGu 32.40 | 1.03× | GraphWaGu 33.60 | 1.07× | 0.94–1.33 | 9/9 |
| 25,000 | 77.90 | 29.20 | 2.67× | GraphWaGu 49.20 | 1.68× | GraphWaGu 62.00 | 2.12× | 1.74–2.37 | 9/9 |
| 100,000 | 260.90 | 37.70 | 6.92× | Cosmos 132.00 | 3.50× | Cosmos 143.60 | 3.81× | 3.51–4.25 | 8/9 |

## Notebook-style delivery

| Graph | Before | After | Speedup | Fastest frozen rival | vs frozen | Fastest rerun rival | vs rerun | 95% interval | Rivals |
|---|---:|---:|---:|---|---:|---|---:|---|---:|
| 1,000 | 14.60 | 13.70 | 1.07× | PyVis 139.30 | 10.17× | PyVis 132.00 | 9.64× | 5.72–11.28 | 5/5 |
| Cora | 15.40 | 13.30 | 1.16× | GraphMakie 104.20 | 7.83× | GraphMakie 117.00 | 8.80× | 5.81–24.20 | 5/5 |
| Facebook | 36.60 | 48.50 | 0.75× | HoloViews 212.80 | 4.39× | HoloViews 226.40 | 4.67× | 3.06–6.28 | 5/5 |
| 10,000 | 32.80 | 26.70 | 1.23× | HoloViews 256.00 | 9.59× | HoloViews 251.60 | 9.42× | 6.29–10.69 | 5/5 |

## Pinned update

| Graph | Before | After | Speedup | Fastest frozen rival | vs frozen | Fastest rerun rival | vs rerun | 95% interval | Rivals |
|---|---:|---:|---:|---|---:|---|---:|---|---:|
| 1,000 | 2.10 | 1.30 | 1.62× | D3 3.65 | 2.81× | D3 3.60 | 2.77× | 2.54–2.81 | 1/1 |
| Cora | 3.20 | 2.15 | 1.49× | D3 8.70 | 4.05× | D3 9.15 | 4.26× | 4.07–4.49 | 1/1 |
| Facebook | 15.20 | 5.50 | 2.76× | D3 19.00 | 3.45× | D3 18.90 | 3.44× | 3.37–3.82 | 1/1 |
| 10,000 | 10.35 | 6.00 | 1.72× | D3 40.60 | 6.77× | D3 41.50 | 6.92× | 6.56–7.88 | 1/1 |

## Initialization and 12 pinned frames

| Graph | Before | After | Speedup | Fastest frozen rival | vs frozen | Fastest rerun rival | vs rerun | 95% interval | Rivals |
|---|---:|---:|---:|---|---:|---|---:|---|---:|
| 1,000 | 31.50 | 23.10 | 1.36× | D3 54.10 | 2.34× | D3 53.50 | 2.32× | 2.29–2.34 | 1/1 |
| Cora | 45.90 | 33.10 | 1.39× | D3 118.90 | 3.59× | D3 124.20 | 3.75× | 3.53–3.97 | 1/1 |
| Facebook | 246.40 | 79.30 | 3.11× | D3 269.60 | 3.40× | D3 270.20 | 3.41× | 3.30–3.59 | 1/1 |
| 10,000 | 163.20 | 91.10 | 1.79× | D3 516.40 | 5.67× | D3 559.20 | 6.14× | 5.75–6.90 | 1/1 |

## Original shared Julia layout

| Graph | Before | After | Speedup | Fastest frozen rival | vs frozen | Fastest rerun rival | vs rerun | 95% interval | Rivals |
|---|---:|---:|---:|---|---:|---|---:|---|---:|
| 1,000 | 17.50 | 15.10 | 1.16× | GraphWaGu 25.10 | 1.66× | D3 18.40 | 1.22× | 0.99–1.77 | 9/9 |
| Cora | 24.00 | 22.40 | 1.07× | D3 23.60 | 1.05× | D3 23.20 | 1.04× | 0.73–1.24 | 9/9 |
| Facebook | 221.60 | 257.40 | 0.86× | D3 146.00 | 0.57× | D3 162.20 | 0.63× | 0.37–0.86 | 9/9 |
| 10,000 | 97.00 | 162.70 | 0.60× | D3 93.90 | 0.58× | D3 91.00 | 0.56× | 0.33–1.13 | 9/9 |

## Direct Julia layout for every viewer

| Graph | Before | After | Speedup | Fastest frozen rival | vs frozen | Fastest rerun rival | vs rerun | 95% interval | Rivals |
|---|---:|---:|---:|---|---:|---|---:|---|---:|
| 1,000 | — | 12.40 | — | — | — | D3 15.50 | 1.25× | 0.84–4.07 | 9/9 |
| Cora | — | 16.50 | — | — | — | D3 17.20 | 1.04× | 0.71–1.10 | 9/9 |
| Facebook | — | 76.50 | — | — | — | GraphWaGu 58.40 | 0.76× | 0.35–1.06 | 9/9 |
| 10,000 | — | 103.40 | — | — | — | D3 58.90 | 0.57× | 0.18–0.74 | 9/9 |

## One million vertices and three million explicit edges

| Graph | Before | After | Speedup | Fastest frozen rival | vs frozen | Fastest rerun rival | vs rerun | 95% interval | Rivals |
|---|---:|---:|---:|---|---:|---|---:|---|---:|
| 1,000,000 | 250.90 | 47.80 | 5.25× | GraphWaGu 189.10 | 3.96× | GraphWaGu 186.40 | 3.90× | — | 3/3 |

## Interpretation

The session sum adds the first readback, three pans and three zooms **within each trial** before taking the median. It was added during analysis, so it is exploratory. It excludes validation, waits between actions and user think time. The original metrics are reported separately.

Intervals are descriptive paired percentile bootstraps against the external library with the lowest rerun median. They do not adjust for selecting that library or for multiple endpoints. Cross-phase comparisons are descriptive. Invalid series never count as wins. Single-trial capacity results have no interval.

See [protocol](../../system/README.md), [scorecard](scorecard.csv), [all medians and tails](summary.csv), [all session sums by system](sessions.csv), [timing changes](pilot/changes.csv) and [screening results](pilot/README.md).
