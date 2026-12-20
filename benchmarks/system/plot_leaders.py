"""Linear comparisons of like-for-like graphs in the pinned follow-up."""
import csv
import sys
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.ticker import MaxNLocator
from matplotlib.lines import Line2D

root = Path(sys.argv[1])
with (root/'leaders-scorecard.csv').open() as f:
    data = {(r['metric'],int(r['n'])): r for r in csv.DictReader(f)}
palette = {'LargeGraphs':'#007c6c', 'GraphWaGu':'#7549ae', 'D3':'#c75a21', 'Cosmos':'#395d90'}
symbols = ['o','D','s','^']
plt.rcParams.update({'font.family':'DejaVu Sans','xtick.color':'#43566c','ytick.color':'#43566c',
                     'axes.labelcolor':'#43566c','text.color':'#112941','svg.fonttype':'none'})
fig, axes = plt.subplots(1,3, figsize=(15,5.5), gridspec_kw={'width_ratios':[1,1,.85]})
fig.subplots_adjust(left=.052,right=.969,bottom=.22,top=.68,wspace=.30)
fig.text(.045,.915,'LargeGraphs.jl   /   Twelve-round comparison',size=20,weight='bold')
fig.text(.046,.852,'Apple M4 Pro   ·   Chromium + Metal   ·   full 1200 × 800 readback   ·   median milliseconds   ·   lower is faster',size=11,color='#43566c')
handles = [Line2D([0],[0],color=c,marker=s,label=k,lw=2.4,markersize=6) for (k,c),s in zip(palette.items(), symbols)]
fig.legend(handles=handles,ncol=4,frameon=False,bbox_to_anchor=(.038,.819),loc='upper left',columnspacing=3)
for ax in axes:
    ax.spines[:].set_visible(False)
    ax.tick_params(length=0,pad=5)
    ax.set_axisbelow(True)
    ax.grid(axis='y',linewidth=.8,color='#dce3ea')
    ax.yaxis.set_major_locator(MaxNLocator(5))
for ax, key, label in zip(axes, ['first','session'], ['First frame','First frame + six moves']):
    ax.set_title(label+'  (ms)',loc='left',fontsize=13,weight='bold',pad=10)
    xs = [1,10,25,100]
    for (name,color), symbol in zip(palette.items(), symbols):
        ys = [float(data[key, n*1000][name]) for n in xs]
        ax.plot(xs,ys,marker=symbol,color=color,lw=2.5,ms=6,mec='white',mew=.7,zorder=5 if name=='LargeGraphs' else 2)
    ax.set_xticks(xs,['1K','10K','25K','100K'])
    ax.set_ylim(bottom=0)
    ax.set_xlim(-2,104)
    ax.set_xlabel('Vertices',labelpad=8)
ax = axes[-1]
ax.set_title('1M vertices  /  first frame  (ms)',loc='left',fontsize=13,weight='bold',pad=10)
values = [float(data['first',1000000][k]) for k in palette]
bars = ax.bar(range(4), values, color=list(palette.values()),width=.64)
ax.set_xticks(range(4),['LargeGraphs','GraphWaGu','D3','Cosmos'],fontsize=8.5)
ax.set_ylim(0,max(values)*1.18)
ax.bar_label(bars,fmt='%.2f',padding=5,size=9)
fig.text(.046,.078,'Left and center use preferential-attachment graphs. Each session adds three pans and three zooms. The 1M graph uses three million explicit community edges.',fontsize=9.4,color='#43566c')
fig.text(.046,.035,'Four renderers with balanced order. The complete ten-renderer rerun, Cora and Facebook are reported separately. All axes are linear.',fontsize=9.4,color='#43566c')
for suffix in ('png','svg'):
    fig.savefig(root/('leaders.'+suffix),dpi=165,facecolor='white')
