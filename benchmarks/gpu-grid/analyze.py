"""Validate the paired runs and summarize the fixed benchmark."""
import json,statistics as stats,random
from pathlib import Path
from math import isfinite
r=json.loads(Path('validation.json').read_text())
assert not r['adapter']['isFallbackAdapter']
by={}
for t in r['trials']:
    assert t['name']=='pkustk13' and t['n']==94893 and t['arcs']==6616827
    assert t['sha256']=='44abfe00bfac3ba1e1dceea7941071148c9535fa943292ccb9ddfbbe89f28add'
    assert t['steps']==1000 and t['visits']==6616827000 and t['ms']>0
    assert all(x['replay']<1e-5 and isfinite(x['relativeL2']) for x in [t,t['initial']])
    key='BH'+str(t['theta']) if t['theta'] else 'grid'+str(t['cutoff'])
    group=by.setdefault(key,{})
    assert t['seed'] not in group
    group[t['seed']]=t
assert set(by)=={'BH1','BH2','grid32','grid256'}
for key,group in by.items():
    assert sorted(group)==list(range(101,109))
    samples=list(group.values())
    times=[x['ms'] for x in samples]
    print(key,'ms (min/median/max)',*(round(x(times),5) for x in [min,stats.median,max]),
          'initial/final median error (%)',*(round(stats.median(t['relativeL2'] for t in items)*100,4)
          for items in [[t['initial'] for t in samples],samples]))
for a,b in [('grid32','BH2'),('grid256','BH1')]:
    ratios=[by[b][i]['ms']/v['ms'] for i,v in by[a].items()]
    rng=random.Random(42)
    boot=sorted(stats.median(rng.choices(ratios,k=len(ratios))) for _ in range(10000))
    print(b,'/',a,'median paired speedup',round(stats.median(ratios),3),
          'seed bootstrap interval',round(boot[249],3),round(boot[9749],3),
          'wins',sum(x>1 for x in ratios))
