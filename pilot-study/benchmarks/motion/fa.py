"""Standalone CPU layout with its own force law. Includes graph conversion to native objects."""
import json
import os
import time
import numpy as np
from scipy.sparse import coo_matrix
from fa2 import ForceAtlas2, fa2util

def graph(n):
    seed = 42
    def random():
        nonlocal seed
        seed = (seed * 1664525 + 1013904223) % 2**32
        return seed / 2**32
    xy = np.array([[600+(random()-.5)*700,400+(random()-.5)*700] for _ in range(n)],np.float32)
    links = {}
    while len(links)<2*n:
        a,b=int(random()*n),int(random()*n)
        if a!=b:
            links[min(a,b),max(a,b)] = 1.
    ij = np.array(list(links))
    mat = coo_matrix((np.ones(2*n),(ij[:,0],ij[:,1])),shape=(n,n))
    return (mat+mat.T).tocsr(), xy.astype(float), ij

print(fa2util.__file__)
assert not fa2util.__file__.endswith(".py")
with open("live/atlas.jsonl","w") as out:
    for n in map(int, os.environ["SIZES"].split()):
        g,xy,ij=graph(n)
        model=ForceAtlas2(barnesHutOptimize=True,verbose=False)
        for i in range(1+int(os.environ["ROUNDS"])):
            t=time.perf_counter()
            result=model.forceatlas2(g,pos=xy.copy(),iterations=12)
            elapsed=(time.perf_counter()-t)*1000
            p=np.asarray(result)
            assert p.shape==xy.shape and np.isfinite(p).all()
            row=dict(n=n,m=len(ij),method="ForceAtlas2",i=i,ms=elapsed,force=elapsed/12,
                     edge=np.linalg.norm(p[ij[:,0]]-p[ij[:,1]],axis=1).mean(),
                     displacement=np.linalg.norm(p-xy,axis=1).mean())
            print(json.dumps(row),file=out,flush=True)
        print("ForceAtlas2 complete",n,flush=True)
