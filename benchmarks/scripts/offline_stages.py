"""Run the original viewer and cumulative changes on identical saved payloads."""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

source = Path(sys.argv[1]).resolve()
harness = Path("benchmarks/scripts/offline_pan.cjs").resolve()
viewer = Path("assets/offline-viewer.js")
old = subprocess.check_output(["git", "show", sys.argv[2] + ":" + str(viewer)], text=True)
current = viewer.read_text()
variants = {
    "original": old,
    "indexed": current.replace("const raster = edgeRaster(", "const raster = false && edgeRaster("),
    "edges": current.replace("const atlas = markerAtlas(nodes, labels);", "const atlas = null;"),
    "markers": current,
}
assert len(set(variants.values())) == len(variants)
with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)
    (root / "assets").mkdir()
    for n in (1000, 10000, 100000):
        names = [f"{n}-{i}.html" for i in range(4)]
        for name, code in variants.items():
            (root / viewer).write_text(code)
            for f in names:
                body = (source / f).read_text()
                assert body.count(current) == 1
                (root / f).write_text(body.replace(current, code))
            output = subprocess.check_output(["node", harness, *names], cwd=root, text=True)
            for line in output.splitlines():
                print(json.dumps(dict(stage=name, **json.loads(line))), flush=True)
