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
    direct = Float32[v for p in ps for v in p]
    @assert direct == Float32[v for node in ref.nodes for v in (node.x, node.y)]
    # The fixed fixtures use the compact exporter's quantized coordinates.
    graph = assemble_graph(ref; config=SigmaConfig(width="1200px",height="800px"))
    compact = LargeGraphs._graph_payload(graph; compact=true)["nodes"]
    fixed = Float32[v for node in compact for v in (node.x, node.y)]
    @assert read(name*".xy")==reinterpret(UInt8,fixed)
    println(n," nodes, ",ne(g)," edges, identical raw Float64 and Float32 coordinates, compact fixture bytes match")
end
