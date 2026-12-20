using LargeGraphs, Graphs, JSON3, Statistics
include(joinpath(pkgdir(LargeGraphs), "benchmarks", "src", "Scenarios.jl"))
function bench(g)
    cfg = SigmaConfig(width="1200px",height="800px",hide_edges_on_move=true)
    v = assemble_graph(layout_graph(g; layout=:random,seed=7);config=cfg)
    result = mktempdir() do dir
        path = joinpath(dir, "graph.html")
        [begin
            GC.gc()
            t=@timed savehtml(path,v)
            (time=t.time*1000,bytes=t.bytes)
        end for i=1:9][3:end]
    end
    println(JSON3.write((;n=nv(g),median=median(getproperty.(result,:time)),bytes=median(getproperty.(result,:bytes)),samples=getproperty.(result,:time))))
end
for s in [default_scenarios(); Scenario("er5k", :erdos_renyi, 5000, 0.0012, 44); Scenario("pa10k", :preferential_attachment, 10000, 0.0003, 55)]
    bench(build_graph(s))
end
