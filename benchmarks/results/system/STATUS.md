## Repeat · 2026-12-20T07:54:24-06:00

The last 25k LargeGraphs trial timed out. The next D3 trial stalled before loading its frame. The original record stays in final. A fresh all-system block for this size is being recorded separately.

| Batch | Records |
|---|---:|
| repeat-fixed | 42 / 80 |

<!-- followup --># LargeGraphs system benchmark

**Initial rerun complete · 1,160 of 1,160 planned records** · 2026-12-20T07:52:39-06:00

[Baseline](base) frozen in `7d14fdd` · [Candidate](pilot) in `c5effc7` · [Current raw JSONL](final) · [Protocol](../../system/README.md)

Apple M4 Pro, Chromium with Metal, 1200 × 800. Counts include warmups.
Files under `final/` remain provisional until the SHA256 manifest is published.

| Track | Recorded | Passed | Invalid or skipped |
|---|---:|---:|---:|
| fixed | 480 / 480 | 471 | 9 |
| pipeline | 240 / 240 | 240 | 0 |
| live | 48 / 48 | 48 | 0 |
| capacity | 8 / 8 | 8 | 0 |
| host | 144 / 144 | 144 | 0 |
| direct | 240 / 240 | 239 | 1 |

## Completed graph sizes

Medians in milliseconds. A ratio above 1 favors LargeGraphs. Only complete measured series qualify. The direct track gives all viewers the new Julia layout API. Its baseline column is empty because it was added after freezing the original pipeline.

| Track · metric | Nodes | Before | Rerun | Fastest valid rival | Ratio | Rivals |
|---|---:|---:|---:|---|---:|---:|
| fixed · first | 1,000 | 4.90 | 3.00 | D3 3.20 | 1.07× | 9 |
| fixed · first | 2,708 | 4.60 | 3.60 | D3 3.90 | 1.08× | 9 |
| fixed · first | 4,039 | 11.50 | 17.10 | D3 9.90 | 0.58× | 9 |
| fixed · first | 10,000 | 14.20 | 19.30 | D3 9.30 | 0.48× | 9 |
| fixed · first | 100,000 | 93.70 | 14.00 | GraphWaGu 37.30 | 2.66× | 8 |
| pipeline · total | 1,000 | 17.50 | 15.10 | D3 18.40 | 1.22× | 9 |
| pipeline · total | 2,708 | 24.00 | 22.40 | D3 23.20 | 1.04× | 9 |
| pipeline · total | 4,039 | 221.60 | 257.40 | D3 162.20 | 0.63× | 9 |
| pipeline · total | 10,000 | 97.00 | 162.70 | D3 91.00 | 0.56× | 9 |
| live · drag | 1,000 | 2.10 | 1.30 | D3 3.60 | 2.77× | 1 |
| live · drag | 2,708 | 3.20 | 2.15 | D3 9.15 | 4.26× | 1 |
| live · drag | 4,039 | 15.20 | 5.50 | D3 18.90 | 3.44× | 1 |
| live · drag | 10,000 | 10.35 | 6.00 | D3 41.50 | 6.92× | 1 |
| capacity · first | 1,000,000 | 250.90 | 47.80 | GraphWaGu 186.40 | 3.90× | 3 |
| host · total | 1,000 | 14.60 | 13.70 | PyVis 132.00 | 9.64× | 5 |
| host · total | 2,708 | 15.40 | 13.30 | GraphMakie 117.00 | 8.80× | 5 |
| host · total | 4,039 | 36.60 | 48.50 | HoloViews 226.40 | 4.67× | 5 |
| host · total | 10,000 | 32.80 | 26.70 | HoloViews 251.60 | 9.42× | 5 |
| direct · total | 1,000 | — | 12.40 | D3 15.50 | 1.25× | 9 |
| direct · total | 2,708 | — | 16.50 | D3 17.20 | 1.04× | 9 |
| direct · total | 4,039 | — | 76.50 | GraphWaGu 58.40 | 0.76× | 9 |
| direct · total | 10,000 | — | 103.40 | D3 58.90 | 0.57× | 9 |

## Candidate screening

Times are in ms. The candidate ran alone. Independent all-system reruns will replace these preliminary rankings.

| Graph | First frame before | Candidate | Fastest frozen rival | Zoom before | Candidate zoom |
|---|---:|---:|---|---:|---:|
| 1,000 | 4.9 | 2.9 | D3 3.3 | 2.2 | 1.6 |
| Cora | 4.6 | 3.2 | D3 4.5 | 2.1 | 1.6 |
| Facebook | 11.5 | 8.7 | D3 9.6 | 5.6 | 2.7 |
| 10,000 | 14.2 | 7.4 | D3 10.0 | 7.3 | 1.9 |
| 25,000 | 28.6 | 9.2 | D3 16.2 | 15.0 | 2.4 |
| 100,000 | 93.7 | 13.1 | GraphWaGu 36.3 | 53.3 | 6.7 |

The 100K baseline has two incomplete competitors. All other baseline batches passed.
The direct Julia SFDP path is tracked separately from the original shared pipeline.
A formal conclusion requires a completed rerun and quality checks.
