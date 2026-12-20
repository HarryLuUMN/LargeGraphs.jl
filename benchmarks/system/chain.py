"""Queue sequential batches. Exits if an earlier run has failing or invalid frames unless --continue is used."""
import json,subprocess,sys,time
from pathlib import Path
def wait(run):
    size=len(json.loads((Path(run)/'jobs.json').read_text()))
    path=Path(run)/'samples.jsonl'
    while not path.exists() or len(path.read_bytes().splitlines())<size:time.sleep(1)
    rows=[json.loads(line) for line in path.read_text().splitlines()]
    errors=[x for x in rows if x.get('invalid') or x.get('error')]
    print(run,len(rows),len(errors),'errors',flush=True)
    if errors and '--continue' not in sys.argv:sys.exit(2)
wait(sys.argv[1])
for spec in sys.argv[2:]:
    if spec=='--continue':continue
    args=spec.split(':')
    subprocess.run([sys.executable,str(Path(__file__).with_name('jobs.py')),*args],check=True)
    wait(args[0])
