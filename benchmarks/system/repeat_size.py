"""Replay one incomplete block, with all the original systems and warmups."""
import json,sys
from pathlib import Path
source,size,dest=sys.argv[1:4]
assert Path(source).name==source and Path(dest).name==dest
original=json.loads((Path(source)/'jobs.json').read_text())
jobs=[dict(j,run=dest) for j in original if j['n']==int(size)]
assert jobs and not Path(dest).exists()
for job in jobs:job.pop('skipped',None)
Path(dest).mkdir()
(Path(dest)/'jobs.json').write_text(json.dumps(jobs))
Path('queue.retry').write_text(json.dumps(jobs))
Path('queue.retry').replace('queue.json')
print(dest,len(jobs))
