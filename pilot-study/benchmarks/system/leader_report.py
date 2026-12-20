"""Tabulate the pinned sensitivity analysis separately from the main ten-viewer study."""
import math
import sys
from pathlib import Path
from statistics import median
from collections import defaultdict

from summary import load, metrics, table
from shortlist import systems


def summarize(root):
    groups = load(root/'leaders')
    by_graph = defaultdict(dict)
    for (track, n, method), data in groups.items():
        assert sorted(data) == list(range(1, 13))
        latencies = metrics(data)
        assert latencies
        for metric in (['first'] if track == 'capacity' else ['first', 'pan', 'zoom', 'session']):
            times = ([r['first'] + sum(r['pan']) + sum(r['zoom']) for _, r in sorted(data.items())]
                     if metric == 'session' else latencies[metric])
            assert len(times) == 12
            by_graph[metric, n][method] = times
    rows = []
    for (key, n), times in sorted(by_graph.items()):
        assert set(times) == set(systems)
        medians = {s: round(median(times[s]), 3) for s in systems}
        best = min(systems[1:], key=medians.get)
        ratios = [min(row[1:]) / row[0] for row in zip(*(times[s] for s in systems))]
        wins = sum(r > 1.25 for r in ratios)
        p = sum(math.comb(12, k) for k in range(wins, 13)) / 4096
        rows.append(dict(metric=key, n=n, **medians, best=best,
                         ratio=round(medians[best]/medians['LargeGraphs'], 4),
                         wins=sum(r > 1 for r in ratios), wins25=wins, p25=p, holm=1.))
    for metric in {row['metric'] for row in rows}:
        family = sorted((r for r in rows if r['metric'] == metric), key=lambda r: r['p25'])
        value = 0.
        for j, row in enumerate(family):
            value = max(value, row['p25'] * (len(family) - j))
            row['holm'] = min(value, 1.)
    assert len(rows) == 25
    table(root/'leaders-scorecard.csv', rows)
    names = {2708: 'Cora', 4039: 'Facebook', 1000000: '1M short edges'}
    lines = ['# Pinned follow-up', '',
             'Twelve measured rounds per graph. Times are median milliseconds and include a full pixel readback. Each of the four viewers appeared in every position three times. Each pair of distinct viewers occurred three times as consecutive entries within rounds.', '',
             'The three external viewers were selected because each led at least one external fixed-graph endpoint in the [full rerun](tables.md). This is a separate comparison of those leaders. No original result is replaced.', '',
             'Ratios divide the fastest external median by the LargeGraphs median. A win requires beating every rival in the same round. The 1.25× column counts rounds exceeding that margin against every rival.', '']
    for key, title in [('first', 'First readable frame'), ('session', 'First frame and six camera moves'),
                       ('pan', 'Pan'), ('zoom', 'Zoom')]:
        lines += ['## ' + title, '', '| Graph | LargeGraphs | D3 | Cosmos | GraphWaGu | Ratio | Wins | >1.25× |',
                  '|---|---:|---:|---:|---:|---:|---:|---:|']
        for row in rows:
            if row['metric'] != key:
                continue
            graph = names.get(row['n'], format(row['n'], ','))
            cols = [graph] + [f'{row[s]:.2f}' for s in systems]
            cols += [f"{row['ratio']:.2f}×", f"{row['wins']}/12", f"{row['wins25']}/12"]
            lines.append('| ' + ' | '.join(cols) + ' |')
        lines.append('')
    lines += ['The million-vertex workload measures startup only. It uses a separate synthetic graph with repeated communities. Session sums are exploratory. See the [scorecard](leaders-scorecard.csv) for one-sided sign tails and Holm adjustments within each metric. Repeated trials on the same device can be dependent.', '',
              '[Raw snapshots](leaders) · [Protocol](../../system/README.md) · [All medians and tails](leaders-summary.csv)']
    (root/'leaders.md').write_text('\n'.join(lines)+'\n')


if __name__ == '__main__':
    summarize(Path(sys.argv[1]))
