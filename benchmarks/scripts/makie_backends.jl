using GraphMakie, Graphs, LargeGraphs, JSON3
if ARGS[1] == "GLMakie"
    using GLMakie
    GLMakie.activate!(; visible=false, px_per_unit=1)
elseif ARGS[1] == "WGLMakie"
    using WGLMakie
    using Bonito
    WGLMakie.activate!()
else
    using CairoMakie
    CairoMakie.activate!(px_per_unit=1)
end
include(joinpath(@__DIR__, "..", "src", "Scenarios.jl"))
function trial(g, xy, i)
    GC.gc()
    start = time_ns()
    f = Figure(size=(1200,800), figure_padding=0)
    a = Axis(f[1,1]; aspect=DataAspect())
    hidedecorations!(a)
    hidespines!(a)
    limits!(a,-600/364,600/364,-400/364,400/364)
    graphplot!(a,g;layout=xy,edge_plottype=:linesegments,node_size=4.8,
        node_color="#2563eb",edge_color=("#94a3b8",0.7),edge_width=1)
    if ARGS[1] == "WGLMakie"
        app = Bonito.App() do
            f
        end
        Bonito.export_static("frames/$(nv(g))-$i.html",app)
    else
        pixels = colorbuffer(f)
        @assert length(pixels) == 960000 && any(!=(pixels[1]), pixels)
    end
    ms = (time_ns()-start)/1e6
    println(JSON3.write((;backend=ARGS[1],n=nv(g),m=ne(g),i,ms)))
    flush(stdout)
    ARGS[1] == "GLMakie" && GLMakie.closeall()
end
mkpath("frames")
for n in [1000,2500,5000,10000,25000,50000,100000]
    g = build_graph(Scenario("pa",:preferential_attachment,n,3/n,55))
    data = layout_graph(g; layout=:force_directed,algorithm=:sfdp,iterations=80,seed=156)
    xy = [Point2f(p.x,p.y) for p in data.nodes]
    for i in 0:3
        trial(g,xy,i)
    end
end
