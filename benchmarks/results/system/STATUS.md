# LargeGraphs system benchmark

**Full rerun in progress** on Apple M4 Pro, Chromium and Metal at 1200 × 800.
Track this file on `perf/system-study`. The baseline is frozen at `7d14fdd`.
[Raw baseline](base) · [Candidate trials](pilot) · [Protocol](../../system/README.md)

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
