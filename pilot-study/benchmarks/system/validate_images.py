"""Compare frames with the pre-optimization renderer. Pixel metrics complement timing."""
import csv,sys
from pathlib import Path
import numpy as np
from PIL import Image
def compare(p,q):
    a,b=[np.asarray(Image.open(x).convert('RGB'),dtype=np.float32) for x in (p,q)]
    assert a.shape==b.shape==(800,1200,3)
    diff=np.abs(a-b)
    def masks(x):
        blue=x[:,:,2]-x[:,:,0]>68
        return blue,(x[:,:,0]<245)&~blue
    def blocks(x):
        return x.reshape(100,8,150,8).mean((1,3))
    def correlation(x,y):
        return float(np.corrcoef(blocks(x).ravel(),blocks(y).ravel())[0,1])
    (u,v),(x,y)=masks(a),masks(b)
    return dict(rgb_mae=float(np.mean(diff)),node_density_corr=correlation(u,x),
                edge_density_corr=correlation(v,y),node_area_ratio=x.sum()/u.sum(),edge_area_ratio=y.sum()/v.sum())
if __name__=='__main__':
    rows=[]
    for folder in sys.argv[2:]:
        for q in Path(folder).glob('*-LargeGraphs-*.png'):
            p=Path(sys.argv[1])/q.name
            rows.append(dict(run=folder,n=int(q.stem.split('-')[-1]),**compare(p,q)))
    writer=csv.DictWriter(sys.stdout,fieldnames=list(rows[0]));writer.writeheader();writer.writerows(rows)
