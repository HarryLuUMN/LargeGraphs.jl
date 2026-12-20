"""Verify follow-up snapshots and summarize repeated capacity and balanced trials."""
import json
import sys
from pathlib import Path

from balanced import schedule
from report import session
from summary import main, load, table


def follow(root, phase):
    folder = root / phase
    planned = json.loads((folder / (phase + ('-fixed' if phase == 'order' else '-capacity')) / 'jobs.json').read_text())
    if phase == 'order':
        assert planned == schedule(root / 'final/final-fixed', 'order-fixed', [4039, 10000])
    groups = load(folder)
    assert (folder / 'lg.js').read_bytes() == (root / 'final/lg.js').read_bytes()
    assert (folder / 'artifacts.json').read_bytes() == (root / 'final/artifacts.json').read_bytes()
    reference = next(iter(load(root / 'final').values()))[1]['env']
    source = next(folder.glob('*/samples.jsonl'))
    rows = list(map(json.loads, source.read_text().splitlines()))
    assert len(rows) == len(planned)
    for job, row in zip(planned, rows):
        assert all(row[k] == value for k, value in job.items())
        assert row['env'] == reference
        assert not (row.get('invalid') or row.get('error'))
        assert row['visibility'] == 'visible' and min(row['stats']['blue'], row['stats']['gray']) > 100
    # Write only the derived files to the parent, leaving each manifest intact.
    import tempfile
    with tempfile.TemporaryDirectory() as temp:
        out = Path(temp)
        (out / phase).symlink_to(folder.resolve(), target_is_directory=True)
        main(out, [phase])
        for file in ['summary.csv', 'comparison.csv']:
            (root / (phase + '-' + file)).write_bytes((out / file).read_bytes())
    if phase == 'order':
        sums, _ = session(folder, phase)
        table(root / 'order-sessions.csv', sums)
        details = []
        for run in ['final', 'order']:
            batch = load(root / run)
            for n in (4039, 10000):
                prior = {(x['i'], x['j']): x['method'] for (track, size, _), by in batch.items()
                         if (track, size) == ('fixed', n) for x in by.values()}
                for (track, size, method), by in batch.items():
                    if (track, size) != ('fixed', n):
                        continue
                    for i, x in sorted(by.items()):
                        details.append(dict(phase=run, n=n, method=method, trial=i, position=x['j'],
                            predecessor=prior.get((i, x['j']-1), '(start)'), first_ms=round(x['first'], 4),
                            session_ms=round(x['first']+sum(x['pan'])+sum(x['zoom']), 4)))
        table(root / 'order-details.csv', details)
    else:
        assert len(groups) == 4 and len(rows) == 32 and all(len(by) == 7 for by in groups.values())


if __name__ == '__main__':
    for name in sys.argv[2:]:
        assert name in ('scale', 'order')
        follow(Path(sys.argv[1]), name)
