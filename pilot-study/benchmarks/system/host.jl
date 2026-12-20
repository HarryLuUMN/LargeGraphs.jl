using Graphs, LargeGraphs, JSON3, CairoMakie, GraphMakie, Base64
const config=SigmaConfig(height="800px",width="1200px")
function parse_graph(path,n)
    edges=reinterpret(UInt32,read(path))
    g=SimpleGraph(n)
    for k in 1:2:length(edges)
        add_edge!(g,Int(edges[k])+1,Int(edges[k+1])+1)
    end
    @assert ne(g)*2==length(edges)
    g
end
function positions(g)
    data=layout_graph(g;layout=:force_directed,algorithm=:sfdp,iterations=80,seed=156)
    @assert all(i->string(data.nodes[i].id)==string(i),1:nv(g))
    [(Float32(node.x),Float32(node.y)) for node in data.nodes]
end
function run(req)
    n=Int(req.n)
    name="public/inputs/$n"
    pipeline=req.track in ("pipeline","direct")
    # Loading the viewer source is independent of the graph and done once per revision.
    if req.method=="LargeGraphs" && !pipeline
        LargeGraphs._RUNTIME_ASSETS[:offline_canvas]=read("public/lg.js",String)
    end
    start=time_ns()
    g=parse_graph(pipeline ? "request.ij" : name*".ij",n)
    parsed=time_ns()
    if pipeline
        ps = if req.track=="direct"
            [(Float32(x), Float32(y)) for (x,y) in sfdp_positions(g; iterations=80, seed=156)]
        else
            positions(g)
        end
        @assert length(ps)==n && all(p->all(isfinite,p),ps)
        write("positions.xy",ps)
        return (;layout=(time_ns()-start)/1e6)
    end
    ps=reinterpret(NTuple{2,Float32},read(name*".xy"))
    if req.method=="LargeGraphs"
        savehtml("view.html",packed_graph(g,ps;config))
    else
        x,y=first.(ps),last.(ps)
        cx,cy=(maximum(x)+minimum(x))/2,(maximum(y)+minimum(y))/2
        k=min(1128/(maximum(x)-minimum(x)),728/(maximum(y)-minimum(y)))
        xy=Point2f.(k.*(x.-cx),k.*(y.-cy))
        f=Figure(size=(1200,800),figure_padding=0)
        a=Axis(f[1,1];aspect=DataAspect())
        hidedecorations!(a);hidespines!(a);limits!(a,-600,600,-400,400)
        graphplot!(a,g;layout=xy,edge_plottype=:linesegments,node_size=4.8,
                   node_color="#2563eb",edge_color=("#94a3b8",.7),edge_width=1)
        img=repr(MIME"image/png"(),f)
        write("view.html","<img width=1200 height=800 src=\"data:image/png;base64,$(base64encode(img))\">")
    end
    (;host=(time_ns()-start)/1e6,parse=(parsed-start)/1e6,m=ne(g),bytes=filesize("view.html"),rss=Sys.maxrss())
end
CairoMakie.activate!(px_per_unit=1)
for line in eachline()
    try
        println(JSON3.write(run(JSON3.read(line))))
    catch e
        showerror(stderr,e,catch_backtrace())
        println(JSON3.write((;error=string(e)[1:min(end,120)])))
    end
    flush(stdout)
end
