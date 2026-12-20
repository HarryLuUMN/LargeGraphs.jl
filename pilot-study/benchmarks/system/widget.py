import io,sys,json,time,traceback,resource,re,shutil,pathlib
import numpy as np, pandas as pd, networkx as nx
import holoviews as hv, datashader as ds
import datashader.transfer_functions as tf
from bokeh.embed import file_html
from bokeh.resources import INLINE
from pyvis.network import Network
from ipysigma import Sigma
from cosmograph import Cosmograph
from ipywidgets.embed import embed_minimal_html,dependency_state
import ipysigma,anywidget
from pathlib import Path
hv.extension("bokeh")
for mod in [ipysigma,anywidget]:
    shutil.copyfile(Path(mod.__file__).parent/'nbextension/index.js','public/'+mod.__name__+'.js')
Path('public/require.js').write_bytes(Path('node_modules/requirejs/require.js').read_bytes()+
                                      Path(__file__).with_name('local-widgets.js').read_bytes())
shutil.copyfile('node_modules/@jupyter-widgets/html-manager/dist/embed-amd.js','public/embed-amd.js')
blue='#2563eb'
gray='#94a3b8'
def widget_html(w):
    buf=io.StringIO()
    embed_minimal_html(buf,views=[w],state=dependency_state([w],drop_defaults=False),requirejs=True)
    doc=buf.getvalue()
    w.close()
    doc=re.sub(r'<script[^>]*src="[^"]*require.min.js"[^>]*></script>', '<script src="/require.js"></script>',doc)
    doc=re.sub(r'<script[^>]*src="[^"]*embed-amd.js"[^>]*></script>', '<script src="/embed-amd.js"></script>',doc)
    return doc
def run(req):
    method,n=req['method'],req['n']
    start=time.perf_counter()
    xy=np.fromfile('public/inputs/%s.xy'%n,'<f4').reshape(-1,2)
    ij=np.fromfile('public/inputs/%s.ij'%n,'<u4').reshape(-1,2)
    assert len(xy)==n
    xy=(xy-(xy.min(axis=0)+xy.max(axis=0))/2)*min([1128,728]/np.ptp(xy,axis=0))
    parsed=time.perf_counter()
    if method=='PyVis':
        # The edge list is already unique. Avoid the undirected quadratic duplicate scan.
        net=Network(height='800px',width='1200px',directed=True,cdn_resources='in_line')
        for i,(x,y) in enumerate(xy):
            net.add_node(i,x=float(x),y=-float(y),label=' ',size=2.4,color=blue,borderWidth=0)
        for a,b in ij:net.add_edge(int(a),int(b),arrows='')
        net.set_options(json.dumps(dict(physics=dict(enabled=False),layout=dict(improvedLayout=False),
              edges=dict(smooth=False,color=dict(color=gray,inherit=False,opacity=.7),width=1))))
        doc=net.generate_html()
        doc=re.sub(r'<link\s+href="https://cdn.jsdelivr.net/npm/bootstrap[^>]*>|<script\s+src="https://cdn.jsdelivr.net/npm/bootstrap[^>]*></script>','',doc)
    elif method=='ipysigma':
        g=nx.Graph();g.add_nodes_from(range(n));g.add_edges_from(ij.tolist())
        w=Sigma(g,height=800,start_layout=False,hide_search=True,hide_info_panel=True,
            layout={i:dict(x=float(x),y=float(y)) for i,(x,y) in enumerate(xy)},
            default_node_color=blue,default_node_size=2.4,default_edge_color=gray,
            default_edge_size=1,label_rendered_size_threshold=9999)
        doc=widget_html(w)
    elif method=='Cosmograph':
        p=pd.DataFrame(dict(id=np.arange(n).astype(str),x=xy[:,0],y=xy[:,1]))
        e=pd.DataFrame(dict(source=ij[:,0].astype(str),target=ij[:,1].astype(str)))
        w=Cosmograph(points=p,links=e,point_id_by='id',point_x_by='x',point_y_by='y',
            link_source_by='source',link_target_by='target',disable_simulation=True,
            link_arrows=False,point_color=blue,link_color=gray,point_size=4.8,link_width=1,
            fit_view_on_init=True,fit_view_delay=0,fit_view_duration=0,pixel_ratio=1,show_labels=False)
        doc=widget_html(w)
    elif method=='HoloViews':
        # Fixed raster aggregation for a standalone HTML export.
        a,b=xy[ij[:,0]],xy[ij[:,1]]
        edges=pd.DataFrame(dict(x0=a[:,0],y0=a[:,1],x1=b[:,0],y1=b[:,1]))
        canvas=ds.Canvas(plot_width=1200,plot_height=800,x_range=(-600,600),y_range=(-400,400))
        pixels=canvas.line(edges,x=['x0','x1'],y=['y0','y1'],axis=1,line_width=1)
        rgba=tf.shade(pixels,cmap=[gray,gray]).data.view('uint8').reshape(800,1200,4)
        raster=hv.RGB(rgba[::-1],bounds=(-600,-400,600,400))
        dots=hv.Points(xy).opts(color=blue,size=4.8,line_width=0)
        fig=(raster*dots).opts(width=1200,height=800,xaxis=None,yaxis=None,toolbar=None,
                             xlim=(-600,600),ylim=(-400,400),padding=0)
        doc=file_html(hv.render(fig,backend='bokeh'),INLINE,'Graph')
    else:raise ValueError(method)
    size=Path('view.html').write_bytes(doc.encode())
    return dict(host=(time.perf_counter()-start)*1000,parse=(parsed-start)*1000,m=len(ij),bytes=size,
                rss=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
for line in sys.stdin:
    try:print(json.dumps(run(json.loads(line))),flush=True)
    except Exception as e:
        traceback.print_exc();print(json.dumps(dict(error=str(e)[:180])),flush=True)
