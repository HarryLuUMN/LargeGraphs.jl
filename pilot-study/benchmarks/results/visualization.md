# SFDP and offline canvas benchmarks

The 10,000-node graph took **47.35 s before and 226 ms after** when adding
the time to generate standalone HTML to the time to rasterize its first frame
in Skia. That is **209×** for the two measured stages. The dominant improvement
came from the layout. Drawing the exported graph itself took roughly 150 ms in
both versions.

## From a graph to a saved HTML file

Medians in milliseconds. Each row uses the same graph and sequence of layout
seeds on both revisions. The baseline is [fd70dfd](https://github.com/HarryLuUMN/LargeGraphs.jl/commit/fd70dfd)
and the final code is [adfb822](https://github.com/HarryLuUMN/LargeGraphs.jl/commit/adfb822).

| Graph | Nodes | Edges | Before | After | Speedup |
| --- | ---: | ---: | ---: | ---: | ---: |
| Erdős–Rényi | 200 | 385 | 16.76 | 2.68 | 6.3× |
| Erdős–Rényi | 800 | 2,033 | 263.65 | 10.00 | 26.4× |
| Preferential attachment | 1,000 | 2,994 | 439.03 | 13.71 | 32.0× |
| Erdős–Rényi | 5,000 | 15,004 | 9,612.33 | 52.84 | 181.9× |
| Preferential attachment | 10,000 | 29,994 | 47,104.05 | 82.37 | 571.9× |

## Before and after each change

Times are milliseconds. Each comparison uses the immediately preceding code
and the indicated workload. Stage speedups cannot be multiplied together.

| Commit | Change | Measurement at 10,000 nodes | Before | After | Speedup |
| --- | --- | --- | ---: | ---: | ---: |
| db14c4d | Synchronous, vectorized CPU forces with adjacency corrections | Graph to HTML | 47,104.05 | 480.24 | 98.1× |
| 2959a1f | Group distant repulsion by cell | Graph to HTML | 480.24 | 168.59 | 2.85× |
| 76b6957 | Typed JSON records for standard fields | Graph to HTML | 168.59 | 96.87 | 1.74× |
| 4a3110d | Reuse padded canvas | Short pan, per move | 315.22 | 0.994 | 317.1× |
| 96d9447 | Project nodes once and skip redundant style assignments | First draw, random positions | 372.67 | 327.83 | 1.14× |
| adfb822 | Preallocate storage and remove duplicate attribute copies | Graph to HTML | 94.82 | 82.37 | 1.15× |

The HTML benchmark ran again after the viewer changes, yielding 94.82 ms
before the storage change. The small difference from 96.87 ms is within the
observed run variability. For an isolated serialization check, saving a fixed
random layout dropped from 69.53 to 7.69 ms, with median allocations falling
from 96.6 to 23.8 MB. Graphs with extra attributes still use dictionaries for
the affected collection.

### First rasterized frame of the actual exports

A separate run warmed both revisions on a 1,600-node path. For each seed,
the second stage reads the corresponding embedded payload using the matching
offline viewer. Times include JSON parsing and canvas drawing through pixel
readback. The total adds the two separately timed stages for each seed.
It excludes process startup, reading the HTML from disk, browser navigation,
DOM layout, compositing and display refresh.

| Seed | Julia before | Skia before | Sum before | Julia after | Skia after | Sum after |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 156 | 48,521.40 | 162.17 | 48,683.58 | 82.55 | 159.71 | 242.26 |
| 157 | 46,790.35 | 150.19 | 46,940.54 | 82.88 | 143.19 | 226.07 |
| 158 | 47,201.62 | 149.57 | 47,351.19 | 80.43 | 144.13 | 224.55 |

### Panning a graph with random positions

This separate workload uses 10,000 nodes, 30,000 edges, 250 labels and three
30-move drags. Each move advances 3 px horizontally and 1 px vertically.
The workload stays inside the 128 px border.

| Stage | Original | Padded buffer | Buffer and shared projections |
| --- | ---: | ---: | ---: |
| Median initial draw | 317.50 | 372.67 | 327.83 |
| Median pan | 315.22 | 0.994 | 0.942 |
| 95th percentile pan | 393.42 | 1.326 | 1.642 |

The final version drew the initial random scene about 3% slower and panned
about 335× faster. Crossing the cache boundary, zooming or settling a
fractional pan still incurs a full redraw. The cached pan differed from the
same view redrawn from scratch by a mean of 0.00048 per channel on a 0–255
scale. The test also checks a boundary crossing, zoom and fractional pan.
The measurements use Node with a Skia canvas and a minimal DOM stub. Browser
FPS, Sigma.js and WebGPU performance are unmeasured.

## Layout and measurement details

- Apple M4 CPU family, macOS arm64, Julia 1.12.3 with eight threads and one BLAS thread. Graphs 1.14.0, NetworkLayout 0.4.10, JSON3 1.14.3, StructTypes 1.11.0, Node 22.22.3 and @napi-rs/canvas 0.1.97.
- The first three scenarios come from the existing suite. The larger cases use the same generators with seeds 44 and 55. The timed stages are `layout_graph` with SFDP and an 80-iteration limit, `assemble_graph` and `savehtml` at 1200 × 800. This excludes graph generation, explicit garbage collection and post-run checks.
- The suite runs in order in one Julia process. The first three graphs each have two warmups and five samples. The larger graphs have three samples each without additional warmups. The first grid call on 5,000 nodes includes compilation. Final samples were 141.15, 50.65 and 52.84 ms. The isolated export test uses two warmups and seven samples. Small samples and machine load limit the precision of these comparisons.
- All three 10,000-node exports matched the original ordered node IDs, edge endpoints, interaction settings and configuration. All final exported coordinate pairs were distinct. UUIDs are generated per run.
- Coordinates change. The parallel solver updates all positions simultaneously. The grid approximates the distant repulsive field and retains explicit local interactions. On 10,000 nodes, median mean edge length divided by RMS node distance from the centroid changed from 0.651 to 0.667, and the edge-length coefficient of variation from 0.351 to 0.355. These are descriptive checks, not a guarantee of identical visual quality. Use `sfdp_method=:networklayout` for the original solver.

## Reproduction

[Julia samples](raw/visualization.json) · [Canvas, frame and export samples](raw/canvas.json)

Run the following in a checkout containing this report. The scripts resolve
the source tree through the active Julia project or the Node working directory.
Use the same dependency versions for both checkouts. The baseline can take
several minutes. To isolate an intermediate change, substitute its commit
for the baseline revision.

```sh
scripts="$PWD/benchmarks/scripts"
tmp=$(mktemp -d)
git worktree add --detach "$tmp/base" fd70dfd
npm install --prefix "$tmp" @napi-rs/canvas@0.1.97
export NODE_PATH="$tmp/node_modules" OPENBLAS_NUM_THREADS=1
for revision in base final; do
  (
    if [ "$revision" = base ]; then cd "$tmp/base" || exit 1; fi
    julia --project=. -e 'using Pkg; Pkg.instantiate()'
    julia -t 8 --project=. "$scripts/visualize.jl" > "$tmp/$revision-pipeline.jsonl"
    julia -t 8 --project=. "$scripts/standalone_export.jl" > "$tmp/$revision-export.jsonl"
    julia -t 8 --project=. "$scripts/frame_exports.jl" "$tmp/frames-$revision" > "$tmp/$revision-frames.jsonl"
    node "$scripts/offline_pan.cjs" "$tmp/frames-$revision"/15*.html > "$tmp/$revision-draw.jsonl"
    node "$scripts/offline_pan.cjs" > "$tmp/$revision-pan.jsonl"
  )
done
git worktree remove "$tmp/base"
echo "$tmp"
```
