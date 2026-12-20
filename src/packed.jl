struct PackedGraph
    xy::Vector{Float32}
    links::Vector{UInt32}
    colors::Vector{UInt32}
    size::Float64
    node_color::String
    edge_color::String
    config::SigmaConfig
    simulation::Bool
end

function _rgb24(s)
    s isa AbstractString && occursin(r"^#[a-fA-F0-9]{6}\z", s) ||
        throw(ArgumentError("Packed colors must be #RRGGBB"))
    parse(UInt32, s[2:end]; base=16)
end

"""
    packed_graph(g::Graphs.AbstractGraph, positions; colors=nothing, size=1,
                 node_color="#2563eb", edge_color="#94a3b8", simulation=false, config=SigmaConfig())

Build an offline pan/zoom view with Float32 positions in vertex order and
straight, one-pixel edges. Accepts one pair of coordinates per vertex and
optional per-vertex #RRGGBB colors. Marker size must be uniform in (0, 2].
Use `savehtml(path, view)` to embed the arrays and renderer in one file.
Set `simulation=true` to start a browser-side force layout with node dragging.
The payload omits labels, arrows and application metadata.
"""
function packed_graph(g::Graphs.AbstractGraph, positions; colors=nothing, size=1,
                      node_color="#2563eb", edge_color="#94a3b8", simulation=false, config=SigmaConfig())
    n = nv(g)
    0 < n <= typemax(UInt32) || throw(ArgumentError("Expected 1 to 2^32-1 vertices"))
    length(positions) == n || throw(DimensionMismatch("Provide one position per vertex"))
    isnothing(colors) || length(colors) == n || throw(DimensionMismatch("Provide one color per vertex"))
    0 < size <= 2 || throw(ArgumentError("Marker size must be in (0,2]"))
    _rgb24(node_color)
    _rgb24(edge_color)
    _rgb24(config.background)
    xy = Vector{Float32}(undef, 2*n)
    for (i, p) in enumerate(positions)
        length(p) == 2 || throw(DimensionMismatch("Expected two coordinates"))
        xy[2*i-1], xy[2*i] = p
    end
    all(isfinite, xy) || throw(ArgumentError("Coordinates must be finite Float32 values"))
    links = Vector{UInt32}(undef, 2*ne(g))
    for (i, edge) in enumerate(edges(g))
        links[2*i-1] = src(edge)-1
        links[2*i] = dst(edge)-1
    end
    rgb = isnothing(colors) ? UInt32[] : UInt32[_rgb24(c) for c in colors]
    PackedGraph(xy, links, rgb, size, node_color, edge_color, config, simulation)
end

function _encode32(data)
    words = reinterpret(UInt32, data)
    base64encode(reinterpret(UInt8, ENDIAN_BOM == 0x04030201 ? words : htol.(words)))
end

function Base.show(io::IO, ::MIME"text/plain", g::PackedGraph)
    print(io, "PackedGraph($(length(g.xy) ÷ 2) nodes, $(length(g.links) ÷ 2) edges)")
end

function Base.show(io::IO, ::MIME"text/html", g::PackedGraph)
    id = "packed-$(uuid4())"
    data = (;xy=_encode32(g.xy), links=_encode32(g.links),
            colors=isempty(g.colors) ? nothing : _encode32(g.colors),
            size=g.size, nodeColor=g.node_color, edgeColor=g.edge_color,
            background=g.config.background, simulation=g.simulation)
    print(io, """
    <div id="$id" class="large-graphs-jl-root" style="width: $(_escape_html_attribute(g.config.width));">
      <div class="large-graphs-jl-stage" style="width:100%;height:$(_escape_html_attribute(g.config.height));"></div>
    </div>
    <script type="application/json" id="$id-payload">$(JSON3.write(data))</script>
    <script>
    $(_runtime_asset(:offline_canvas))
    $(g.simulation ? _runtime_asset(:offline_force) : "")
    window.LargeGraphsOffline.renderPacked("$id");
    </script>
    """)
end

function savehtml(path::AbstractString, g::PackedGraph)
    open(path,"w") do io
        print(io,"<!doctype html><html><head><meta charset=\"utf-8\"><title>LargeGraphs</title></head><body>")
        show(io,MIME"text/html"(),g)
        print(io,"</body></html>")
    end
    path
end
