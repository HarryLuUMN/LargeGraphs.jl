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

function _parallel_sfdp(nodes, g, solver, extent)
    initial = first(NetworkLayout.LayoutIterator(solver, g))
    xs, ys = first.(initial), last.(initial)
    nextx, nexty, energies = similar(xs), similar(ys), similar(xs)
    step, previous, progress = 1.0, Inf, 0
    charge = solver.C * solver.K^2
    for _ in 2:solver.iterations
        _sfdp_sweep!(xs, ys, nextx, nexty, energies, g, step, charge, solver.K)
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
    xs, ys = _rescale_positions(xs, ys; extent)
    [_with_position(node, xs[i], ys[i]) for (i, node) in pairs(nodes)]
end
