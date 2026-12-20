"""Replay archived viewers with pinned script digests and compare saved image hashes."""
import json
import shutil
import subprocess
import sys
from pathlib import Path

from freeze import sha
from summary import load, table

home = Path(__file__).resolve().parent
root = Path(sys.argv[1])
viewer = Path('public/lg.js')
original = viewer.read_bytes()
report = []
try:
    for name in ['base', 'final']:
        folder = root / name
        load(folder)
        images = json.loads((folder / 'images.json').read_text())
        shutil.copyfile(folder / 'lg.js', viewer)
        hashes = {f: sha(Path('public') / f) for f in ['lg.js', 'trial.js']}
        for track in ['fixed', 'capacity']:
            run = 'replay-' + name + '-' + track
            subprocess.run([sys.executable, home/'jobs.py', run, track, '0', 'LargeGraphs'], check=True)
            subprocess.run([sys.executable, home/'chain.py', run], check=True)
            for x in map(json.loads, (Path(run) / 'samples.jsonl').open()):
                assert x['hashes'] == hashes
                file = f"{track}-LargeGraphs-{x['n']}.png"
                digest = images[f'{name}-{track}/{file}']
                actual = sha(Path(run) / file)
                report.append(dict(phase=name, n=x['n'], track=track, viewer=hashes['lg.js'],
                                   original=digest, replay=actual, match=actual == digest))
finally:
    viewer.write_bytes(original)
table(Path('replay.csv'), report)
assert len(report) == 14
print(sum(row['match'] for row in report), 'of', len(report), 'PNG files match byte for byte')
