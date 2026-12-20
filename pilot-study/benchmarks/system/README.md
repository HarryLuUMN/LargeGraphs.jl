# Same-machine graph visualization study

Use a scratch directory **outside** the checkout. The runner writes files locally. The
browser is the actual benchmark process. Only localhost is used at runtime.
Apple Silicon runs use Metal through Chromium, with the reported ANGLE renderer
recorded per trial. Do not mix in headless SwiftShader or cloud results.

## Setup

Use Julia 1.12, Python 3.12 and Node 22. Start in the checkout root.
The capacity fixture stores all three million edges. No template expansion
takes place in timed code. Run the following setup once. Reuse the same inputs
for all phases and compare their digests before reporting results.

```sh
export WORK="$(mktemp -d)"
export B="$PWD/benchmarks/system" JULIA="$(command -v julia)"
export MAKIE_PROJECT="$B" JULIA_NUM_THREADS=8 OPENBLAS_NUM_THREADS=1 NUMBA_NUM_THREADS=4
julia --project="$B" -e 'using Pkg; Pkg.instantiate()'
mkdir -p "$WORK/public/inputs"
curl -fsSL https://raw.githubusercontent.com/asolayman/cora_dataset/master/cora.cites -o "$WORK/cora.txt"
curl -fsSL https://raw.githubusercontent.com/alyssonmessias/datasets/master/facebook_combined.txt -o "$WORK/facebook.txt"
julia --project="$B" "$B/../cross/fixtures.jl" "$WORK/public/inputs" 1000 "$WORK/cora.txt" "$WORK/facebook.txt" 10000 25000 100000
ln -s "$PWD/examples" "$WORK/examples"
cd "$WORK"
node examples/million/extract.cjs
node "$B/../cross/capacity.cjs" "$WORK/public/inputs"
cp "$B"/package*.json .
npm ci --legacy-peer-deps
mkdir -p duck public/duckdb
(cd duck && tar xzf "$(npm pack @duckdb/duckdb-wasm@1.29.1-dev260.0 --silent)")
cp duck/package/dist/duckdb-{browser-{eh,mvp}.worker.js,eh.wasm,mvp.wasm} public/duckdb
python3.12 -m venv venv
venv/bin/pip install -r "$B/requirements.txt"
mkdir -p GraphWaGu-main
curl -fsSL https://codeload.github.com/harp-lab/GraphWaGu/tar.gz/bee7b7b834d96a81cff7a1c8910c4a78b9d9c48b | tar xz --strip-components=1 -C GraphWaGu-main
node "$B/build.cjs"
venv/bin/python -u "$B/serve.py" 9120
```

Open http://127.0.0.1:9120/ in **one** Chromium tab. Leave it open and check that
the actual renderer is the expected device. In the same scratch directory in
a second terminal, enqueue one batch at a time, for example

```sh
python3 "$B/jobs.py" check smoke 0
# Wait for check/samples.jsonl to have all ten records before continuing.
python3 "$B/chain.py" check base-fixed:fixed:7 base-pipeline:pipeline:5 base-live:live:5 base-capacity:capacity:1 base-host:host:5 --continue
python3 "$B/freeze.py" base base-fixed base-pipeline base-host base-live base-capacity
```

Run `python3 "$B/timeouts.py" base-fixed` in another terminal once that
batch exists. After an observed renderer crash, close the failed tab, record
the failed job with `python3 "$B/crash.py" G6 100000` (substitute the actual
method and size), then reopen the benchmark. Never classify an already
running sample as a crash solely because it is taking a long time.

A new queue replaces any pending jobs. A browser reload resumes from the first
unrecorded row. Track names are fixed, pipeline, direct, host, live and capacity. To
run a candidate, redeploy the viewer via build.cjs and append LargeGraphs
after the round count, e.g. `python3 "$B/jobs.py" r1 fixed 7 LargeGraphs`.
Repeat the full schedule with fresh names for the last run. Include
`final-direct:direct:5` after the other batches and add `final-direct` to the
frozen set. The direct track is an additional follow-up. The original
pipeline remains in both phases. Restart the
Julia worker via a server restart if changing Julia code. Use
`python3 "$B/summary.py" results base final` and
`python3 "$B/validate_images.py" base-fixed final-fixed`. The former checks the
manifest before reading each run. All PNGs remain in the original run folders.

## Endpoints

- **Fixed** uses identical 32-bit coordinates and unsigned edge pairs. Start at
  the viewer API with all scripts loaded in a fresh iframe. Include API-specific
  data conversion, fitting, drawing, composition and a 1200 × 800 RGBA readback.
  Each camera motion includes readback. The submitted time before readback
  is also recorded. Pixel access synchronizes GPU work and can penalize GPU
  paths. These timings are not display latency. The display scale seen by all
  adapters is 1. Device-native refresh is retained. Each trial runs three pans
  and three zooms. For graphs up to 10K, also render eight animation callbacks
  with a changing camera. FPS uses the last seven frame intervals.
