import csv
import json
import sys
from pathlib import Path
from statistics import median

source = Path(sys.argv[1])
samples = [json.loads(row) for row in source.read_text().splitlines()]
with source.with_suffix(".csv").open("w") as f:
    writer = csv.writer(f, lineterminator="\n")
    writer.writerow(["nodes", "pan_ms", "pan_p95_ms", "cross_border_ms", "zoom_ms", "node_peak_MiB", "html_MiB"])
    for n in sorted({int(r["file"].split("-")[0]) for r in samples}):
        group = [r for r in samples if r["file"].startswith(f"{n}-")]
        assert len(group) == 3
        pans = sorted(t for r in group for t in r["pan"])
        def middle(key):
            return median(r[key] for r in group)
        values = [median(pans), pans[85], middle("crossBorder"), middle("zoom"),
                  middle("maxRSSKiB") / 1024, middle("bytes") / 2**20]
        writer.writerow([n, *(round(x, 3) for x in values)])
