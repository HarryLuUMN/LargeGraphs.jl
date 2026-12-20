"""Generate the rerun scorecard, linear charts and the paired session analysis."""
from pathlib import Path
from statistics import median
import json, csv, math, random, sys
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.ticker import MaxNLocator, FuncFormatter
from matplotlib.lines import Line2D
from summary import load, table, quant, LG

def session(folder, phase):
    rng=random.Random(211)
    groups=load(folder)
    values={}
    rows=[]
    for (track,n,method),data in sorted(groups.items()):
        if track!='fixed' or any(x.get('invalid') or x.get('error') for x in data.values()):continue
        vals=[x['first']+sum(x['pan'])+sum(x['zoom']) for i,x in sorted(data.items())]
        assert all(len(x['pan'])==len(x['zoom'])==3 for x in data.values())
        values.setdefault(n,{})[method]=vals
        rows.append(dict(phase=phase,n=n,method=method,rounds=len(vals),median=median(vals),
                         q1=quant(vals,.25),q3=quant(vals,.75),p95=quant(vals,.95)))
    results={}
    for n,by in values.items():
        if LG not in by or len(by)<=1:continue
        a=by.pop(LG)
        best=min(by,key=lambda k:median(by[k]))
        b=by[best]
        assert len(a)==len(b)
        draws=[]
        for i in range(3000):
            ix=rng.choices(range(len(a)),k=len(a))
            draws.append(median(b[j] for j in ix)/median(a[j] for j in ix))
        wins=sum(all(v[j]>1.25*x for v in by.values()) for j,x in enumerate(a))
        results[('fixed',n,'session')]=dict(lg=median(a),best=best,best_ms=median(b),
            ratio=median(b)/median(a),lo=quant(draws,.025),hi=quant(draws,.975),
            rivals=len(by),expected=9,rounds=len(a),wins25=wins)
    return rows,results

def data(root):
    ss=[];d={}
    for phase in ['base','final','repeat']:
        if not (root/phase/'SHA256SUMS').exists():continue
        records,comp=session(root/phase,phase)
        d[phase]=comp;ss.extend(records)
    table(root/'sessions.csv',ss)
    for r in csv.DictReader((root/'comparison.csv').open()):
        key=r['track'],int(r['n']),r['metric']
        d[r['phase']][key]={k:(v if k=='best' else float(v)) for k,v in r.items() if k not in ['phase','track','n','metric']}
    # Replace a whole incomplete size including every comparator, never one trial.
    for key,v in d.get('repeat',{}).items():
        if key in d['final']:raise ValueError(f'Valid original already exists for {key}')
        d['final'][key]=v
    cards=[]
    for (track,n,metric),r in sorted(d['final'].items()):
        b=d['base'].get((track,n,metric))
        def fmt(v):return '' if v is None else round(v,4)
        cards.append(dict(track=track,n=n,metric=metric,
            source='repeat' if (track,n,metric) in d.get('repeat',{}) else 'final',baseline_ms=fmt(b and b['lg']),final_ms=fmt(r['lg']),
            self_speedup=fmt(b and b['lg']/r['lg']),frozen_best=b['best'] if b else '',
            frozen_best_ms=fmt(b and b['best_ms']),against_frozen=fmt(b and b['best_ms']/r['lg']),
            current_best=r['best'],current_best_ms=fmt(r['best_ms']),against_current=fmt(r['ratio']),
            ratio_lo=fmt(r['lo']),ratio_hi=fmt(r['hi']),rivals=int(r['rivals']),planned=int(r['expected']),
            wins_over_25pct=int(r['wins25']),rounds=int(r['rounds'])))
    table(root/'scorecard.csv',cards)
    return d

