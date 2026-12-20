import csv
import json
import sys
from pathlib import Path
from statistics import median

out = Path(sys.argv[1])
def rows(name):
    return [json.loads(row) for row in (out / name).read_text().splitlines()]

skia = {r["file"]: r["first"] for r in rows("skia.jsonl")}
results = []
for r in rows("julia.jsonl"):
    if r["i"] == 0:
        continue
    r["skia"] = skia[f'{r["n"]}-{r["i"]}.html']
    r["lg_frame"] = r["html"] + r["skia"]
    r["lg_total"] = r["layout"] + r["lg_frame"]
    if "cairo" in r:
        r["gm_total"] = r["layout"] + r["cairo"]
    results.append(r)

with (out / "samples.csv").open("w") as f:
    writer = csv.DictWriter(f, fieldnames=list(results[0]), lineterminator="\n")
    writer.writeheader()
    writer.writerows(results)
with (out / "medians.csv").open("w") as f:
    writer = csv.writer(f, lineterminator="\n")
    fields = [key for key in results[0] if key != "i"]
    writer.writerow(fields)
    for n in sorted({r["n"] for r in results}):
        group = [r for r in results if r["n"] == n]
        assert sorted(r["i"] for r in group) == [1,2,3]
        writer.writerow([round(median(r[key] for r in group), 3) for key in fields])
