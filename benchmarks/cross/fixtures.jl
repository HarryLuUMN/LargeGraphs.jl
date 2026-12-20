using LargeGraphs, Graphs, JSON3
include(joinpath(@__DIR__, "..", "src", "Scenarios.jl"))
function edge_list(path)
    g = SimpleGraph(0)
    ids = Dict{Int,Int}()
    for line in eachline(path)
        isempty(strip(line)) && continue
        a, b = parse.(Int, split(line))
        for id in (a, b)
            if !haskey(ids, id)
                add_vertex!(g)
                ids[id] = nv(g)
            end
        end
        a == b || add_edge!(g, ids[a], ids[b])
    end
    g
end

function fixture(spec, out)
    n = tryparse(Int, spec)
    g = isnothing(n) ? edge_list(spec) :
        build_graph(Scenario("pa", :preferential_attachment, n, 3/n, 55))
    data = layout_graph(g; layout=:force_directed, algorithm=:sfdp, iterations=80, seed=156)
    graph = assemble_graph(data; config=SigmaConfig(width="1200px", height="800px"))
    p = LargeGraphs._graph_payload(graph; compact=true)
    ids = Dict(node.id => i-1 for (i, node) in enumerate(p["nodes"]))
    xy = Float32[v for node in p["nodes"] for v in (node.x, node.y)]
    links = UInt32[ids[id] for e in p["edges"] for id in (e.source, e.target)]
    @assert length(xy)==2nv(g) && length(links)==2ne(g) && all(isfinite, xy)
    prefix = joinpath(out, string(nv(g)))
    write(prefix*".xy", xy)
    write(prefix*".ij", links)
    write(prefix*".json", JSON3.write(p))
    println("fixture ", spec, " ", nv(g), " ", ne(g))
end
mkpath(ARGS[1])
for spec in ARGS[2:end]
    fixture(spec,ARGS[1])
end
