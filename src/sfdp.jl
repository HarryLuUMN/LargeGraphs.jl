function _repulsion(xs, ys, x, y, points)
    fx, fy = 0.0, 0.0
    @inbounds @simd for j in points
        dx = x - xs[j]
        dy = y - ys[j]
        invd2 = 1.0 / max(dx*dx + dy*dy, 1e-24)
        fx += dx * invd2
        fy += dy * invd2
    end
    fx, fy
end

function _sfdp_move!(xs, ys, nextx, nexty, energies, g, i, step, charge, K, rx, ry)
    @inbounds begin
        x, y = xs[i], ys[i]
        fx, fy = charge * rx, charge * ry
        # Replace repulsion with attraction on adjacent pairs.
        for j in neighbors(g, i)
            dx, dy = xs[j] - x, ys[j] - y
            d2 = max(dx*dx + dy*dy, 1e-24)
            scale = sqrt(d2) / K + charge / d2
            fx += dx * scale
            fy += dy * scale
        end
        energy = fx*fx + fy*fy
        delta = energy > 0 ? step / sqrt(energy) : 0.0
        nextx[i] = x + delta * fx
        nexty[i] = y + delta * fy
        energies[i] = energy
    end
    nothing
end

function _sfdp_sweep!(xs, ys, nextx, nexty, energies, g, step, charge, K)
    Threads.@threads for i in eachindex(xs)
        rx, ry = _repulsion(xs, ys, xs[i], ys[i], eachindex(xs))
        _sfdp_move!(xs, ys, nextx, nexty, energies, g, i, step, charge, K, rx, ry)
    end
end

function _parallel_sfdp(g, solver, extent, use_grid)
    initial = first(NetworkLayout.LayoutIterator(solver, g))
    xs, ys = first.(initial), last.(initial)
    nextx, nexty, energies = similar(xs), similar(ys), similar(xs)
    step, previous, progress = 1.0, Inf, 0
    charge = solver.C * solver.K^2
    grid = use_grid ? _sfdp_grid(nv(g)) : nothing
    for _ in 2:solver.iterations
        if isnothing(grid)
            _sfdp_sweep!(xs, ys, nextx, nexty, energies, g, step, charge, solver.K)
        else
            _grid_sweep!(grid, xs, ys, nextx, nexty, energies, g, step, charge, solver.K)
        end
        xs, nextx = nextx, xs
        ys, nexty = nexty, ys
        step < solver.tol * solver.K && break
        energy = sum(energies)
        if energy < previous
            progress += 1
            if progress == 5
                step /= 0.9
                progress = 0
            end
        else
            step *= 0.9
            progress = 0
        end
        previous = energy
    end
    _rescale_positions(xs, ys; extent)
end

# A counting sort makes every run of adjacent cells a contiguous SIMD range.
function _sfdp_grid(n)
    side = clamp(ceil(Int, sqrt(n / 6)), 4, 64)
    cells = side^2
    (; side, cell=zeros(Int, n), order=zeros(Int, n), x=zeros(n), y=zeros(n),
       offsets=zeros(Int, cells+1), cx=zeros(cells), cy=zeros(cells),
       active=Int[], rows=Int[], cols=Int[], mass=Float64[], mx=Float64[], my=Float64[])
end

function _bin_points!(grid, xs, ys)
    (;side, cell, order, x, y, offsets, cx, cy) = grid
    xmin, xmax = extrema(xs)
    ymin, ymax = extrema(ys)
    scale = side / max(xmax-xmin, ymax-ymin, 1e-12)
    fill!(offsets, 0)
    fill!(cx, 0.0)
    fill!(cy, 0.0)
    @inbounds for i in eachindex(xs)
        col = clamp(floor(Int, (xs[i]-xmin)*scale), 0, side-1)
        row = clamp(floor(Int, (ys[i]-ymin)*scale), 0, side-1)
        c = row*side + col + 1
        cell[i] = c
        offsets[c] += 1
        cx[c] += xs[i]
        cy[c] += ys[i]
    end
    for v in (grid.active, grid.rows, grid.cols, grid.mass, grid.mx, grid.my)
        empty!(v)
    end
    cursor = 1
    @inbounds for c in eachindex(cx)
        count = offsets[c]
        if count > 0
            cx[c] /= count
            cy[c] /= count
            row, col = divrem(c-1, side)
            push!(grid.active, c)
            push!(grid.rows, row)
            push!(grid.cols, col)
            push!(grid.mass, count)
            push!(grid.mx, cx[c])
            push!(grid.my, cy[c])
        end
        cursor += count
        offsets[c] = cursor
    end
    offsets[end] = cursor
    @inbounds for i in eachindex(xs)
        k = offsets[cell[i]] -= 1
        order[k] = i
        x[k] = xs[i]
        y[k] = ys[i]
    end
end

# Expand the distant field to first order around the target cell's centroid.
function _far_field(grid, c, row, col)
    (;cx, cy, rows, cols, mass, mx, my) = grid
    x, y = cx[c], cy[c]
    fx = fy = jxx = jxy = 0.0
    @inbounds @simd for b in eachindex(mass)
        near = (abs(rows[b]-row) <= 1) & (abs(cols[b]-col) <= 1)
        dx, dy = x-mx[b], y-my[b]
        invd2 = 1.0 / max(dx*dx + dy*dy, 1e-24)
        w = ifelse(near, 0.0, mass[b]) * invd2
        fx += w * dx
        fy += w * dy
        jxx += w * invd2 * (dy*dy - dx*dx)
        jxy -= w * invd2 * (2dx*dy)
    end
    fx, fy, jxx, jxy
end

function _grid_sweep!(grid, xs, ys, nextx, nexty, energies, g, step, charge, K)
    _bin_points!(grid, xs, ys)
    (;side, offsets, cx, cy, x, y, order) = grid
    Threads.@threads for b in eachindex(grid.active)
        c = grid.active[b]
        row, col = grid.rows[b], grid.cols[b]
        fx, fy, jxx, jxy = _far_field(grid, c, row, col)
        @inbounds for k in offsets[c]:offsets[c+1]-1
            dx, dy = x[k]-cx[c], y[k]-cy[c]
            rx = fx + jxx*dx + jxy*dy
            ry = fy + jxy*dx - jxx*dy
            for r in max(row-1,0):min(row+1,side-1)
                lo = offsets[r*side + max(col-1,0) + 1]
                hi = offsets[r*side + min(col+2,side) + 1] - 1
                ax, ay = _repulsion(x, y, x[k], y[k], lo:hi)
                rx += ax
                ry += ay
            end
            _sfdp_move!(xs, ys, nextx, nexty, energies, g, order[k], step, charge, K, rx, ry)
        end
    end
end

"""
    sfdp_positions(g::SimpleGraph; iterations=100, seed=nothing, extent=1.0,
                   tol=0.01, sfdp_method=:auto, C=0.2, K=1.0)

Compute coordinate pairs in vertex order directly from an undirected
Graphs.jl simple graph. Uses the same SFDP solver and scaling as
`layout_graph(g; layout=:force_directed, algorithm=:sfdp)` while reusing
the input adjacency lists. Pass the result to `packed_graph(g, positions)`.
"""
function sfdp_positions(g::SimpleGraph; kwargs...)
    nv(g) == 0 && return Tuple{Float64,Float64}[]
    nv(g) == 1 && return [(0.0, 0.0)]
    xs, ys = _sfdp_coordinates(g; kwargs...)
    collect(zip(xs, ys))
end
