using Graphs, LargeGraphs, JSON3
const LG_ONLY = get(ENV, "LG_ONLY", "0") == "1"
if !LG_ONLY
    using CairoMakie, GraphMakie
    CairoMakie.activate!(px_per_unit=1)
end
include(joinpath(@__DIR__, "..", "src", "Scenarios.jl"))

function cairo_frame(g, xy)
    f = Figure(size=(1200,800), figure_padding=0)
    a = Axis(f[1,1]; aspect=DataAspect())
    hidedecorations!(a)
    hidespines!(a)
    limits!(a, -600/364, 600/364, -400/364, 400/364)
    graphplot!(a, g; layout=xy, edge_plottype=:linesegments, node_size=4.8,
        node_color="#2563eb", edge_color=("#94a3b8",0.7), edge_width=1)
    colorbuffer(f)
end

function compare(g, out, samples)
    n = nv(g)
    config = SigmaConfig(width="1200px",height="800px")
    for i in 0:samples
        path = joinpath(out, "$n-$i.html")
        GC.gc()
        t0 = time_ns()
        data = layout_graph(g; layout=:force_directed,algorithm=:sfdp,iterations=80,seed=156)
        t1 = time_ns()
        savehtml(path, assemble_graph(data;config))
        t2 = time_ns()
        html = read(path, String)
        tag = findfirst("<script type=\"application/json\"", html)
        start_json = nextind(html, findnext('>', html, last(tag)))
        end_json = prevind(html, first(findnext("</script>", html, start_json)))
        payload = JSON3.read(SubString(html, start_json, end_json))
        @assert length(payload.nodes)==n && length(payload.edges)==ne(g)
        record = (;n,m=ne(g),i,layout=(t1-t0)/1e6,html=(t2-t1)/1e6)
        if LG_ONLY
            @assert all(p -> isfinite(p.x) && isfinite(p.y), payload.nodes)
            println(JSON3.write((;record...,bytes=filesize(path))))
            flush(stdout)
            continue
        end
        xy = [Point2f(p.x,p.y) for p in payload.nodes]
        GC.gc()
        start = time_ns()
        pixels = cairo_frame(g, xy)
        stop = time_ns()
        i == 0 && @info "frame" size(pixels) xy[1]
        @assert length(pixels)==1200*800 && any(!=(pixels[1]),pixels)
        println(JSON3.write((;record...,cairo=(stop-start)/1e6)))
        flush(stdout)
    end
end

function edge_list(path)
    g = SimpleGraph(0)
    ids = Dict{Int,Int}()
    for line in eachline(path)
        isempty(strip(line)) && continue
        a,b = parse.(Int, split(line))
        for id in (a,b)
            if !haskey(ids,id)
                add_vertex!(g)
                ids[id] = nv(g)
            end
        end
        a == b || add_edge!(g, ids[a], ids[b])
    end
    g
end

out = mkpath(ARGS[1])
cases = length(ARGS) == 1 ? string.([1000,2500,5000,10000,25000,50000,100000]) : ARGS[2:end]
for spec in cases
    n = tryparse(Int,spec)
    g = isnothing(n) ? edge_list(spec) : build_graph(Scenario("pa", :preferential_attachment, n, 3/n, 55))
    compare(g,out,3)
end
