"""Summarize a complete one-machine run, including paired bootstrap intervals."""
import csv
import itertools
import json
import math
import random
import sys
from collections import Counter
from pathlib import Path
from statistics import median

GRAPHS = {n: ("PA", 3*n-6) for n in (1000,2500,5000,10000,25000,50000,100000)}
GRAPHS.update({2708: ("Cora", 5278), 4039: ("Facebook", 88234)})
GROUPS = {"offscreen": ("new", "old", "GLMakie", "CairoMakie"),
          "browser": ("new", "old", "WGLMakie")}
METHODS = set().union(*GROUPS.values())
REPLICATES = 20000


def quantile(ordered, p):
    x = (len(ordered)-1)*p
    lo = int(x)
    return ordered[lo] + (x-lo)*(ordered[math.ceil(x)]-ordered[lo])


def interval(values):
    ordered = sorted(values)
    return {"ci_low": quantile(ordered, .025), "ci_high": quantile(ordered, .975)}


def write_csv(target, rows):
    with target.open("w", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]), lineterminator="\n")
        writer.writeheader()
        for row in rows:
            writer.writerow({k: round(v, 6) if isinstance(v, float) else v for k,v in row.items()})


def read_samples(source):
    entries = {}
    for line in source.read_text().splitlines():
        r = json.loads(line)
        key = r["n"],r["i"],r["method"]
        assert key not in entries, key
        assert GRAPHS[r["n"]][1] == r["m"], key
        entries[key] = r
        if "browser_ms" in r:
            assert r["blue"] > 100 and 1000 < r["ink"] < 960000 and 1 <= r["captures"] <= 5
            assert r["bytes"] > 0 and r["export_ms"] > 0
    assert set(entries) == set(itertools.product(GRAPHS, range(11), METHODS))
    for n in GRAPHS:
        for j in range(11):
            assert sorted(entries[n,j,b]["position"] for b in METHODS) == [1,2,3,4,5]
        before = Counter()
        for j in range(1,11):
            order = sorted(METHODS, key=lambda b: entries[n,j,b]["position"])
            before.update(zip(order,order[1:]))
        assert len(before) == 20 and set(before.values()) == {2}
        for b in METHODS:
            assert Counter(entries[n,j,b]["position"] for j in range(1,11)) == {k:2 for k in range(1,6)}
    return entries


def duration(r, group):
    if "native_ms" in r:
        return r["native_ms"]
    return r["export_ms"] + r["skia_ms" if group=="offscreen" else "browser_ms"]


def summarize(folder):
    rows = read_samples(folder / "samples.jsonl")
    measurements, ratios = [], []
    for n, (graph, m) in GRAPHS.items():
        for group, methods in GROUPS.items():
            meta = dict(graph=graph, nodes=n, edges=m, group=group)
            times = {b: [duration(rows[n,j,b],group) for j in range(1,11)] for b in methods}
            assert all(math.isfinite(x) and x > 0 for v in times.values() for x in v)
            med = {b: median(v) for b,v in times.items()}
            draws = {b: [] for b in methods}
            rng = random.Random(156+n)
            for _ in range(REPLICATES):
                indices = rng.choices(range(10),k=10)
                for b, v in times.items():
                    draws[b].append(median(v[i] for i in indices))
            for b, v in times.items():
                measurements.append(dict(**meta, method=b, trials=len(v), median_ms=med[b],
                    p95_ms=quantile(sorted(v),.95), **interval(draws[b]), min_ms=min(v), max_ms=max(v)))
            for ref, pool in [("previous", ["old"]), ("best_other", methods[2:])]:
                fastest = min(pool, key=med.get)
                paired = [min(s) / x for s,x in zip(zip(*(draws[b] for b in pool)),draws["new"])]
                wins = sum(all(times[b][j] > x for b in pool) for j,x in enumerate(times["new"]))
                ratios.append(dict(**meta, comparison=ref, reference=fastest,
                    ratio=med[fastest]/med["new"], **interval(paired), wins=wins, trials=10))
    write_csv(folder / "latency.csv", measurements)
    write_csv(folder / "ratios.csv", ratios)
    print(f"Validated {len(rows)} records, {len(measurements)} timing series and {len(ratios)} contrasts.")


if __name__ == "__main__":
    summarize(Path(sys.argv[1]))
