"""Same geometry, different raster semantics. Keep CPU images separate from browser timings."""
from pathlib import Path
from time import perf_counter
import gc, json, sys
import numpy as np
import pandas as pd
import datashader as ds
from datashader import transfer_functions as tf
from matplotlib.backends.backend_agg import FigureCanvasAgg
from matplotlib.figure import Figure
from matplotlib.collections import LineCollection
from PIL import Image

out, rounds = Path(sys.argv[1]), int(sys.argv[2])
W, H = 1200, 800

def bounds(xy):
    lo, hi = xy.min(axis=0), xy.max(axis=0)
    x,y = (lo+hi)/2
    k = max((hi[0]-lo[0])/(W-72), (hi[1]-lo[1])/(H-72))
    return (float(x-W*k/2),float(x+W*k/2)), (float(y-H*k/2),float(y+H*k/2))

def datashader(xy, ij):
    xlim, ylim = bounds(xy)
    cv = ds.Canvas(plot_width=W, plot_height=H, x_range=xlim, y_range=ylim)
    lines = pd.DataFrame(xy[ij].reshape(-1,4), columns=['x0','y0','x1','y1'])
    vertices = pd.DataFrame(xy, columns=['x','y'])
    # Coverage of one-pixel lines plus circular binary point spreading.
    edges = cv.line(lines, x=['x0','x1'], y=['y0','y1'], axis=1, agg=ds.count(), line_width=1)
    nodes = tf.spread(cv.points(vertices, 'x','y'), px=2, shape='circle')
    a = 1 - np.power(np.float32(.3), edges.values.astype(np.float32))
    rgba = np.empty((H,W,4),np.uint8)
    for i,v in enumerate((148,163,184)):
        rgba[:,:,i] = np.rint(255+(v-255)*a)
    rgba[:,:,3] = 255
    rgba[nodes.values>0] = (37,99,235,255)
    return rgba[::-1].copy()

def agg(xy, ij):
    xlim,ylim = bounds(xy)
    f = Figure(figsize=(12,8), dpi=100)
    canvas = FigureCanvasAgg(f)
    ax = f.add_axes([0,0,1,1], xlim=xlim, ylim=ylim)
    ax.set_axis_off()
    ax.add_collection(LineCollection(xy[ij], colors='#94a3b8', alpha=.7, linewidths=.72),autolim=False)
    ax.scatter(xy[:,0],xy[:,1],s=(4.8*.72)**2,color='#2563eb',edgecolors='none',zorder=3)
    canvas.draw()
    return np.asarray(canvas.buffer_rgba()).copy()

for spec in sys.argv[3:]:
    xy = np.fromfile(out/(spec+'.xy'),'<f4').reshape(-1,2)
    ij = np.fromfile(out/(spec+'.ij'),'<u4').reshape(-1,2)
    methods = [datashader,agg]
    for i in range(rounds+1):
        for method in methods:
            gc.collect()
            start=perf_counter()
            im=method(xy,ij)
            ms=(perf_counter()-start)*1000
            blue=int(np.count_nonzero(im[:,:,2].astype(int)-im[:,:,0]>70))
            assert im.shape==(H,W,4) and blue>100
            if not i:
                Image.fromarray(im).save(out/f"{spec}-{method.__name__}.png")
            row=dict(n=len(xy),m=len(ij),method=method.__name__,i=i,ms=ms,blue=blue)
            with (out/'cpu.jsonl').open('a') as f:
                print(json.dumps(row),file=f)
        methods.reverse()
    print('Python complete',spec,flush=True)
