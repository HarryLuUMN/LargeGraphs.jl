#!/bin/sh
set -eu
cd "$(dirname "$0")/../.."
out=${1:-benchmarks/results/artifacts/frames}
mkdir -p "$out"
julia --startup-file=no --project=benchmarks benchmarks/scripts/compare_frames.jl "$out" > "$out/julia.jsonl"
for n in 1000 2500 5000 10000 25000 50000 100000; do
    node benchmarks/scripts/offline_pan.cjs "$out/$n-"[0-3].html
done > "$out/skia.jsonl"
python3 benchmarks/scripts/frame_report.py "$out"
if [ "${INTERACTIONS:-0}" = 1 ]; then
    for n in 1000 2500 5000 10000 25000 50000 100000; do
        for i in 1 2 3; do
            BENCH_INTERACTION=1 node benchmarks/scripts/offline_pan.cjs "$out/$n-$i.html"
        done
    done > "$out/interaction.jsonl"
    python3 benchmarks/scripts/interaction_report.py "$out/interaction.jsonl"
fi
