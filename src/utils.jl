function _layout_rng(seed)
    isnothing(seed) ? Random.default_rng() : MersenneTwister(seed)
end

function _largegraphs_cuda_ext()
    @static if isdefined(Base, :get_extension)
        return Base.get_extension(@__MODULE__, :LargeGraphsCUDAExt)
    end
    nothing
end

function _gpu_force_directed_layout_impl()
    ext = _largegraphs_cuda_ext()
    isnothing(ext) && return nothing
    isdefined(ext, :gpu_fruchterman_reingold_layout) || return nothing
    getfield(ext, :gpu_fruchterman_reingold_layout)
end

function _gpu_force_directed_backend_available()
    ext = _largegraphs_cuda_ext()
    isnothing(ext) && return false
    isdefined(ext, :gpu_backend_available) || return false
    getfield(ext, :gpu_backend_available)()
end

function _with_position(node::NodeSpec, x, y)
    NodeSpec(
        node.id;
        x=x,
        y=y,
        size=node.size,
        label=node.label,
        color=node.color,
        attributes=node.attributes,
    )
end

function _initial_positions(nodes::Vector{NodeSpec}; seed=nothing, extent=1.0)
    xs = [node.x for node in nodes]
    ys = [node.y for node in nodes]
    spread = (maximum(xs) - minimum(xs)) + (maximum(ys) - minimum(ys))
    if spread > 0.0
        return xs, ys
    end
    positioned = _random_layout(nodes; seed=seed, extent=extent)
    [node.x for node in positioned], [node.y for node in positioned]
end

function _edge_indices(nodes::Vector{NodeSpec}, edges::Vector{EdgeSpec})
    node_index = Dict(node.id => index for (index, node) in pairs(nodes))
    indexed = Tuple{Int, Int}[]
    sizehint!(indexed, length(edges))
    for edge in edges
        source = get(node_index, edge.source, 0)
        target = get(node_index, edge.target, 0)
        source == 0 && continue
        target == 0 && continue
        source == target && continue
        push!(indexed, (source, target))
    end
    indexed
end

function _layout_graph_for_networklayout(nodes::Vector{NodeSpec}, edges::Vector{EdgeSpec})
    graph = SimpleGraph(length(nodes))
    for (source, target) in _edge_indices(nodes, edges)
        add_edge!(graph, source, target)
    end
    graph
end

function _points_to_nodes(nodes::Vector{NodeSpec}, points; extent=1.0)
    xs = Float64[point[1] for point in points]
    ys = Float64[point[2] for point in points]
    xs, ys = _rescale_positions(xs, ys; extent=extent)
    [_with_position(node, xs[index], ys[index]) for (index, node) in pairs(nodes)]
end

function _validate_graph_inputs(nodes::Vector{NodeSpec}, edges::Vector{EdgeSpec})
    seen = Set{String}()
    sizehint!(seen, length(nodes))
    duplicates = String[]
    for node in nodes
        if node.id in seen
            push!(duplicates, node.id)
        else
            push!(seen, node.id)
        end
    end
    isempty(duplicates) || error("Duplicate node ids are not supported: $(join(unique(duplicates), ", "))")

    missing = String[]
    for edge in edges
        edge.source in seen || push!(missing, edge.source)
        edge.target in seen || push!(missing, edge.target)
    end
    isempty(missing) || error("Edges reference node ids that are missing from the node list: $(join(unique(missing), ", "))")
    nothing
end

function _all_pairs_shortest_paths(nodes::Vector{NodeSpec}, edges::Vector{EdgeSpec})
    count = length(nodes)
    distances = fill(Inf, count, count)
    for i in 1:count
        distances[i, i] = 0.0
    end

    for (source, target) in _edge_indices(nodes, edges)
        distances[source, target] = 1.0
        distances[target, source] = 1.0
    end

    for k in 1:count
        for i in 1:count
            dik = distances[i, k]
            !isfinite(dik) && continue
            for j in 1:count
                candidate = dik + distances[k, j]
                candidate < distances[i, j] && (distances[i, j] = candidate)
            end
        end
    end

    distances
end

function _rescale_positions(xs::Vector{Float64}, ys::Vector{Float64}; extent=1.0)
    min_x, max_x = extrema(xs)
    min_y, max_y = extrema(ys)
    span_x = max_x - min_x
    span_y = max_y - min_y
    span = max(span_x, span_y)
    span == 0.0 && return fill(0.0, length(xs)), fill(0.0, length(ys))
    x_center = (max_x + min_x) / 2
    y_center = (max_y + min_y) / 2
    scale = 2 * extent / span
    (
        [clamp((x - x_center) * scale, -extent, extent) for x in xs],
        [clamp((y - y_center) * scale, -extent, extent) for y in ys],
    )
end

_string_or_nothing(value::Nothing) = nothing
_string_or_nothing(value) = string(value)

function _required_get(value::NamedTuple, key::Symbol, message::AbstractString)
    haskey(value, key) || error(message)
    getfield(value, key)
end

function _coalesce_keys(value::AbstractDict, primary, secondary, default)
    if haskey(value, primary)
        return value[primary]
    end
    if haskey(value, secondary)
        return value[secondary]
    end
    default isa AbstractString && occursin("must define", default) && error(default)
    default
end
