import json,sys
from pathlib import Path
web='LargeGraphs D3 Sigma3 Sigma4 Cosmos Cytoscape VisNetwork NetV GraphWaGu G6'.split()
host='LargeGraphs GraphMakie PyVis ipysigma Cosmograph HoloViews'.split()
name,key,rounds=sys.argv[1:4]
jobs=[]
def add(track,sizes,systems):
    methods=sys.argv[4:] or systems
    for n in sizes:
        for i in range(int(rounds)+1):
            for j in range(len(methods)):
                method=methods[(j+i)%len(methods)]
                jobs.append(dict(run=name,track=track,n=n,i=i,j=j,method=method))
if key=='live':add('live',[1000,2708,4039,10000],['LargeGraphs','D3'])
if key=='smoke':add('fixed',[1000],web)
if key=='fixed':add('fixed',[1000,2708,4039,10000,25000,100000],web)
if key in ('pipeline','direct'):add(key,[1000,2708,4039,10000],web)
if key=='host':add('host',[1000,2708,4039,10000],host)
if key=='widget':add('host',[1000],host)
if key=='pilot':add('fixed',[1000,4039,10000,100000],web)
if key=='capacity':add('capacity',[1000000],['LargeGraphs','GraphWaGu','Cosmos','D3'])
assert jobs and not Path(name).exists()
Path(name).mkdir()
for f in [name+'/jobs.json','queue.tmp']:Path(f).write_text(json.dumps(jobs))
Path('queue.tmp').replace('queue.json')
print(name,len(jobs))
