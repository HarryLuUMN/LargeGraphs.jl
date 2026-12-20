# Only run after confirming the current renderer process actually exited.
import json,sys
from pathlib import Path
q=json.loads(Path('queue.json').read_text())
p=Path(q[0]['run'])/'samples.jsonl'
rows=list(map(json.loads,p.read_text().splitlines()))
job=q[len(rows)]
assert job['method']==sys.argv[1] and job['n']==int(sys.argv[2])
with p.open('a') as f: print(json.dumps(dict(**job,error='renderer exited',env=rows[-1]['env'],note='observed browser crash, metadata from prior trial')),file=f)
