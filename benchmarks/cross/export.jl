using LargeGraphs, JSON3, Graphs

include(joinpath(@__DIR__, "..", "src", "Scenarios.jl"))

const CONFIG = SigmaConfig(width="1200px", height="800px")
function export_pair(out, n, rounds)
    base=joinpath(out,string(n))
    xy = reinterpret(Float32,read(base*".xy"))
    links = reinterpret(UInt32,read(base*".ij"))
    pos = [(xy[i],xy[i+1]) for i in 1:2:length(xy)]
    g=SimpleGraph(n)
    for i in 1:2:length(links)
        add_edge!(g,Int(links[i])+1,Int(links[i+1])+1)
    end
    @assert ne(g)*2==length(links) && length(pos)==n
    data=layout_graph(g;node_mapper=i->(id=string(i),x=pos[i][1],y=pos[i][2]))
    @assert all(i->(data.nodes[i].x,data.nodes[i].y)==pos[i],1:n)
    # The original path receives pre-normalized nodes and edges, as in paired.jl.
    for i in 0:rounds
        for method in (iseven(i) ? ("Previous","Packed") : ("Packed","Previous"))
            packed=method=="Packed"
            path=base*"-"*method*".html"
            LargeGraphs._RUNTIME_ASSETS[:offline_canvas]=read(packed ? "assets/offline-viewer.js" : joinpath(out,"before.js"),String)
            GC.gc()
            t=time_ns()
            view=packed ? packed_graph(g,pos;config=CONFIG) : assemble_graph(data;config=CONFIG)
            savehtml(path,view)
            export_ms=(time_ns()-t)/1e6
            row=(;n,method,i,export_ms,bytes=filesize(path))
            open(joinpath(out,"exports.jsonl"),"a") do io
                println(io,JSON3.write(row))
            end
        end
    end
end

for spec in ARGS[3:end]
    export_pair(ARGS[1],parse(Int,spec),parse(Int,ARGS[2]))
end