- **Pipeline** starts with a binary edge list in browser memory. It includes a
  loopback request, parsing the graph in Julia, a shared SFDP layout at seed 156
  with an 80-iteration limit, coordinates returned over HTTP, and the first
  readback. An additional pan checks the camera. This isolates the cost of
  swapping viewers in a common Julia application. It cannot rank native layouts.
- **Direct** repeats pipeline with `sfdp_positions` for every viewer. This
  new entry point reuses adjacency lists. Run `julia --project="$B"
  "$B/check_layout.jl" public/inputs` to check both coordinate APIs and
  the original fixture bytes separately from timing. Fixed coordinates pass
  through the compact exporter's quantization and six-decimal rounding.
  Layout tracks send raw Float32 pairs. Both APIs must match at Float64
  and Float32, and the compact export must match the fixed fixture bytes.
- **Host** starts before a request to a warm Python or Julia process. It
  includes reading the arrays, API calls, creating HTML or an inline PNG,
  HTTP delivery, loading in a new iframe and the first visually nonempty
  readback. Local widget runtime files replace CDN downloads. The Cosmograph adapter
  resolves both bundled DuckDB loaders locally and sets a white background
  in widget state to match the other viewers. HTML widgets
  use the Jupyter embedding protocol. No Jupyter server, kernel startup,
  notebook websocket, or untrusted-code prompts are timed. The GraphMakie
  reference is CairoMakie PNG output. HoloViews exports static Datashader
  edges with interactive Bokeh points. Outputs have different capabilities.
- **Live** includes seeded positions, initializing a force system and viewer,
  initial readback, grabbing the same node, and 12 pin updates with simulation
  and readback. Three release frames are logged separately. Spring and
  repulsion models differ. A pin mismatch or static image fails validation.
- **Capacity** is a separate, short-edge synthetic workload with 3M explicit
  links, one warmup and one measured trial. It is not a maximum-size estimate.

The default host adapter passes both endpoint columns directly to
Datashader Canvas.line with axis=1 and displays the resulting image through
HoloViews. Building thousands of separate HoloViews paths can raise runtime
substantially. Both approaches draw every edge.

The WebGL and Canvas viewers have different support for styles, antialiasing,
labeling, hit testing and mutable objects. GraphWaGu is the upstream renderer
with the viewport, node radius and initial draw scheduling adapted in build.cjs.
Its default translucent black lines and blue points differ from other palettes.
Each trial is isolated with a new iframe. Adapter order rotates each round.
Only round zero is warmup. No timing outliers are removed. Invalid or incomplete
series are excluded, never counted as competitor losses. Browser heap readings
are shared across frames and process high-water RSS is cumulative. Neither is
suitable for a per-library peak memory ranking.

## Reading the results

The median of trial medians is the latency headline. p95 pools individual
camera or drag events and is descriptive. Compare against the fastest valid
external median separately for each graph and endpoint. The paired percentile
interval uses 3,000 resamples against that selected reference. It is descriptive,
does not correct for selecting a winner, and is not a confidence bound on
generalization. The wins25 count requires all measured rivals to be at least
1.25 times slower within that round. p25 is the one-sided sign tail under
independent equiprobable rounds, without multiplicity correction. Shared
hardware and round order may induce dependence. Never use this as proof of global
significance. A large, repeatable lead must hold in both the frozen and final
comparisons. One-shot capacity results do not establish repeatability.

## Recovery and image checks

Run the following in the scratch directory after sealing a rerun that
contains a missing LargeGraphs series at 25,000 vertices. Keep the original
failure. The report only accepts a full replacement block, including every
rival. To reproduce other reruns without missing data, omit the repeat phase.

```sh
python3 "$B/repeat_size.py" final-fixed 25000 repeat-fixed
python3 "$B/chain.py" repeat-fixed
python3 "$B/freeze.py" repeat repeat-fixed
python3 "$B/summary.py" results base final repeat
venv/bin/python "$B/report.py" results
sh "$B/verify-viewer.sh"
```

The verifier adds checks after the timed runs. It compares every accelerated
camera view against the CPU renderer, including clipped views, fractional
offsets, panning in both dimensions and an exact round trip. It also requires
visible markers and edges after a live simulation step. Each record in
`verify-view/samples.jsonl` stores the rendering backend and pixel errors.

## Cross-checks

`venv/bin/python "$B/audit.py" results` verifies the sealed snapshots,
input and adapter digests, browser identity, condition order and frame checks.
It also writes coverage.csv, failures.csv and robustness.csv. Each round
compares LargeGraphs to the fastest external sample from that same round.
The one-sided sign tail counts rounds in which every qualifying rival took
more than 1.25 times as long. Holm adjustments cover graph sizes within each
track and metric. The analysis is exploratory, with no adjustment across
metrics. Shared hardware, order and calibration can make rounds dependent.

