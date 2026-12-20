# Pinned follow-up

Twelve measured rounds per graph. Times are median milliseconds and include a full pixel readback. Each of the four viewers appeared in every position three times. Each pair of distinct viewers occurred three times as consecutive entries within rounds.

The three external viewers were selected because each led at least one external fixed-graph endpoint in the [full rerun](tables.md). This is a separate comparison of those leaders. No original result is replaced.

Ratios divide the fastest external median by the LargeGraphs median. A win requires beating every rival in the same round. The 1.25× column counts rounds exceeding that margin against every rival.

## First readable frame

| Graph | LargeGraphs | D3 | Cosmos | GraphWaGu | Ratio | Wins | >1.25× |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1,000 | 2.70 | 2.95 | 39.45 | 11.95 | 1.09× | 9/12 | 0/12 |
| Cora | 3.20 | 3.60 | 40.75 | 12.50 | 1.12× | 12/12 | 3/12 |
| Facebook | 8.40 | 8.10 | 51.45 | 20.25 | 0.96× | 5/12 | 0/12 |
| 10,000 | 7.30 | 7.95 | 46.60 | 14.75 | 1.09× | 10/12 | 0/12 |
| 25,000 | 9.20 | 13.50 | 53.00 | 18.75 | 1.47× | 12/12 | 12/12 |
| 100,000 | 13.60 | 39.10 | 78.45 | 34.35 | 2.53× | 12/12 | 12/12 |
| 1M short edges | 38.35 | 268.65 | 306.25 | 155.95 | 4.07× | 12/12 | 12/12 |

## First frame and six camera moves

| Graph | LargeGraphs | D3 | Cosmos | GraphWaGu | Ratio | Wins | >1.25× |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1,000 | 10.85 | 12.90 | 49.65 | 20.30 | 1.19× | 11/12 | 2/12 |
| Cora | 11.45 | 15.60 | 51.40 | 21.50 | 1.36× | 12/12 | 12/12 |
| Facebook | 19.90 | 42.40 | 70.25 | 55.90 | 2.13× | 12/12 | 12/12 |
| 10,000 | 17.20 | 37.65 | 61.55 | 32.00 | 1.86× | 12/12 | 12/12 |
| 25,000 | 21.00 | 73.30 | 74.25 | 51.30 | 2.44× | 12/12 | 12/12 |
| 100,000 | 36.85 | 247.90 | 132.35 | 150.20 | 3.59× | 12/12 | 12/12 |

## Pan

| Graph | LargeGraphs | D3 | Cosmos | GraphWaGu | Ratio | Wins | >1.25× |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1,000 | 1.20 | 1.80 | 1.80 | 1.40 | 1.17× | 10/12 | 2/12 |
| Cora | 1.35 | 2.10 | 1.80 | 1.50 | 1.11× | 8/12 | 4/12 |
| Facebook | 1.45 | 6.10 | 3.30 | 6.40 | 2.28× | 12/12 | 12/12 |
| 10,000 | 1.50 | 4.80 | 2.50 | 3.00 | 1.67× | 12/12 | 12/12 |
| 25,000 | 1.50 | 9.75 | 3.50 | 5.20 | 2.33× | 12/12 | 12/12 |
| 100,000 | 1.50 | 34.20 | 8.70 | 19.00 | 5.80× | 12/12 | 12/12 |

## Zoom

| Graph | LargeGraphs | D3 | Cosmos | GraphWaGu | Ratio | Wins | >1.25× |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1,000 | 1.50 | 1.50 | 1.60 | 1.40 | 0.93× | 3/12 | 0/12 |
| Cora | 1.45 | 2.05 | 1.50 | 1.40 | 0.97× | 3/12 | 0/12 |
| Facebook | 2.60 | 5.50 | 3.10 | 5.90 | 1.19× | 12/12 | 3/12 |
| 10,000 | 1.85 | 5.15 | 2.40 | 2.80 | 1.30× | 12/12 | 8/12 |
| 25,000 | 2.45 | 10.30 | 3.50 | 5.10 | 1.43× | 12/12 | 11/12 |
| 100,000 | 6.20 | 35.00 | 8.80 | 17.15 | 1.42× | 12/12 | 12/12 |

The million-vertex workload measures startup only. It uses a separate synthetic graph with repeated communities. Session sums are exploratory. See the [scorecard](leaders-scorecard.csv) for one-sided sign tails and Holm adjustments within each metric. Repeated trials on the same device can be dependent.

[Raw snapshots](leaders) · [Protocol](../../system/README.md) · [All medians and tails](leaders-summary.csv)
