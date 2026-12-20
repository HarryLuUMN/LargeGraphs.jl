"""After a timeout, avoid retrying that same workload in the current batch."""
from pathlib import Path
import sys,time,json
folder=Path(sys.argv[1])
while not (folder/'samples.jsonl').exists():time.sleep(1)
while True:
    rows=list(map(json.loads,(folder/'samples.jsonl').read_text().splitlines()))
    jobs=json.loads(Path('queue.json').read_text())
    if jobs[0]['run']!=str(folder) or len(rows)>=len(jobs):break
    failed={(r['n'],r['method']) for r in rows if r.get('error') in ('Error: timeout','renderer exited')}
    changed=False
    for job in jobs[len(rows)+1:]:
        if (job['n'],job['method']) in failed and not job.get('skipped'):
            job['skipped']='not run after timeout or renderer exit'
            changed=True
    if changed:
        Path('queue.update').write_text(json.dumps(jobs))
        Path('queue.update').replace('queue.json')
        (folder/'jobs.json').write_text(json.dumps(jobs))
        print('recorded',failed,flush=True)
    time.sleep(.5)
