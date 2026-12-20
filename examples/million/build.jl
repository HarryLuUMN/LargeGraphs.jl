using LargeGraphs, Graphs, JSON3
include(joinpath(pkgdir(LargeGraphs), "benchmarks", "src","Scenarios.jl"))
g = build_graph(Scenario("pa",:preferential_attachment,1000,0.003,55))
d = layout_graph(g; layout=:force_directed, algorithm=:sfdp, iterations=80, seed=156)
xy = [[round(Int,p.x*10000),round(Int,p.y*10000)] for p in d.nodes]
e = [[src(v)-1,dst(v)-1] for v in edges(g)]
@assert nv(g)==1000 && length(e)==2994
js = read(joinpath(pkgdir(LargeGraphs),"assets","offline-viewer.js"),String)
stroke = js[first(findfirst("  function stroke(",js)):prevind(js,first(findfirst("  // Sample a small atlas",js)))]
s=replace(read(joinpath(@__DIR__,"template.html"),String),"__STROKE__"=>stroke,"__DATA__"=>JSON3.write((;xy,e)))
write(joinpath(@__DIR__,"million.html"),s)
