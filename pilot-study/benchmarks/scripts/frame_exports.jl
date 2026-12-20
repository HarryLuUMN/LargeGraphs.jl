using LargeGraphs, Graphs, JSON3
include(joinpath(pkgdir(LargeGraphs), "benchmarks", "src", "Scenarios.jl"))

function measure(g, path, seed)
    GC.gc()
    start = time_ns()
    data = layout_graph(g; layout=:force_directed, algorithm=:sfdp, iterations=80, seed)
    viz = assemble_graph(data; config=SigmaConfig(width="1200px", height="800px", hide_edges_on_move=true))
    savehtml(path, viz)
    ms = (time_ns() - start) / 1e6
    if nv(g) == 10000
        println(JSON3.write((;seed,ms,bytes=filesize(path))))
        flush(stdout)
    end
end

dir = mkpath(only(ARGS))
measure(path_graph(1600), joinpath(dir,"warmup.html"), 7)
g = build_graph(Scenario("pa10k", :preferential_attachment, 10000, 0.0003, 55))
for seed in 156:158
    measure(g, joinpath(dir,"$seed.html"), seed)
end
