using Graphs, LargeGraphs, JSON3, GraphMakie, CairoMakie
import GLMakie, WGLMakie, Bonito
include(joinpath(@__DIR__, "..", "src", "Scenarios.jl"))

const METHODS = ("old", "new", "GLMakie", "CairoMakie", "WGLMakie")
const CONFIG = SigmaConfig(width="1200px", height="800px")
const OUT = abspath(ARGS[1])
const VIEWERS = Dict("old" => read(ARGS[2], String),
                     "new" => read("assets/offline-viewer.js", String))

function sequence(i)
    pattern = [0, 1, 4, 2, 3]
    i > 5 && reverse!(pattern)
    [METHODS[mod(k + i - 1, 5) + 1] for k in pattern]
end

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

function makie_frame(g, xy, method, path)
    method == "CairoMakie" && CairoMakie.activate!(px_per_unit=1)
    method == "GLMakie" && GLMakie.activate!(visible=false, px_per_unit=1)
    method == "WGLMakie" && WGLMakie.activate!()
    GC.gc()
    start = time_ns()
    f = Figure(size=(1200,800), figure_padding=0)
    a = Axis(f[1,1]; aspect=DataAspect())
    hidedecorations!(a)
    hidespines!(a)
    limits!(a, -600/364, 600/364, -400/364, 400/364)
    graphplot!(a, g; layout=xy, edge_plottype=:linesegments, node_size=4.8,
               node_color="#2563eb", edge_color=("#94a3b8",0.7), edge_width=1)
    if method == "WGLMakie"
        app = Bonito.App() do
            f
        end
        Bonito.export_static(path, app)
        return (time_ns()-start)/1e6
    end
    pixels = colorbuffer(f)
    elapsed = (time_ns()-start)/1e6
    @assert length(pixels) == 960000 && count(!=(pixels[1]),pixels) > 1000
    method == "GLMakie" && GLMakie.closeall()
    elapsed
end

function offline_frame(data, method, path)
    LargeGraphs._RUNTIME_ASSETS[:offline_canvas] = VIEWERS[method]
    GC.gc()
    start = time_ns()
    savehtml(path, assemble_graph(data; config=CONFIG))
    (time_ns()-start)/1e6
end

function measure(worker, g, data, xy, method, i, position)
    path = joinpath(OUT, "page.html")
    offline = haskey(VIEWERS, method)
    elapsed = offline ? offline_frame(data, method, path) : makie_frame(g, xy, method, path)
    meta = (;n=nv(g), m=ne(g), i, position, method)
    if offline || method == "WGLMakie"
        println(worker, JSON3.write((;method, n=nv(g), i)))
        flush(worker)
        line = readline(worker)
        isempty(line) && error("Empty viewer response for $meta")
        result = JSON3.read(line)
        haskey(result,:error) && error(result.error)
        return (;meta..., export_ms=elapsed, browser_ms=result.browser_ms,
                skia_ms=result.skia_ms, ink=result.ink, blue=result.blue, captures=result.captures,
                bytes=filesize(path))
    end
    (;meta..., native_ms=elapsed)
end

function benchmark(worker, output, g)
    n = nv(g)
    data = layout_graph(g; layout=:force_directed, algorithm=:sfdp, iterations=80, seed=156)
    @assert length(data.nodes)==n && length(data.edges)==ne(g)
    payload = LargeGraphs._graph_payload(assemble_graph(data; config=CONFIG); compact=true)
    xy = [Point2f(p.x,p.y) for p in payload["nodes"]]
    @assert length(xy)==n && all(p -> all(isfinite,p), xy)
    for i in 0:10
        for (position, method) in enumerate(sequence(i))
            row = measure(worker, g, data, xy, method, i, position)
            println(output, JSON3.write(row))
            flush(output)
        end
        println("complete n=$n round=$i")
        flush(stdout)
    end
end

mkpath(OUT)
driver = joinpath(@__DIR__, "paired.cjs")
open(`node --expose-gc $driver $OUT $(ARGS[2])`, "r+") do worker
    open(joinpath(OUT, "samples.jsonl"), "w") do output
        for spec in ARGS[3:end]
            n = tryparse(Int, spec)
            g = isnothing(n) ? edge_list(spec) :
                build_graph(Scenario("pa", :preferential_attachment, n, 3/n, 55))
            benchmark(worker, output, g)
        end
    end
    println(worker, "stop")
    flush(worker)
end
