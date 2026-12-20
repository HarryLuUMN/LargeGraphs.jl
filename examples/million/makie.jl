using Graphs, GraphMakie
const web = ARGS[1] == "WGLMakie"
if web
    using WGLMakie, Bonito
    WGLMakie.activate!()
else
    using GLMakie
    GLMakie.activate!(visible=false, px_per_unit=1)
end

function scene(g, xy, colors, path)
    GC.gc()
    start = time_ns()
    f = Figure(size=(1600,920), figure_padding=0, backgroundcolor="#060c18")
    a = Axis(f[1,1]; aspect=DataAspect(), backgroundcolor="#060c18")
    hidedecorations!(a)
    hidespines!(a)
    limits!(a,0,1600,0,920)
    graphplot!(a,g;layout=xy,edge_plottype=:linesegments,node_size=1.3,
               node_color=colors,edge_color=("#5a99be",0.22),edge_width=0.65)
    if web
        app = Bonito.App() do
            f
        end
        Bonito.export_static(path,app)
        println("WEB_EXPORT_MS ",nv(g)," ",(time_ns()-start)/1e6," bytes ",filesize(path))
    else
        pixels = colorbuffer(f)
        elapsed = (time_ns()-start)/1e6
        @show size(pixels) count(!=(pixels[1]),pixels)
        @assert length(pixels)==920*1600 && count(!=(pixels[1]),pixels)>10
        println("GL_FRAME_MS ",nv(g)," ",elapsed)
        open(path,"w") do io
            for pixel in PermutedDimsArray(pixels,(2,1))
                p = convert(RGBf, pixel)
                write(io,round(UInt8,255*Float64(p.r)),round(UInt8,255*Float64(p.g)),round(UInt8,255*Float64(p.b)))
            end
        end
        GLMakie.closeall()
    end
    flush(stdout)
end

function main()
    xy = [Point2f(x,920-y) for (x,y) in eachcol(reshape(reinterpret(Float32,read("xy.bin")),2,:))]
    palette = readlines("colors.txt")
    colors = [to_color(palette[cld(i,50000)]) for i in eachindex(xy)]
    g = SimpleGraph(length(xy))
    for (u,v) in eachcol(reshape(reinterpret(Int32,read("edges.bin")),2,:))
        add_edge!(g,Int(u),Int(v))
    end
    @assert nv(g)==1000000 && ne(g)==3000000
    scene(induced_subgraph(g,1:1000)[1],xy[1:1000],colors[1:1000],web ? "warm.html" : "warm.rgb")
    scene(g,xy,colors,web ? "frames/makie.html" : "frames/gl.rgb")
end
main()
