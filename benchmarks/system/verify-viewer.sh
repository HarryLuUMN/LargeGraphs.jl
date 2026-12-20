#!/bin/sh
set -eu
export B="$(cd "$(dirname "$0")" && pwd)"
test ! -e verify-view
cp public/trial.js regular-trial.js
trap 'cp regular-trial.js public/trial.js' EXIT
python3 - <<'PY'
import os
from pathlib import Path
import json
p=Path("public/trial.js")
p.write_text(p.read_text().replace('  if(skipped)',"  if(track==='verify')return verifyViewer(n);\n  if(skipped)")+(Path(os.environ['B'])/'verification.js').read_text())
jobs=[dict(n=n,method='LargeGraphs',i=0,j=0,run='verify-view',track='verify') for n in (1000,2708,4039,10000,25000,100000)]
Path('verify-view').mkdir()
Path('verify-view/jobs.json').write_text(json.dumps(jobs))
Path('check-queue').write_text(json.dumps(jobs))
Path('check-queue').replace('queue.json')
PY
python3 "$B/chain.py" verify-view
