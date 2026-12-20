# Medium graph experiments

The first four tuning attempts after the full rerun reused the previous viewer through browser caching. They are excluded. These numbers are from fresh trials with Subresource Integrity and recorded code hashes, including a new run of Select. Each build ran in isolation with one warmup and seven measurements per graph.

All four alternatives raised the static Canvas cutoff from 12,000 to 131,072 vertices plus edges. Cap2 changed the cutoff alone. Cached2 retained paths with 512 segments per batch. Big2 and Tiny2 used 2,048 and 128 segments. The switch only affects Facebook, 10K and 25K in the fixed suite.

| Variant | Facebook first | Facebook session | 10K first | 10K session | 25K first | 25K session |
|---|---:|---:|---:|---:|---:|---:|
| Select | 8.3 | 20.3 | 7.1 | 16.1 | 8.8 | 20.1 |
| Cap2 | 8.0 | 27.9 | 6.8 | 20.9 | 11.0 | 34.0 |
| Cached2 | 8.2 | 22.0 | 6.9 | 18.8 | 12.1 | 30.2 |
| Big2 | 8.2 | 21.2 | 6.5 | 17.7 | 11.1 | 28.0 |
| Tiny2 | 9.8 | 26.5 | 8.2 | 22.2 | 12.7 | 34.0 |

All times are median milliseconds. Each session includes the first frame and six camera updates. Every alternative increased session time on all three affected graphs. The default cutoff remains unchanged.

[Per-change timings](changes.csv) · [Image comparisons](quality.csv)
