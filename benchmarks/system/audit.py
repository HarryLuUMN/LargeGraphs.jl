"""Audit input parity, endpoint coverage and robustness of the rerun."""
import json,math,sys,csv
from collections import Counter
from pathlib import Path
from statistics import median
from summary import load,metrics,table

root=Path(sys.argv[1])
phases=['base','final']
if (root/'repeat/SHA256SUMS').exists():phases.append('repeat')
counts=[];failures=[];engines=set();inputs={};raw={}
for phase in phases:
    folder=root/phase
    raw[phase]=load(folder)
    hashes=json.loads((folder/'artifacts.json').read_text())
    for k,value in hashes.items():
        if '/inputs/' in k or k in ['public/adapters.js','public/index.html','public/host.js','public/live.js','public/force.js']:
            if k in inputs:assert inputs[k]==value,k
            else:inputs[k]=value
    for src in sorted(folder.glob('*/samples.jsonl')):
        records=list(map(json.loads,src.read_text().splitlines()))
        planned=json.loads(src.with_name('jobs.json').read_text())
        assert len(planned)==len(records)
        track=records[0]['track']
        observed=Counter()
        for job,r in zip(planned,records):
            assert all(r[k]==v for k,v in job.items())
            engines.add((r['env']['ua'],r['env']['renderer'],r['env']['cores'],r['env']['dpr']))
            problem=r.get('invalid') or r.get('error')
            if problem:
                failures.append(dict(phase=phase,track=track,n=r['n'],method=r['method'],trial=r['i'],reason=problem))
                observed['skipped' if r.get('skipped') else 'failed']+=1
                continue
            if track in ['fixed','pipeline','direct','capacity']:
                assert r['visibility']=='visible'
                assert r['stats']['blue']>0 and r['stats']['gray']>0
                assert len(r['changed'])=={'fixed':6,'pipeline':1,'direct':1,'capacity':0}[track]
                assert all(x>=100 for x in r['changed'])
            if track=='host':assert r['blue']>100 and r['gray']>100 and r['layers']
            if track=='live':assert len(r['drag'])==12 and len(r['released'])==3 and r['changed']>=100
            observed['measured' if r['i'] else 'warmup']+=1
        counts.append(dict(phase=phase,track=track,planned=len(records),measured=observed['measured'],
                           warmup=observed['warmup'],failed=observed['failed'],skipped=observed['skipped']))
assert len(engines)==1
for key in raw['base']:
    a,b=raw['base'][key],raw['final'][key]
    assert a.keys()==b.keys()
    for i in a:assert a[i]['j']==b[i]['j']
if 'repeat' in raw:
    for key,rows in raw['repeat'].items():
        assert rows.keys()==raw['final'][key].keys()
        assert all(r['j']==raw['final'][key][i]['j'] for i,r in rows.items())
    assert {k for k in raw['final'] if k[:2]==('fixed',25000)}==raw['repeat'].keys()
    assert (root/'repeat/lg.js').read_bytes()==(root/'final/lg.js').read_bytes()
    raw['final'].update(raw['repeat'])
table(root/'coverage.csv',counts)
table(root/'failures.csv',failures)

# Test the demanding hypothesis against the fastest rival in EVERY paired round.
scores=[]
for record in csv.DictReader((root/'scorecard.csv').open()):
    t,n,k=record['track'],int(record['n']),record['metric']
    if t=='capacity':continue
    times={}
    for (track,num,system),r in raw['final'].items():
        if (track,num)!=(t,n) or not metrics(r):continue
        times[system]=[x['first']+sum(x['pan'])+sum(x['zoom']) for i,x in sorted(r.items())] if k=='session' else metrics(r)[k]
    lg=times.pop('LargeGraphs')
    ratios=[min(x[j] for x in times.values())/v for j,v in enumerate(lg)]
    hits=sum(r>1.25 for r in ratios)
    assert hits==int(record['wins_over_25pct'])
    trials=len(lg)
    p=sum(math.comb(trials,h) for h in range(hits,trials+1))/2**trials
    scores.append(dict(track=t,n=n,metric=k,rivals=len(times),trials=trials,round_wins=sum(r>1 for r in ratios),
                       wins_over_25pct=hits,median_round_ratio=round(median(ratios),4),sign_p=p,within_metric_holm=0))
for t,k in set((x['track'],x['metric']) for x in scores):
    matched=sorted((x for x in scores if x['track']==t and x['metric']==k),key=lambda x:x['sign_p'])
    bound=0.
    for i,row in enumerate(matched):
        bound=max(bound,(len(matched)-i)*row['sign_p'])
        row['within_metric_holm']=min(1.,bound)
table(root/'robustness.csv',scores)
print('Identical browser and GPU across batches.',len(inputs),'matching input and runtime digests.')
print('Kept',sum(x['measured'] for x in counts),'measurements across sealed phases.')
