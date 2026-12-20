using LargeGraphs, Graphs
for n in [1000,2708,4039,10000]
    name = joinpath(only(ARGS), string(n))
    ij = reinterpret(UInt32,read(name*".ij"))
    g = SimpleGraph(n)
    for i in 1:2:length(ij)
        add_edge!(g, Int(ij[i])+1, Int(ij[i+1])+1)
    end
    options=(iterations=80, seed=156)
    ref=layout_graph(g;layout=:force_directed,algorithm=:sfdp,options...)
    ps=sfdp_positions(g; options...)
    @assert [(x.x,x.y) for x in ref.nodes]==ps
    @assert read(name*".xy")==reinterpret(UInt8,Float32[v for p in ps for v in p])
    println(n," nodes, ",ne(g)," edges, identical coordinates at Float64 and matching Float32 bytes")
end
