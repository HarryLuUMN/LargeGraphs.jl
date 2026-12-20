"""Append-only snapshot of raw trials, validation flags, rendering code, and input digests."""
import hashlib,json,sys,shutil,os,platform
from pathlib import Path
from collections import Counter
def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
def seal(name,groups):
    root=Path('results')/name
    if root.exists():raise FileExistsError(root)
    files={}
    for run in groups:
        folder=Path(run)
        jobs=json.loads((folder/'jobs.json').read_text())
        rows=[json.loads(l) for l in (folder/'samples.jsonl').read_text().splitlines()]
        assert len(jobs)==len(rows),(run,len(rows),len(jobs))
        assert len({(j['n'],j['i'],j['method']) for j in jobs})==len(rows)
        for j,r in zip(jobs,rows):
            assert all(r[k]==v for k,v in j.items())
            assert 'Apple M4 Pro' in r['env']['renderer'] or not os.getenv('CHECK_M4')
            if r.get('invalid') or r.get('error'):continue
            assert r['m']*8==Path('public/inputs/%s.ij'%r['n']).stat().st_size
            assert (r.get('first') or r.get('total'))>0
        print(run,Counter(str(r.get('invalid') or r.get('error') or 'OK')[:60] for r in rows))
        for f in folder.glob('*.json*'):files[run+'/'+f.name]=f
    for item in ['public/lg.js','public/force.js','package-lock.json']:
        files[Path(item).name]=Path(item)
    root.mkdir(parents=True)
    for filename,src in files.items():
        dest=root/filename
        dest.parent.mkdir(exist_ok=True)
        shutil.copyfile(src,dest)
    sources=[p for p in Path('public').rglob('*') if p.is_file()]
    (root/'artifacts.json').write_text(json.dumps({str(p):sha(p) for p in sorted(sources)},indent=2))
    (root/'images.json').write_text(json.dumps({str(p):sha(p) for run in groups for p in sorted(Path(run).glob('*.png'))},indent=2))
    paths=sorted(p for p in root.rglob('*') if p.is_file())
    manifest=root/'SHA256SUMS'
    manifest.write_text(''.join(f'{sha(p)}  {p.relative_to(root)}\n' for p in paths))
    for p in paths+[manifest]:p.chmod(0o444)
    print(sha(manifest),name)
if __name__=='__main__':seal(sys.argv[1],sys.argv[2:])
