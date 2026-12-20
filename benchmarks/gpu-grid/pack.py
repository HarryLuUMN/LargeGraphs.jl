"""Build local CSR input files. No external packages required."""
from pathlib import Path
import sys,json,base64,hashlib,array,zipfile,tarfile
assert sys.byteorder=='little'
def matrix(lines):
    header=next(lines)
    assert b'MatrixMarket' in header
    it=(s.split() for s in lines if s.strip() and not s.startswith(b'%'))
    n,m,k=map(int,next(it))
    assert n==m
    return n,((int(a)-1,int(b)-1) for a,b,*_ in it)
def pack(path):
    name=path.name.split('.')[0]
    if path.suffix=='.json':
        g=json.loads(path.read_bytes())
        n=len(g['nodes'])
        pairs=((int(e['source']),int(e['target'])) for e in g['edges'])
    elif path.suffix=='.zip':
        z=zipfile.ZipFile(path)
        n,pairs=matrix(z.open(next(s for s in z.namelist() if s.endswith('.mtx'))))
    elif path.suffix=='.gz':
        tar=tarfile.open(path)
        n,pairs=matrix(tar.extractfile(next(s for s in tar if s.name.endswith('.mtx'))))
    else:
        n,pairs=matrix(path.open('rb'))
    rows=[array.array('I') for _ in range(n)]
    loops=0
    for a,b in pairs:
        assert 0<=a<n and 0<=b<n
        if a==b:
            loops+=1
            rows[a].append(b)
        else:
            rows[a].append(b)
            rows[b].append(a)
    offsets=array.array('I',[0])
    adj=array.array('I')
    for row in rows:
        adj.extend(sorted(set(row)))
        offsets.append(len(adj))
    data=(offsets+adj).tobytes()
    record=dict(name=name,n=n,arcs=len(adj),loops=loops,sha256=hashlib.sha256(data).hexdigest())
    print(record)
    record['data']=base64.b64encode(data).decode()
    return record
Path('inputs.js').write_text('const inputs='+json.dumps([pack(Path(p)) for p in sys.argv[1:]])+';')
