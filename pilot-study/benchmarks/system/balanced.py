"""Schedule all viewers in a balanced Latin square for an order sensitivity check."""
import json
import random
import sys
from collections import Counter
from pathlib import Path


def schedule(source, name, sizes, seed=156):
    plan = json.loads((Path(source) / 'jobs.json').read_text())
    rng = random.Random(seed)
    jobs = []
    for n in sizes:
        warm = [row for row in plan if row['i'] == 0 and row['n'] == n]
        methods = [row['method'] for row in warm]
        k = len(methods)
        if not k or k % 2 or len(set(methods)) != k:
            raise ValueError("An even number of distinct methods is required")
        assert len({row['track'] for row in warm}) == 1
        rng.shuffle(methods)
        offsets = [0] + [(j + 1) // 2 if j % 2 else k - j // 2 for j in range(1, k)]
        square = [[methods[(r + offset) % k] for offset in offsets] for r in range(k)]
        rng.shuffle(square)
        assert all(len(set(column)) == k for column in zip(*square))
        pairs = Counter((a, b) for row in square for a, b in zip(row, row[1:]))
        assert len(pairs) == k * (k - 1) and max(pairs.values()) == 1
        for i, row in enumerate([methods] + square):
            for j, method in enumerate(row):
                jobs.append(dict(run=name, track=warm[0]['track'], n=n, i=i, j=j, method=method))
    return jobs


if __name__ == '__main__':
    source, name, *sizes = sys.argv[1:]
    assert Path(name).name == name and sizes and len(set(sizes)) == len(sizes)
    jobs = schedule(source, name, list(map(int, sizes)))
    Path(name).mkdir()
    encoded = json.dumps(jobs)
    (Path(name) / 'jobs.json').write_text(encoded)
    Path('queue.balanced').write_text(encoded)
    Path('queue.balanced').replace('queue.json')
    print(name, len(jobs))
