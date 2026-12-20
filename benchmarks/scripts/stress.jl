using Graphs, LargeGraphs, JSON3
include(joinpath(@__DIR__, "..", "src", "Scenarios.jl"))
function stress(n)
    g = build_graph(Scenario("pa",:preferential_attachment,n,3/n,55))
    GC.gc()
    start = time_ns()
    data = layout_graph(g; layout=:force_directed,algorithm=:sfdp,iterations=80,seed=156)
    midpoint = time_ns()
    config = SigmaConfig(width="1200px",height="800px")
    savehtml("$n.html",assemble_graph(data;config))
    stop = time_ns()
    @assert length(data.nodes) == n && length(data.edges) == ne(g)
    @assert all(p -> isfinite(p.x) && isfinite(p.y), data.nodes)
    println(JSON3.write((;n,m=ne(g),layout=(midpoint-start)/1e6,export_ms=(stop-midpoint)/1e6,
        bytes=filesize("$n.html"), peak_rss=Sys.maxrss())))
end
stress(10000)
stress(parse(Int,only(ARGS)))
