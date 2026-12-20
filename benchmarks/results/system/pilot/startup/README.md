# WebGL startup and upload trials

Each prototype ran alone with pinned viewer and harness hashes. Each cell is median first-frame time in milliseconds over 12 measurements after one warmup. This is a separate round of tuning. The 1M graph has short community edges and does not share the topology of the 10K–100K synthetic graphs.

| Trial | Facebook | 10K | 25K | 100K | 1M |
|---|---:|---:|---:|---:|---:|
| DefaultGL | 8.50 | 7.35 | 9.50 | 13.65 | 44.55 |
| Limits | 8.55 | 9.00 | 9.50 | 13.25 | 41.50 |
| Desync | 8.80 | 7.50 | 9.60 | 14.25 | 51.25 |
| Split | 8.80 | 8.15 | 9.10 | 13.50 | 49.05 |

Limits skips a capability query for texture sizes within WebGL 2's minimum guaranteed range. Desync also requests a desynchronized context. Split uploads complete rows and a final partial row from the original buffer. None improved startup on Facebook, and gains at other sizes came with regressions. The default remains unchanged.
