"""Compare the cost of three deep zooms before and after the small-graph correction."""
import json
import shutil
import subprocess
import sys
from pathlib import Path
from statistics import median

from summary import table
from freeze import sha

home = Path(__file__).resolve().parent
archived, corrected = map(Path, sys.argv[1:])
trial, viewer = Path('public/trial.js'), Path('public/lg.js')
original, current = trial.read_bytes(), viewer.read_bytes()
old = b'[1.08,8],[1.16,8],[1.04,8]'
new = b'[2,8],[2.25,8],[2.50,8]'
assert original.count(old) == 1
rows = []
try:
    trial.write_bytes(original.replace(old, new))
    for name, build in [('detail-before', archived), ('detail-after', corrected)]:
        shutil.copyfile(build, viewer)
        path = Path(name)
        path.mkdir()
        jobs = [dict(run=name, track='fixed', n=n, i=i, j=0, method='LargeGraphs')
                for n in [1000, 2708] for i in range(13)]
        (path/'jobs.json').write_text(json.dumps(jobs))
        Path('queue.detail').write_text(json.dumps(jobs))
        Path('queue.detail').replace('queue.json')
        subprocess.run([sys.executable, home/'chain.py', name], check=True)
        data = list(map(json.loads, (path/'samples.jsonl').open()))
        assert len(data) == len(jobs)
        assert all(x['hashes'] == {'lg.js':sha(build), 'trial.js':sha(trial)} for x in data)
        for n in [1000, 2708]:
            zooms = [x['zoom'] for x in data if x['n'] == n and x['i']]
            rows.append(dict(phase=name, n=n, rounds=len(zooms),
                             enter_2x_ms=round(median(t[0] for t in zooms), 3),
                             next_2_25x_ms=round(median(t[1] for t in zooms), 3),
                             next_2_5x_ms=round(median(t[2] for t in zooms), 3)))
    table(Path('detail.csv'), rows)
finally:
    trial.write_bytes(original)
    viewer.write_bytes(current)
