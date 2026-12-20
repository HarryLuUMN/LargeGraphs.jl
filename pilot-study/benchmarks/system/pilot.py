import sys,json,os,statistics,csv
from pathlib import Path

import report
from statistics import median as med
from summary import load
root=Path(sys.argv[1])
rows=[]
for phase in ('base','final'):
 inputs=load(root/'base')
 if phase=='final':
  for x in map(json.loads,open(root/'pilot/Select.jsonl')):
   if x['i']:inputs['fixed',x['n'],'LargeGraphs'][x['i']]=x
 values={}
 for (t,n,m),ds in inputs.items():
  if t!='fixed' or any(x.get('error') or x.get('invalid') for x in ds.values()):continue
  for k in ['first','pan','zoom','session']:
   v=med(x['first']+sum(x['pan'])+sum(x['zoom']) if k=='session' else med(x[k]) if isinstance(x[k],list) else x[k] for x in ds.values())
   values.setdefault((t,n,k),{})[m]=v
 result={}
 for k,s in values.items():
  lg=s.pop('LargeGraphs')
  result[k]={'lg':lg,'best_ms':min(s.values())}
 rows.append(result)
report.draw(root/'pilot',dict(base=rows[0],final=rows[1]),pilot=True)
