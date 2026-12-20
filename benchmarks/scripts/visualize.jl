using LargeGraphs, Graphs, JSON3, Statistics
include(joinpath(pkgdir(LargeGraphs), "benchmarks", "src", "Scenarios.jl"))

function trial(g, config, path, seed, options)
    t0 = time_ns()
    data = layout_graph(g; layout=:force_directed, algorithm=:sfdp, iterations=80, seed, options...)
    t1 = time_ns()
    viz = assemble_graph(data; config)
    t2 = time_ns()
    savehtml(path, viz)
    t3 = time_ns()
    @assert length(viz.nodes) == nv(g) && length(viz.edges) == ne(g)
    @assert all(p -> isfinite(p.x) && isfinite(p.y), viz.nodes)
    xy = [(p.x,p.y) for p in viz.nodes]
    lengths = [hypot((xy[src(e)] .- xy[dst(e)])...) for e in edges(g)]
    spread = sqrt(var(first.(xy)) + var(last.(xy)))
    (;seed,layout=(t1-t0)/1e6,assemble=(t2-t1)/1e6,export_ms=(t3-t2)/1e6,total=(t3-t0)/1e6,
      bytes=filesize(path),relative_edge=mean(lengths)/spread,edge_cv=std(lengths)/mean(lengths))
end

function bench(s, options)
    g = build_graph(s)
    config = SigmaConfig(width="1200px",height="800px",hide_edges_on_move=true)
    mktempdir() do dir
        path = joinpath(dir, "graph.html")
        results = NamedTuple[]
        for i in (s.n > 1000 ? (1:3) : (-1:5))
            GC.gc()
            seed = s.seed + (i < 1 ? i+2 : 100+i)
            row = trial(g, config, path, seed, options)
            i < 1 && continue
            push!(results, row)
            println(JSON3.write((;n=nv(g),m=ne(g),row...)))
            flush(stdout)
        end
        @info s.name median_ms=median(getproperty.(results,:total))
    end
end
scenarios = [default_scenarios(); Scenario("er5k", :erdos_renyi, 5000, 0.0012, 44);
             Scenario("pa10k", :preferential_attachment, 10000, 0.0003, 55)]
options = (;)
for scenario in scenarios
    (isempty(ARGS) || string(scenario.n) in ARGS) && bench(scenario, options)
end
