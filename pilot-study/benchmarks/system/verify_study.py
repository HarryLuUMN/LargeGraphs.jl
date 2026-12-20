"""Verify the archived experiment without running a renderer or installing packages."""
import csv
import json
import sys
from pathlib import Path

from freeze import sha
from summary import load

phases = {'base': 920, 'final': 1160, 'repeat': 80, 'scale': 32, 'order': 220,
          'leaders': 364, 'corrected': 220, 'detail': 220}


def require(ok, msg):
    if not ok:
        raise ValueError(msg)


def verify(root):
    reference = json.loads((root/'final/artifacts.json').read_text())
    browser = None
    inventory = []
    for name, expected in phases.items():
        folder = root/name
        load(folder)
        artifacts = json.loads((folder/'artifacts.json').read_text())
        hashes = {f: artifacts['public/'+f] for f in ('lg.js','trial.js')}
        require(hashes['lg.js'] == sha(folder/'lg.js'), name+' viewer')
        for key in ['public/adapters.js','public/force.js']:
            require(reference[key] == artifacts[key], name+' '+key)
        if name in ('repeat', 'scale', 'order', 'leaders'):
            require(hashes['lg.js'] == reference['public/lg.js'], name+' changed the viewer')
        seen = measured = warmups = failed = skipped = 0
        for source in sorted(folder.glob('*/samples.jsonl')):
            plan = json.loads(source.with_name('jobs.json').read_text())
            rows = list(map(json.loads, source.open()))
            require(len(plan) == len(rows), source)
            for job, row in zip(plan, rows):
                require(all(row[k] == v for k, v in job.items()), job)
                browser = browser or row['env']
                require(row['env'] == browser, job)
                for suffix in ('ij', 'xy'):
                    key = f"public/inputs/{row['n']}.{suffix}"
                    require(artifacts[key] == reference[key], key)
                seen += 1
                if row.get('invalid') or row.get('error'):
                    if row.get('skipped'):
                        skipped += 1
                    else:
                        failed += 1
                    continue
                if name in ('leaders', 'corrected', 'detail'):
                    require(row['hashes'] == hashes, job)
                if row['track'] in ('fixed', 'capacity', 'pipeline', 'direct'):
                    require(row['visibility'] == 'visible', job)
                    require(min(row['stats']['blue'],row['stats']['gray']) >= 100, job)
                    require(all(value >= 100 for value in row['changed']), job)
                if row['i']:
                    measured += 1
                else:
                    warmups += 1
        require(seen == expected, name)
        inventory.append(dict(phase=name, records=seen, measured=measured, warmups=warmups,
                              failed=failed, skipped=skipped, viewer=hashes['lg.js'],
                              manifest=sha(folder/'SHA256SUMS')))
    for phase, subdir in [('corrected', 'qa'), ('detail', 'qa/lazy/verify-view')]:
        records = list(map(json.loads, (root/subdir/'samples.jsonl').open()))
        require(len(records) == 6, subdir)
        for r in records:
            require(r['hashes']['lg.js'] == sha(root/phase/'lg.js'), r['n'])
            require(len(r['metrics']) == 9 and max(m['mae'] for m in r['metrics']) <= 3, r['n'])
            require(r['motion']['changed'] >= 100, r['n'])
    with (root/'qa/replay.csv').open() as f:
        replay = list(csv.DictReader(f))
    require(len(replay) == 14 and all(row['original'] == row['replay'] for row in replay), 'replay')
    return dict(schema=1, browser=browser, snapshots=inventory,
                records=sum(r['records'] for r in inventory), measured=sum(r['measured'] for r in inventory),
                image_replays=len(replay), camera_views_per_build=54)


if __name__ == '__main__':
    info = verify(Path(sys.argv[1]))
    print(json.dumps(info, indent=2))
