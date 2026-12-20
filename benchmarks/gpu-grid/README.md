# WebGPU multilevel grid experiment

Standalone research code for LargeGraphs.jl, kept separate from the released viewer and the frozen pilot. The benchmark tests a Fruchterman–Reingold step on Chen/pkustk13 with an Apple M4 Pro (20 GPU cores, 24 GB unified memory) in Edge 158. The browser reports Apple Metal 3 hardware.

## Replicate

Download [pkustk13.zip](https://nrvis.com/download/data/misc/pkustk13.zip) from the [Network Repository](https://networkrepository.com/pkustk13.php) and credit the repository and P. Chen when using this input. ZIP SHA-256 `295e5d0ee5fdcf967e8e4ce7c7487024c3b217d66cb823964660b5e7803e05a5`. No graph data is distributed here.

From this directory run `python3 pack.py /path/to/pkustk13.zip` and open `index.html` in a foreground hardware WebGPU browser. The page downloads lg-grid-final.json after all 32 runs. Use #manual to save manually. In a scratch copy, save the downloaded file as validation.json and run `python3 analyze.py`. No package installation is required.

The symmetric pattern has 3,355,860 stored entries. Mirroring off-diagonal elements gives 6,616,827 CSR visits including 94,893 diagonal zeros in the force sum. This corresponds to 3,260,967 unique non-loop undirected edges. Each node reads its own row once per iteration. Paper input preprocessing and force parameters may differ.

## Algorithm and checks

Each step estimates bounds, scatters vertices to linked buckets, and reduces mass and first moments from 256² down to 2². A target evaluates its local bucket neighborhood exactly and each remaining cell at the first applicable level by its center of mass. The fixed stencil avoids data-dependent tree descent. Grid32 keeps a one-cell halo through 32², then visits only the home cell at finer levels. Grid256 keeps the halo at all levels. Crowded buckets can make local work quadratic.

The two controls share this construction, bounds, CSR, integrator and command sequence. They use a stackless depth-first Barnes–Hut walk with max cell width / distance below theta and open cells containing the target. They are independent controls, **not** the authors' Hilbert-ordered GPU quadtree. The [PacificVis paper](https://www-new.evl.uic.edu/documents/pacificvisgraphwagu.pdf) reports 5.48 ms on an RTX 4070 Laptop. That is a cross-device reference only.

Each seed starts with a uniform unit square. The ideal length is 1/sqrt(n). Attraction has magnitude d²/k and repulsion k²/d with a squared-distance floor of 1e-12. The displacement cap decays geometrically in blocks of 20. Each timed sequence starts over after 20 warmup steps and an untimed initial probe. Host elapsed time includes encoding, submission, 1,000 GPU steps and a queue completion fence. It excludes compilation, input preparation, final readback, verification and rendering. Reported times describe throughput, not display FPS. Atomic bucket order can vary.

The final benchmark checks per-node step and adjacency counters, finite positions and movement. It recomputes repulsion in JS double precision against all sources for 128 evenly spaced target indices and separately replays the coordinate update using GPU repulsion and CPU attraction. Relative L2 is the ratio of stacked vector norms. The initial probe shares coordinates across methods, while the last probe follows each method's own trajectory. Neither checks final drawing quality or convergence. The seed bootstrap only describes this one graph on this device.

## Held-out results

[Raw trials](validation.json) use seeds 101–108 and two cycles of a balanced four-method order. Values are medians over eight starts.

| Method | ms per step | Initial relative L2 | Last relative L2 |
| --- | ---: | ---: | ---: |
| Grid32 | 0.4109 | 0.479% | 1.769% |
| BH theta 2 | 0.4930 | 4.802% | 8.278% |
| Grid256 | 0.5442 | 0.058% | 0.393% |
| BH theta 1 | 0.9269 | 0.441% | 1.117% |

Grid32 beat BH theta 2 in 8/8 paired timings with median paired ratio 1.211. Grid256 beat BH theta 1 in 8/8 with median ratio 1.707. This is one graph and two operating points. Grid256 is slower than BH theta 2.

## Exploratory records

These earlier runs predate the final harness. Keep them separate from validation. [first](first.json) covers the five GraphWaGu JSON inputs from harp-lab/GraphWaGu at bee7b7b834d96a81cff7a1c8910c4a78b9d9c48b. [main](main.json) measures the full halo before work counters. [audit](audit.json) adds counters and BH controls. In these three files wide is the halo radius. In [tune](tune.json) wide denotes the finest grid retaining the halo. Tuning used seeds 47–48. An initial probe development run failed because it compared post-warmup coordinates to fresh inputs. The final harness resets positions before the probe and again before timing.

