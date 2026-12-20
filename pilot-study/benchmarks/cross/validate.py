import json, os, sys
from pathlib import Path
from statistics import median

out=Path(sys.argv[1])
sizes=[1000,2500,5000,10000,25000,50000,100000,2708,4039]
specs={"browser":"LargeGraphs,D3,Sigma3,Sigma4,Cosmos,Cytoscape,VisNetwork,Previous",
       "skia":"LargeGraphs,Packed,JSON,Previous","exports":"Packed,Previous",
       "navigation":"Packed,Previous","cpu":"datashader,agg,igraph"}
for name,names in specs.items():
    data=[json.loads(line) for line in (out/(name+".jsonl")).read_text().splitlines()]
    for n in sizes:
        times={}
        for method in names.split(","):
            rows=[r for r in data if r["n"]==n and r["method"]==method]
            assert sorted(r["i"] for r in rows)==list(range(int(os.environ.get("ROUNDS",5))+1)), (name,n,method)
            for row in rows:
                assert "invalid" not in row and "error" not in row, row
                if name=="browser":
                    assert min(row["ms"],row["pan"],row["zoom"])>0, row
                    assert row["second"][2]>100 and row["third"][2]>100, row
            times[method]=round(median(r.get("ms",r.get("export_ms")) for r in rows if r["i"]),3)
        print(name,n,times)