## Testing order effects

Rotating the starting adapter changes its position but largely preserves its
predecessor. The order sensitivity check keeps the same code, graphs and
timers. It uses a Williams design. For each graph, ten measured rounds put
each adapter in every position once. Each ordered pair of distinct adapters
appears once as neighbors within a round. Round zero is a separate warmup.
This follow-up targets the two graphs where first-frame times changed most
between isolated and mixed execution. It does not replace the original runs.

```sh
python3 "$B/balanced.py" final-fixed order-fixed 4039 10000
python3 "$B/chain.py" order-fixed --continue
python3 "$B/freeze.py" order order-fixed
mkdir order-results
ln -s ../results/order order-results/order
python3 "$B/summary.py" order-results order
```

## Repeated capacity

Repeat the one-million-vertex test with all four viewers. The follow-up
script checks the sealed viewer, deployed inputs, browser and validation
flags against the full rerun. It also generates per-trial predecessor data
and summed camera sessions for the order check.

```sh
python3 "$B/jobs.py" scale-capacity capacity 7
python3 "$B/chain.py" scale-capacity
python3 "$B/freeze.py" scale scale-capacity
venv/bin/python "$B/followup.py" results scale order
```


## Viewer identity

The server pins the viewer and trial scripts to their SHA-256 digests and
sets Subresource Integrity on both before timing starts. A new trial page
is generated for every iframe. The controller records both digests with
the result. The QA run checks that it executed the expected verifier, and
rejects ordinary timing rows. Restart the server and reload the controller
when upgrading from the original study harness. Earlier trial rows predate
this instrumentation. Their manifests identify the deployed files.

To check earlier snapshots against a pinned deployment, start a fresh
controller with the same adapters and fixtures. Run
`python3 "$B/replay.py" /path/to/results` in its scratch directory.
The script verifies each archived manifest and re-renders both viewers.
It compares the PNG digests with the archived first frames for all six
fixed graphs and the million-vertex graph. The replay is untimed for
ranking purposes. GPU and browser differences can change image bytes.

## Pinned follow-up against the leading renderers

Keep the viewer used in the full rerun unchanged. The three competitors
that attained the fastest external median for at least one fixed endpoint
in that rerun were D3 Canvas, Cosmos and GraphWaGu. All three also ran at
one million vertices. Compare the four adapters in three independently
shuffled Williams squares at each size. This gives 12 measured rounds,
three occurrences at each position, and three occurrences of every ordered
pair of adjacent systems within rounds. Preserve one initial warmup. The
shortlist is a sensitivity check and cannot replace the ten-system ranking.

```sh
python3 "$B/shortlist.py" queue fixed
python3 "$B/chain.py" leaders-fixed
python3 "$B/shortlist.py" queue capacity
python3 "$B/chain.py" leaders-capacity
python3 "$B/freeze.py" leaders leaders-fixed leaders-capacity
python3 "$B/shortlist.py" verify /path/to/results/final
python3 "$B/summary.py" results leaders
```

Use a separate scratch directory for this follow-up so that its summary
files do not overwrite the full study. Keep the same graph files and
adapter bundle. Verification reads the original input digests and checks
the script hashes in every recorded row.

After verifying the shortlist, run `python3 "$B/leader_report.py" results`
to generate the per-system timing table and threshold wins for each graph.
The first-frame family includes all seven graphs. The other metrics cover
the six graphs that have camera updates.

## Small-graph zoom correction

The archived renderer and the current build differ in the small Canvas
path at magnification of 2× or more. Run the balanced schedule for both
affected graphs with the current build and all ten adapters, then time
three higher zoom levels on each version in isolation. The first zoom
includes setup. The other two reuse the kernel. These results are separate
from the frozen study. The normal camera sequence only reaches 1.16×.

```sh
python3 "$B/balanced.py" /path/to/results/final/final-fixed corrected-fixed 1000 2708
python3 "$B/chain.py" corrected-fixed
python3 "$B/freeze.py" corrected corrected-fixed
python3 "$B/detail.py" /path/to/results/final/lg.js results/corrected/lg.js
```

## Verify the published study

Run the following from the checkout root with Python 3.10 or later. This
reads the eight sealed snapshots and camera checks using the standard
library. It checks hashes, job order, input consistency, browser identity
and recorded script digests where available. It generates the machine-readable
inventory used to monitor the branch.

```sh
python3 benchmarks/system/verify_study.py benchmarks/results/system > /tmp/lg-study.json
diff -u benchmarks/results/system/inventory.json /tmp/lg-study.json
```
