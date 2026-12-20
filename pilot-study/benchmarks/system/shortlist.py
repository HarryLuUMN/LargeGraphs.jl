"""Re-test the leaders in the main run with position and carryover balance."""
import json
import random
import sys
from collections import Counter
from pathlib import Path

from freeze import sha

systems = ['LargeGraphs', 'D3', 'Cosmos', 'GraphWaGu']


def design(run, track):
    sizes = {'fixed': [1000, 2708, 4039, 10000, 25000, 100000], 'capacity': [1000000]}
    rng = random.Random(200156)
    jobs = []
    for n in sizes[track]:
        methods = systems.copy()
        rng.shuffle(methods)
        orders = [methods.copy()]
        for _ in range(3):
            rng.shuffle(methods)
            square = [[methods[(i + j) % 4] for j in (0, 1, 3, 2)] for i in range(4)]
            rng.shuffle(square)
            orders.extend(square)
        assert all(set(Counter(col).values()) == {3} for col in zip(*orders[1:]))
        pairs = Counter(pair for row in orders[1:] for pair in zip(row, row[1:]))
        assert len(pairs) == 12 and set(pairs.values()) == {3}
        for i, order in enumerate(orders):
            for j, method in enumerate(order):
                jobs.append(dict(run=run, track=track, n=n, i=i, j=j, method=method))
    return jobs


def queue(name, track):
    run = Path(name)
    assert run.name == name
    jobs = design(name, track)
    run.mkdir()
    for dest in (run/'jobs.json', Path('queue.leaders')):
        dest.write_text(json.dumps(jobs))
    Path('queue.leaders').replace('queue.json')
    print(name, len(jobs))


def verify(folder, reference):
    assert (folder/'lg.js').read_bytes() == (reference/'lg.js').read_bytes()
    hashes = {'lg.js': sha(folder/'lg.js')}
    artifacts = json.loads((folder/'artifacts.json').read_text())
    ref = json.loads((reference/'artifacts.json').read_text())
    for name in ['public/adapters.js', 'public/lg.js', 'public/force.js', 'public/trial.js', 'public/trial.html']:
        assert artifacts[name] == ref[name]
    hashes['trial.js'] = artifacts['public/trial.js']
    for track in ['fixed', 'capacity']:
        name = 'leaders-' + track
        jobs = design(name, track)
        assert jobs == json.loads((folder/name/'jobs.json').read_text())
        rows = list(map(json.loads, (folder/name/'samples.jsonl').open()))
        assert len(rows) == len(jobs)
        original = list(map(json.loads, (reference/('final-' + track)/'samples.jsonl').open()))
        for job, r in zip(jobs, rows):
            assert all(r[key] == value for key, value in job.items())
            assert r['hashes'] == hashes and r['env'] == original[0]['env']
            assert not (r.get('invalid') or r.get('error'))
            assert r['visibility'] == 'visible' and r['stats']['blue'] > 100 and r['stats']['gray'] > 100
            assert len(r['changed']) == (6 if track == 'fixed' else 0)
            assert all(v >= 100 for v in r['changed'])
        for n in {r['n'] for r in jobs}:
            for ext in ('xy', 'ij'):
                assert ref[f'public/inputs/{n}.{ext}'] == sha(Path(f'public/inputs/{n}.{ext}'))
    print('All 364 jobs match the design, expected scripts, graph fixtures and renderer.')


if __name__ == '__main__':
    command, arg = sys.argv[1:]
    if command == 'queue':
        queue('leaders-' + arg, arg)
    elif command == 'verify':
        verify(Path('results/leaders'), Path(arg))
    else:
        raise ValueError(command)