def draw(root,d,pilot=False):
    plt.rcParams.update({'font.family':'DejaVu Sans','axes.spines.top':False,'axes.spines.right':False,
        'axes.spines.left':False,'axes.spines.bottom':False,'axes.labelcolor':'#45576b','text.color':'#112941',
        'xtick.color':'#536378','ytick.color':'#536378','axes.axisbelow':True,'font.size':10,'svg.fonttype':'none'})
    colors=['#8B99AB','#7549AE','#007C6C']
    styles=[('s','--'),('D','-'),('o','-')]
    labels=['LargeGraphs before','Fastest frozen rival' if pilot else 'Fastest rival at each size','Selected pilot' if pilot else 'LargeGraphs after']
    fig,axes=plt.subplots(2,2,figsize=(13,8.5))
    fig.subplots_adjust(left=.07,right=.92,top=.77,bottom=.135,hspace=.57,wspace=.30)
    fig.text(.064,.942,'LargeGraphs.jl   /   Candidate screening' if pilot else 'LargeGraphs.jl   /   First frame and camera moves',weight='bold',size=21)
    fig.text(.065,.900,'Apple M4 Pro   ·   Chromium + Metal   ·   1200 × 800   ·   full pixel readback   ·   lower is faster',size=11,color='#45576b')
    handles=[Line2D([0],[0],lw=2.4,marker=m,ls=ls,color=c,label=label,markersize=6)
             for c,(m,ls),label in zip(colors,styles,labels)]
    fig.legend(handles=handles,loc='upper left',bbox_to_anchor=(.057,.884),frameon=False,ncol=3,columnspacing=3,fontsize=11)
    xs=[1,10,25,100]
    for ax,(metric,title) in zip(axes.flat,[('first','First frame'),('session','First frame + 6 camera moves'),('pan','Pan'),('zoom','Zoom')]):
        series=[[d[phase]['fixed',x*1000,metric][column] for x in xs]
                for phase,column in [('base','lg'),('final','best_ms'),('final','lg')]]
        peak=max(max(s) for s in series)
        ceiling=peak*1.17
        ax.set_title(title+'  (ms)',loc='left',weight='bold',fontsize=13,pad=10)
        ax.grid(axis='y',color='#dce3ea',linewidth=.8)
        ax.set_xticks(xs,labels=['1k','10k','25k','100k'])
        ax.set_xlim(-2,104);ax.set_ylim(0,ceiling)
        ax.tick_params(length=0,pad=6)
        ax.yaxis.set_major_locator(MaxNLocator(nbins=5,min_n_ticks=4))
        ax.set_xlabel('Vertices',labelpad=5)
        yend=sorted([(ys[-1],i) for i,ys in enumerate(series)])
        levels={}
        last=.04*ceiling
        for y,i in yend:
            levels[i]=max(y,last)
            last=levels[i]+.105*ceiling
        for i,ys in enumerate(series):
            marker,ls=styles[i]
            ax.plot(xs,ys,marker=marker,markersize=6,linestyle=ls,lw=2.5,color=colors[i],markeredgecolor='white',markeredgewidth=.7)
            ax.annotate(f'{ys[-1]:.1f}',(100,ys[-1]),xytext=(105,levels[i]),textcoords='data',color=colors[i],weight='bold',va='center',fontsize=10,
                        arrowprops=dict(arrowstyle='-',lw=.8,color=colors[i]),annotation_clip=False)
    fig.text(.065,.048,'Candidate run in isolation. Competitor results come from the frozen first batch. These results are provisional.' if pilot else 'Seven measured rounds per size. The session sum is exploratory. Cora, Facebook and the million-node graph are tabulated separately.',size=9.5,color='#45576b')
    note=' The 25k block was repeated after a timeout.' if 'repeat' in d else ''
    fig.text(.065,.023,'Rival points are the fastest complete external median at each size. Axes are linear.'+note,size=9.5,color='#45576b')
    for ext in ['png','svg']:
        fig.savefig(root/('performance.'+ext),dpi=165,facecolor='white')
    plt.close(fig)

def results(root,d):
    def ratio(v):return f"{v:.2f}×"
    def item(x):return f"{x['best']} {x['best_ms']:.2f}"
    name={2708:'Cora',4039:'Facebook'}
    lines=['# Complete measurements','','Median milliseconds, lower is faster. Ratios are reference time divided by the new LargeGraphs time. Above 1 favors LargeGraphs.','']
    if 'repeat' in d:
        lines+=['The initial 25,000-vertex fixed run timed out for LargeGraphs. Its raw data remain in the final snapshot. All fixed results for that size below use a fresh, full rerun of all ten adapters, available in [repeat](repeat).','']
    for track,metric,heading in [('fixed','first','First readable frame'),('fixed','pan','Pan'),('fixed','zoom','Zoom'),
          ('fixed','session','First frame and six camera updates'),('host','total','Notebook-style delivery'),
          ('live','drag','Pinned update'),('live','total','Initialization and 12 pinned frames'),
          ('pipeline','total','Original shared Julia layout'),('direct','total','Direct Julia layout for every viewer'),
          ('capacity','first','One million vertices and three million explicit edges')]:
        lines+=['## '+heading,'','| Graph | Before | After | Speedup | Fastest frozen rival | vs frozen | Fastest rerun rival | vs rerun | 95% interval | Rivals |','|---|---:|---:|---:|---|---:|---|---:|---|---:|']
        for t,n,m in sorted(d['final']):
            if (t,m)!=(track,metric):continue
            r=d['final'][t,n,m]
            b=d['base'].get((t,n,m))
            old=f"{b['lg']:.2f} | {r['lg']:.2f} | {ratio(b['lg']/r['lg'])} | {item(b)} | {ratio(b['best_ms']/r['lg'])}" if b else f"— | {r['lg']:.2f} | — | — | —"
            ci=f"{r['lo']:.2f}–{r['hi']:.2f}" if r['rounds']>1 else '—'
            lines.append(f"| {name.get(n,format(n,','))} | {old} | {item(r)} | {ratio(r['ratio'])} | {ci} | {int(r['rivals'])}/{int(r['expected'])} |")
        lines.append('')
    lines+=['## Interpretation','',
        'The session sum adds the first readback, three pans and three zooms **within each trial** before taking the median. It was added during analysis, so it is exploratory. It excludes validation, waits between actions and user think time. The original metrics are reported separately.','',
        'Intervals are descriptive paired percentile bootstraps against the external library with the lowest rerun median. They do not adjust for selecting that library or for multiple endpoints. Cross-phase comparisons are descriptive. Invalid series never count as wins. Single-trial capacity results have no interval.','',
        'See [protocol](../../system/README.md), [scorecard](scorecard.csv), [all medians and tails](summary.csv), [all session sums by system](sessions.csv), [timing changes](pilot/changes.csv) and [screening results](pilot/README.md).']
    (root/'tables.md').write_text('\n'.join(lines)+'\n')

if __name__=='__main__':
    root=Path(sys.argv[1])
    comparison=data(root)
    draw(root,comparison)
    results(root,comparison)
