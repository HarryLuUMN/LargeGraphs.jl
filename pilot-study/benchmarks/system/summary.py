"""Read only verified trials. Never rank missing, timed out, or partial series."""
import math,statistics as st,sys,csv,json,random,collections
from pathlib import Path
from freeze import sha
LG='LargeGraphs'
def load(folder):
    for line in (folder/'SHA256SUMS').read_text().splitlines():
        checksum,f=line.split('  ',1)
        if sha(folder/f)!=checksum:raise ValueError(f)
    groups=collections.defaultdict(dict)
    for file in sorted(folder.glob('*/samples.jsonl')):
        for row in map(json.loads,file.open()):
            if row['i']:
                key=row['track'],row['n'],row['method']
                assert row['i'] not in groups[key]
                groups[key][row['i']]=row
    return groups
def quant(a,p):return sorted(a)[math.ceil(p*len(a))-1]
def metrics(rows):
    if any(r.get('error') or r.get('invalid') for r in rows.values()):return {}
    data=collections.defaultdict(list)
    for i,x in sorted(rows.items()):
        for k in ['first','total','host','submit','layout','pan','zoom','drag','released','intervals','bytes']:
            v=x.get(k)
            if v:
                data[k].append(st.median(v) if isinstance(v,list) else v)
                if isinstance(v,list):data[k+'_raw'].extend(v)
                if k=='intervals':data['fps'].append(1000/st.mean(v[1:]))
    return data
def table(path,rows):
    if not rows:return
    with path.open('w') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
def main(out,phases):
    out.mkdir(exist_ok=True)
    raw=[];comparisons=[];scores={};rng=random.Random(156)
    for phase in phases:
        groups=load(out/phase)
        stats={k:metrics(v) for k,v in groups.items()}
        for (track,n,method),d in sorted(stats.items()):
            if not d:print('incomplete',phase,track,n,method)
            for k,v in d.items():
                if k.endswith('_raw'):continue
                scores[phase,track,n,method,k]=st.median(v)
                raw.append(dict(phase=phase,track=track,n=n,method=method,metric=k,rounds=len(v),
                     median=st.median(v),q1=quant(v,.25),q3=quant(v,.75),p95=quant(d.get(k+'_raw',v),.95)))
        for t,n in sorted(set((k[0],k[1]) for k in stats)):
            for metric in {'fixed':['first','pan','zoom'],'live':['total','drag'],'host':['total'],
                           'capacity':['first'],'pipeline':['total'],'direct':['total']}[t]:
                vals={m:v[metric] for (tr,num,m),v in stats.items() if t==tr and n==num and metric in v}
                if LG not in vals:continue
                x=vals.pop(LG);a=st.median(x)
                if not vals:continue
                fastest=min(vals,key=lambda m:st.median(vals[m]));y=vals[fastest];b=st.median(y)
                assert len(y)==len(x)
                intervals=[]
                for _ in range(3000):
                    ids=rng.choices(range(len(x)),k=len(x))
                    intervals.append(st.median(y[j] for j in ids)/st.median(x[j] for j in ids))
                wins=sum(all(o[i]>1.25*v for o in vals.values()) for i,v in enumerate(x))
                p=sum(math.comb(len(x),w) for w in range(wins,len(x)+1))/2**len(x)
                count=sum(1 for tr,num,m in groups if t==tr and n==num)-1
                comparisons.append(dict(phase=phase,track=t,n=n,metric=metric,lg=a,best=fastest,best_ms=b,
                      ratio=b/a,lo=quant(intervals,.025),hi=quant(intervals,.975),
                      rivals=len(vals),expected=count,rounds=len(x),wins25=wins,p25=p))
    table(out/'summary.csv',raw)
    table(out/'comparison.csv',comparisons)
    for v in comparisons:
        print('{phase} {track} {n} {metric} {lg:.2f} vs {best} {best_ms:.2f} ({ratio:.2f}x) {wins25}/{rounds}'.format(**v))
if __name__=='__main__':main(Path(sys.argv[1]),sys.argv[2:])
