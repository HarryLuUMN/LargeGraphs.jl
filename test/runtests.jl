using Test
using Logging
using LargeGraphs
using Graphs

@testset "LargeGraphs" begin
    positioned_nodes = [
        (id="a", x=0.0, y=0.0, label="A", color="#2563eb"),
        Dict("id" => "b", "x" => 1.0, "y" => 1.0, "label" => "B", "color" => "#059669"),
    ]

    layout_nodes = [
        (id="a", label="A", color="#2563eb"),
        (id="b", label="B", color="#059669"),
        (id="c", label="C", color="#d97706"),
        (id="d", label="D", color="#7c3aed"),
    ]

    edges = [
        (source="a", target="b", color="#94a3b8"),
        (source="b", target="c", color="#94a3b8"),
        (source="c", target="d", color="#94a3b8"),
    ]

    tree_nodes = [
        (id="root", label="Root", color="#2563eb"),
        (id="left", label="Left", color="#059669"),
        (id="right", label="Right", color="#d97706"),
        (id="left-left", label="LeftLeft", color="#7c3aed"),
        (id="left-right", label="LeftRight", color="#db2777"),
        (id="right-left", label="RightLeft", color="#0891b2"),
    ]

    tree_edges = [
        (source="root", target="left", color="#94a3b8"),
        (source="root", target="right", color="#94a3b8"),
        (source="left", target="left-left", color="#94a3b8"),
        (source="left", target="left-right", color="#94a3b8"),
        (source="right", target="right-left", color="#94a3b8"),
    ]

    viz = render(positioned_nodes, [(source="a", target="b", color="#94a3b8")])

    @test viz isa SigmaGraph
    @test render(viz) === viz
    @test length(viz.nodes) == 2
    @test length(viz.edges) == 1
    @test viz.runtime === :auto

    dense_config = SigmaConfig(profile=:dense)
    @test dense_config.hide_edges_on_move == true
    @test dense_config.label_density == 0.6
    @test dense_config.max_node_size == 12.0
    @test dense_config.min_node_size == 1.5

    presentation_config = SigmaConfig(profile=:presentation, label_density=0.8)
    @test presentation_config.render_edge_labels == true
    @test presentation_config.label_density == 0.8
    @test_throws "Unknown profile" SigmaConfig(profile=:unknown)

    random_nodes = random_layout(layout_nodes; seed=11, extent=2.0)
    @test random_nodes isa Vector{NodeSpec}
    @test [node.id for node in random_nodes] == ["a", "b", "c", "d"]
    @test all(-2.0 <= node.x <= 2.0 for node in random_nodes)
    @test all(-2.0 <= node.y <= 2.0 for node in random_nodes)

    circular_nodes = circular_layout(layout_nodes; radius=2.0)
    @test isapprox(circular_nodes[1].x, 2.0; atol=1.0e-8)
    @test isapprox(circular_nodes[1].y, 0.0; atol=1.0e-8)
    @test all(isapprox(sqrt(node.x^2 + node.y^2), 2.0; atol=1.0e-8) for node in circular_nodes)

    grid_nodes = grid_layout(layout_nodes; columns=2, spacing=3.0)
    @test Set((node.x, node.y) for node in grid_nodes) == Set([
        (-1.5, 1.5),
        (1.5, 1.5),
        (-1.5, -1.5),
        (1.5, -1.5),
    ])

    orthogonal_nodes = orthogonal_layout(layout_nodes, edges; extent=2.0, layer_spacing=1.0)
    @test [node.id for node in orthogonal_nodes] == ["a", "b", "c", "d"]
    @test all(-2.0 <= node.x <= 2.0 for node in orthogonal_nodes)
    @test all(-2.0 <= node.y <= 2.0 for node in orthogonal_nodes)
    @test length(Set((round(node.x, digits=6), round(node.y, digits=6)) for node in orthogonal_nodes)) == 4
    @test length(Set(round(node.x, digits=6) for node in orthogonal_nodes)) > 1
    @test length(Set(round(node.y, digits=6) for node in orthogonal_nodes)) > 1

    spectral_nodes = spectral_layout(layout_nodes, edges; extent=1.5, seed=5)
    @test [node.id for node in spectral_nodes] == ["a", "b", "c", "d"]
    @test all(-1.5 <= node.x <= 1.5 for node in spectral_nodes)
    @test all(-1.5 <= node.y <= 1.5 for node in spectral_nodes)
    @test length(Set((round(node.x, digits=6), round(node.y, digits=6)) for node in spectral_nodes)) >= 2

    layered_tree_nodes = tree_layout(tree_nodes, tree_edges; algorithm=:layered, root="root", extent=1.5)
    layered_depths = Dict(node.id => node.y for node in layered_tree_nodes)
    @test [node.id for node in layered_tree_nodes] == ["root", "left", "right", "left-left", "left-right", "right-left"]
    @test layered_depths["root"] > layered_depths["left"]
    @test layered_depths["left"] > layered_depths["left-left"]
    @test layered_depths["left"] > layered_depths["left-right"]
    @test layered_depths["right"] > layered_depths["right-left"]
    @test all(-1.5 <= node.x <= 1.5 for node in layered_tree_nodes)
    @test all(-1.5 <= node.y <= 1.5 for node in layered_tree_nodes)

    layered_tree_left_right = tree_layout(tree_nodes, tree_edges; algorithm=:layered, root="root", orientation=:left_right, extent=1.5)
    layered_tree_left_right_positions = Dict(node.id => node.x for node in layered_tree_left_right)
    @test layered_tree_left_right_positions["root"] < layered_tree_left_right_positions["left"]
    @test layered_tree_left_right_positions["left"] < layered_tree_left_right_positions["left-left"]

    layered_tree_bottom_up = tree_layout(tree_nodes, tree_edges; algorithm=:layered, root="root", orientation=:bottom_up, extent=1.5)
    bottom_up_depths = Dict(node.id => node.y for node in layered_tree_bottom_up)
    @test bottom_up_depths["root"] < bottom_up_depths["left"]

    degree_sorted_tree = tree_layout(tree_nodes, tree_edges; algorithm=:layered, root="root", sort_children=:degree, extent=1.5)
    @test degree_sorted_tree isa Vector{NodeSpec}

    radial_tree_nodes = tree_layout(tree_nodes, tree_edges; algorithm=:radial, root="root", extent=1.5)
    radial_radii = Dict(node.id => sqrt(node.x^2 + node.y^2) for node in radial_tree_nodes)
    @test radial_radii["root"] < radial_radii["left"]
    @test radial_radii["root"] < radial_radii["right"]
    @test radial_radii["left-left"] > radial_radii["left"]
    @test radial_radii["left-right"] > radial_radii["left"]
    @test radial_radii["right-left"] > radial_radii["right"]
    @test all(-1.5 <= node.x <= 1.5 for node in radial_tree_nodes)
    @test all(-1.5 <= node.y <= 1.5 for node in radial_tree_nodes)

    hierarchy_nodes = [
        (id="root", label="Root", parent=nothing),
        (id="left", label="Left", parent="root"),
        (id="right", label="Right", parent="root"),
        (id="left-left", label="LeftLeft", parent="left"),
        (id="left-right", label="LeftRight", parent="left"),
        (id="right-left", label="RightLeft", parent="right"),
    ]
    hierarchy_layouted = hierarchy_layout(hierarchy_nodes; algorithm=:layered, root="root", orientation=:left_right, extent=1.5)
    hierarchy_positions = Dict(node.id => node.x for node in hierarchy_layouted)
    @test hierarchy_positions["root"] < hierarchy_positions["left"]
    @test hierarchy_positions["left"] < hierarchy_positions["left-left"]

    hierarchy_viz = render(hierarchy_nodes, EdgeSpec[]; layout=:hierarchy, algorithm=:layered, root="root", extent=1.2)
    @test hierarchy_viz isa SigmaGraph

    spring_nodes = spring_layout(layout_nodes, edges; iterations=40, seed=5, extent=1.5)
    @test [node.id for node in spring_nodes] == ["a", "b", "c", "d"]
    @test all(-1.5 <= node.x <= 1.5 for node in spring_nodes)
    @test all(-1.5 <= node.y <= 1.5 for node in spring_nodes)
    @test length(Set((round(node.x, digits=6), round(node.y, digits=6)) for node in spring_nodes)) == 4

    fr_nodes = force_directed_layout(layout_nodes, edges; algorithm=:fruchterman_reingold, iterations=40, seed=5, extent=1.5)
    @test [node.id for node in fr_nodes] == ["a", "b", "c", "d"]
    @test all(-1.5 <= node.x <= 1.5 for node in fr_nodes)
    @test all(-1.5 <= node.y <= 1.5 for node in fr_nodes)
    @test length(Set((round(node.x, digits=6), round(node.y, digits=6)) for node in fr_nodes)) == 4

    gpu_alias_nodes = force_directed_layout(layout_nodes, edges; algorithm=:fruchterman_reingold_gpu, iterations=40, seed=5, extent=1.5)
    @test [node.id for node in gpu_alias_nodes] == ["a", "b", "c", "d"]
    @test all(-1.5 <= node.x <= 1.5 for node in gpu_alias_nodes)
    @test all(-1.5 <= node.y <= 1.5 for node in gpu_alias_nodes)

    gpu_fallback_logs = @test_logs (:warn, r"GPU layout requested") force_directed_layout(
        layout_nodes,
        edges;
        algorithm=:fruchterman_reingold,
        backend=:gpu,
        iterations=40,
        seed=5,
        extent=1.5,
    )
    @test [node.id for node in gpu_fallback_logs] == ["a", "b", "c", "d"]
    @test all(-1.5 <= node.x <= 1.5 for node in gpu_fallback_logs)
    @test all(-1.5 <= node.y <= 1.5 for node in gpu_fallback_logs)

    kk_nodes = force_directed_layout(layout_nodes, edges; algorithm=:kamada_kawai, iterations=80, seed=5, extent=1.5)
    @test [node.id for node in kk_nodes] == ["a", "b", "c", "d"]
    @test all(-1.5 <= node.x <= 1.5 for node in kk_nodes)
    @test all(-1.5 <= node.y <= 1.5 for node in kk_nodes)
    @test length(Set((round(node.x, digits=6), round(node.y, digits=6)) for node in kk_nodes)) == 4

    fa2_nodes = force_directed_layout(layout_nodes, edges; algorithm=:forceatlas2, iterations=80, seed=5, extent=1.5)
    @test [node.id for node in fa2_nodes] == ["a", "b", "c", "d"]
    @test all(-1.5 <= node.x <= 1.5 for node in fa2_nodes)
    @test all(-1.5 <= node.y <= 1.5 for node in fa2_nodes)
    @test length(Set((round(node.x, digits=6), round(node.y, digits=6)) for node in fa2_nodes)) == 4

    network_spring_nodes = force_directed_layout(layout_nodes, edges; algorithm=:network_spring, iterations=40, seed=5, extent=1.5)
    @test [node.id for node in network_spring_nodes] == ["a", "b", "c", "d"]
    @test all(-1.5 <= node.x <= 1.5 for node in network_spring_nodes)
    @test all(-1.5 <= node.y <= 1.5 for node in network_spring_nodes)
    @test length(Set((round(node.x, digits=6), round(node.y, digits=6)) for node in network_spring_nodes)) == 4

    sfdp_nodes = force_directed_layout(layout_nodes, edges; algorithm=:sfdp, iterations=40, seed=5, extent=1.5)
    @test [node.id for node in sfdp_nodes] == ["a", "b", "c", "d"]
    @test all(-1.5 <= node.x <= 1.5 for node in sfdp_nodes)
    @test all(-1.5 <= node.y <= 1.5 for node in sfdp_nodes)
    @test length(Set((round(node.x, digits=6), round(node.y, digits=6)) for node in sfdp_nodes)) == 4

    circular_viz = render(layout_nodes, edges; layout=:circular)
    @test circular_viz isa SigmaGraph
    @test all(isapprox(sqrt(node.x^2 + node.y^2), 1.0; atol=1.0e-8) for node in circular_viz.nodes)

    orthogonal_viz = render(layout_nodes, edges; layout=:orthogonal, extent=1.2, layer_spacing=1.0)
    @test orthogonal_viz isa SigmaGraph
    @test all(-1.2 <= node.x <= 1.2 for node in orthogonal_viz.nodes)
    @test all(-1.2 <= node.y <= 1.2 for node in orthogonal_viz.nodes)

    spectral_viz = render(layout_nodes, edges; layout=:spectral, extent=1.2, seed=13)
    @test spectral_viz isa SigmaGraph
    @test all(-1.2 <= node.x <= 1.2 for node in spectral_viz.nodes)
    @test all(-1.2 <= node.y <= 1.2 for node in spectral_viz.nodes)

    tree_viz = render(tree_nodes, tree_edges; layout=:tree, algorithm=:layered, root="root", extent=1.2)
    @test tree_viz isa SigmaGraph
    @test tree_viz.nodes[1].y > tree_viz.nodes[2].y
    @test all(-1.2 <= node.x <= 1.2 for node in tree_viz.nodes)
    @test all(-1.2 <= node.y <= 1.2 for node in tree_viz.nodes)

    force_viz = render(
        layout_nodes,
        edges;
        layout=:force_directed,
        algorithm=:kamada_kawai,
        iterations=60,
        seed=13,
        extent=1.2,
    )
    @test force_viz isa SigmaGraph
    @test all(-1.2 <= node.x <= 1.2 for node in force_viz.nodes)
    @test all(-1.2 <= node.y <= 1.2 for node in force_viz.nodes)

    staged_layout = layout_graph(layout_nodes, edges; layout=:grid, columns=2)
    @test keys(staged_layout) == (:nodes, :edges)
    @test staged_layout.nodes isa Vector{NodeSpec}
    @test staged_layout.edges isa Vector{EdgeSpec}
    @test Set((node.x, node.y) for node in staged_layout.nodes) == Set([
        (-0.5, 0.5),
        (0.5, 0.5),
        (-0.5, -0.5),
        (0.5, -0.5),
    ])

    staged_viz = assemble_graph(staged_layout; id="staged", config=SigmaConfig(height="480px"))
    @test staged_viz isa SigmaGraph
    @test staged_viz.id == "staged"
    @test staged_viz.config.height == "480px"
    @test [node.id for node in staged_viz.nodes] == ["a", "b", "c", "d"]

    staged_parts_viz = assemble_graph(staged_layout.nodes, staged_layout.edges; id="staged-parts")
    @test staged_parts_viz isa SigmaGraph
    @test staged_parts_viz.id == "staged-parts"

    timed_layout_stage = timed_layout(layout_nodes, edges; layout=:grid, columns=2)
    @test timed_layout_stage.stage == :layout
    @test timed_layout_stage.seconds >= 0.0
    @test timed_layout_stage.result.nodes isa Vector{NodeSpec}

    timed_assemble_stage = timed_assemble(timed_layout_stage.result; id="timed-assemble")
    @test timed_assemble_stage.stage == :assemble
    @test timed_assemble_stage.seconds >= 0.0
    @test timed_assemble_stage.result isa SigmaGraph
    @test timed_assemble_stage.result.id == "timed-assemble"

    timed_render_stage = timed_render(layout_nodes, edges; layout=:grid, columns=2)
    @test timed_render_stage.stage == :render
    @test timed_render_stage.seconds >= 0.0
    @test timed_render_stage.result isa SigmaGraph

    timed_output = joinpath(mktempdir(), "timed-export.html")
    timed_export_stage = timed_export(timed_output, timed_render_stage.result)
    @test timed_export_stage.stage == :export
    @test timed_export_stage.seconds >= 0.0
    @test isfile(timed_export_stage.result)

    profiled_pipeline = profile_pipeline(
        layout_nodes,
        edges;
        layout=:grid,
        layout_kwargs=(columns=2,),
        assemble_kwargs=(id="profiled-pipeline",),
        render_kwargs=(height="460px",),
        export_path=joinpath(mktempdir(), "profiled-pipeline.html"),
    )
    @test profiled_pipeline.timings[:layout] >= 0.0
    @test profiled_pipeline.timings[:assemble] >= 0.0
    @test profiled_pipeline.timings[:render] >= 0.0
    @test profiled_pipeline.timings[:export] >= 0.0
    @test profiled_pipeline.assemble.result.id == "profiled-pipeline"
    @test profiled_pipeline.render.result.config.height == "460px"
    @test isfile(profiled_pipeline.export_stage.result)

    staged_profiled_viz = assemble_graph(staged_layout; id="staged-profiled", profile=:large)
    @test staged_profiled_viz.config.hide_edges_on_move == true
    @test staged_profiled_viz.config.label_density == 0.35

    staged_profiled_custom = assemble_graph(
        staged_layout;
        id="staged-profiled-custom",
        profile=:dense,
        config=SigmaConfig(height="460px", background="#f8fafc"),
    )
    @test staged_profiled_custom.config.height == "460px"
    @test staged_profiled_custom.config.background == "#f8fafc"
    @test staged_profiled_custom.config.hide_edges_on_move == true

    custom_viz = render(layout_nodes, edges; layout=(nodes, edges; shift=0.0) -> [
        NodeSpec(node.id; x=index + shift, y=-index, size=node.size, label=node.label, color=node.color, attributes=node.attributes)
        for (index, node) in pairs(nodes)
    ], shift=3.0)
    @test [node.x for node in custom_viz.nodes] == [4.0, 5.0, 6.0, 7.0]
    @test [node.y for node in custom_viz.nodes] == [-1.0, -2.0, -3.0, -4.0]

    graph_input = SimpleGraph(4)
    add_edge!(graph_input, 1, 2)
    add_edge!(graph_input, 2, 3)
    add_edge!(graph_input, 3, 4)

    graph_viz = render(graph_input; layout=:circular)
    @test graph_viz isa SigmaGraph
    @test [node.id for node in graph_viz.nodes] == ["1", "2", "3", "4"]
    @test Set((edge.source, edge.target) for edge in graph_viz.edges) == Set([("1", "2"), ("2", "3"), ("3", "4")])
    @test recommend_profile(graph_input) == :default

    profiled_render = render(layout_nodes, edges; profile=:large)
    @test profiled_render.config.hide_edges_on_move == true
    @test profiled_render.config.label_density == 0.35

    @test recommend_profile(layout_nodes, edges) == :default

    dense_profile_nodes = [(id="n$(index)",) for index in 1:600]
    dense_profile_edges = [(source="n$(index)", target="n$(index + 1)") for index in 1:599]
    @test recommend_profile(dense_profile_nodes, dense_profile_edges) == :dense
    auto_profiled_dense = render(dense_profile_nodes, dense_profile_edges; profile=:auto)
    @test auto_profiled_dense.config.hide_edges_on_move == true
    @test auto_profiled_dense.config.label_density == 0.6

    large_profile_nodes = [(id="m$(index)",) for index in 1:1_600]
    large_profile_edges = [(source="m$(index)", target="m$(index + 1)") for index in 1:1_599]
    @test recommend_profile(large_profile_nodes, large_profile_edges) == :large
    auto_profiled_large = graph(large_profile_nodes, large_profile_edges; profile=:auto)
    @test auto_profiled_large.config.hide_edges_on_move == true
    @test auto_profiled_large.config.label_density == 0.35

    overridden_profiled_render = render(layout_nodes, edges; profile=:large, label_density=0.9)
    @test overridden_profiled_render.config.label_density == 0.9

    profiled_graph = graph(layout_nodes, edges; profile=:dense)
    @test profiled_graph.config.hide_edges_on_move == true
    @test profiled_graph.config.label_density == 0.6

    mapped_graph = graph(
        graph_input;
        node_mapper=vertex -> (id="v$(vertex)", label="Node $(vertex)", size=vertex + 0.5, color=vertex % 2 == 0 ? "#2563eb" : "#059669"),
        edge_mapper=edge -> (source="v$(src(edge))", target="v$(dst(edge))", size=0.4, color="#94a3b8", label="$(src(edge))->$(dst(edge))"),
        layout=:grid,
        columns=2,
    )
    @test mapped_graph isa SigmaGraph
    @test [node.id for node in mapped_graph.nodes] == ["v1", "v2", "v3", "v4"]
    @test mapped_graph.nodes[2].label == "Node 2"
    @test mapped_graph.nodes[4].size == 4.5
    @test all(edge.label !== nothing for edge in mapped_graph.edges)
    @test Set((node.x, node.y) for node in mapped_graph.nodes) == Set([
        (-0.5, 0.5),
        (0.5, 0.5),
        (-0.5, -0.5),
        (0.5, -0.5),
    ])

    vertex_attributes = Dict(
        1 => (label="Alpha", color="#ef4444", size=2.0, attributes=(group="g1", rank=1)),
        2 => Dict(:label => "Beta", :size => 1.6, :attributes => Dict("group" => "g1")),
        3 => (name="Gamma", weight=1.4),
    )
    edge_attributes = Dict(
        (1, 2) => (label="edge-12", color="#94a3b8", size=0.8, attributes=(kind="path",)),
        "2=>3" => Dict("label" => "edge-23", "size" => 0.7),
        (4, 3) => (label="edge-34-reversed", color="#64748b"),
    )
    bridged_graph = graph(
        graph_input;
        node_mapper=vertex_attribute_mapper(vertex_attributes; id_mapper=vertex -> "attr$(vertex)"),
        edge_mapper=edge_attribute_mapper(edge_attributes; source_mapper=src -> "attr$(src)", target_mapper=dst -> "attr$(dst)"),
        layout=:grid,
        columns=2,
    )
    @test [node.id for node in bridged_graph.nodes] == ["attr1", "attr2", "attr3", "attr4"]
    @test bridged_graph.nodes[1].label == "Alpha"
    @test bridged_graph.nodes[1].attributes["group"] == "g1"
    @test bridged_graph.nodes[3].label == "Gamma"
    @test bridged_graph.edges[1].label == "edge-12"
    @test bridged_graph.edges[1].attributes["kind"] == "path"
    @test any(edge.label == "edge-34-reversed" for edge in bridged_graph.edges)

    staged_graph_input = layout_graph(
        graph_input;
        layout=:grid,
        node_mapper=vertex -> (id="g$(vertex)", label="Graph $(vertex)"),
        edge_mapper=edge -> (source="g$(src(edge))", target="g$(dst(edge))"),
        columns=2,
    )
    @test [node.id for node in staged_graph_input.nodes] == ["g1", "g2", "g3", "g4"]
    @test all(startswith(edge.source, "g") for edge in staged_graph_input.edges)

    interaction_state = InteractionState()
    @test selected_node(interaction_state) === nothing
    @test hovered_node(interaction_state) === nothing
    @test isempty(selected_neighbors(interaction_state))
    @test isempty(interaction_events(interaction_state))
    @test interaction_state.connected == false

    bridge = LargeGraphs._interaction_bridge(interaction_state)
    @test bridge["targetName"] == "largegraphs_events"
    @test bridge["sessionId"] == interaction_state.id

    LargeGraphs._apply_interaction_event!(interaction_state, Dict("eventType" => "connected", "timestamp" => 1.0))
    @test interaction_state.connected == true

    LargeGraphs._apply_interaction_event!(interaction_state, Dict("eventType" => "hover", "nodeId" => "b", "neighborIds" => ["a", "c"], "timestamp" => 2.0))
    @test hovered_node(interaction_state) == "b"
    @test interaction_events(interaction_state)[end].event_type == :hover

    LargeGraphs._apply_interaction_event!(interaction_state, Dict("eventType" => "select", "nodeId" => "b", "neighborIds" => ["a", "c"], "timestamp" => 3.0))
    @test selected_node(interaction_state) == "b"
    @test selected_neighbors(interaction_state) == ["a", "c"]

    LargeGraphs._apply_interaction_event!(interaction_state, Dict("eventType" => "leave", "nodeId" => "b", "timestamp" => 4.0))
    @test hovered_node(interaction_state) === nothing

    LargeGraphs._apply_interaction_event!(interaction_state, Dict("eventType" => "clear_selection", "timestamp" => 5.0))
    @test selected_node(interaction_state) === nothing
    @test isempty(selected_neighbors(interaction_state))

    clear!(interaction_state)
    @test isempty(interaction_events(interaction_state))

    interactive_viz = render(layout_nodes, edges; interaction_state=InteractionState(), layout=:grid, columns=2)
    @test interactive_viz.interaction["enableSelection"] == true
    @test interactive_viz.interaction["enableTooltips"] == true
    @test interactive_viz.interaction["highlightNeighbors"] == true
    @test interactive_viz.interaction["bridge"]["targetName"] == "largegraphs_events"

    @test_throws "Unsupported force-directed algorithm" force_directed_layout(layout_nodes, edges; algorithm=:unknown)
    @test_throws "Unsupported force-directed backend" force_directed_layout(layout_nodes, edges; algorithm=:fruchterman_reingold, backend=:quantum)
    @test_throws "GPU backend currently supports only :fruchterman_reingold" force_directed_layout(layout_nodes, edges; algorithm=:sfdp, backend=:gpu)
    @test_throws "Unsupported tree layout algorithm" tree_layout(tree_nodes, tree_edges; algorithm=:unknown)
    @test_throws "Unknown tree root" tree_layout(tree_nodes, tree_edges; root="missing")
    @test_throws "Edges reference node ids that are missing from the node list" render([(id="1",)], [(source="1", target="2")])
    @test_throws "Duplicate node ids are not supported" render([(id="1",), (id="1",)], [(source="1", target="1")])

    payload = LargeGraphs._graph_payload(viz)
    @test payload["nodes"][1]["x"] == 0.0
    @test payload["nodes"][1]["y"] == 0.0
    @test payload["nodes"][2]["x"] == 1.0
    @test payload["nodes"][2]["y"] == 1.0

    quantized_viz = render(
        [(id="q", x=0.123456789, y=-0.987654321)],
        EdgeSpec[];
        id="quantized",
    )
    quantized_payload = LargeGraphs._graph_payload(quantized_viz)
    @test quantized_payload["nodes"][1]["x"] != 0.123456789
    @test quantized_payload["nodes"][1]["y"] != -0.987654321
    @test isapprox(quantized_payload["nodes"][1]["x"], 0.123456789; atol=1.0e-4)
    @test isapprox(quantized_payload["nodes"][1]["y"], -0.987654321; atol=1.0e-4)

    html = sprint(show, MIME"text/html"(), viz)
    @test occursin("large-graphs-jl-root", html)
    @test occursin("window.LargeGraphs.render", html)
    @test occursin("void window.LargeGraphs.render", html)
    runtime_core = read(joinpath(pkgdir(LargeGraphs), "assets", "runtime-core.js"), String)
    sigma_viewer = read(joinpath(pkgdir(LargeGraphs), "assets", "sigma-viewer.js"), String)
    webgpu_viewer = read(joinpath(pkgdir(LargeGraphs), "assets", "webgpu-viewer.js"), String)
    @test occursin("Loading Sigma.js", sigma_viewer)
    @test occursin("root.__largeGraphsJlRenderToken", runtime_core)
    @test occursin("sigma.kill()", sigma_viewer)
    @test occursin("defaultMaxActiveViews = 4", runtime_core)
    @test occursin("Graph paused to keep the notebook responsive", runtime_core)
    @test occursin("window.LargeGraphsMaxActiveViews", runtime_core)
    @test occursin("Paused Preview", runtime_core)
    @test occursin("Reactivate graph", runtime_core)
    @test occursin("drawFallbackPreview", runtime_core)
    @test occursin("createPreview(root, stage)", runtime_core)
    @test occursin("aria-label\", \"Fit view\"", runtime_core)
    @test occursin("Lock camera", runtime_core)
    @test occursin("Unlock camera", runtime_core)
    @test occursin("toggleCameraLock", runtime_core)
    @test occursin("new_comm", runtime_core)
    @test occursin("largegraphs:interaction", runtime_core)
    @test occursin("camera.animate", sigma_viewer)
    @test occursin("setCustomBBox", sigma_viewer)
    @test occursin("ratio: 1", sigma_viewer)
    @test occursin("enterNode", sigma_viewer)
    @test occursin("clickNode", sigma_viewer)
    @test occursin("Loading WebGPU renderer", webgpu_viewer)
    @test occursin("preference: \"webgpu\"", webgpu_viewer)
    @test occursin("enableTooltips", html)
    @test occursin("highlightNeighbors", html)

    precision_viz = render(
        [(id="p", x=0.333333333333, y=0.666666666667, attributes=(weight=1 / 3, nested=Dict("score" => 2 / 3)))],
        [(source="p", target="p", size=1 / 3, attributes=(strength=2 / 3,))];
        id="precision",
        camera_ratio=1 / 3,
        label_density=2 / 3,
    )
    precision_payload = LargeGraphs._graph_payload(precision_viz)
    @test !haskey(precision_payload["nodes"][1], "size")
    @test !haskey(precision_payload["config"], "background")
    @test precision_payload["nodes"][1]["x"] == 0.333313
    @test precision_payload["nodes"][1]["y"] == 0.666687
    @test precision_payload["nodes"][1]["weight"] == 0.333333
    @test precision_payload["nodes"][1]["nested"]["score"] == 0.666667
    @test precision_payload["edges"][1]["size"] == 0.333333
    @test precision_payload["edges"][1]["strength"] == 0.666667
    @test precision_payload["config"]["cameraRatio"] == 0.333333
    @test precision_payload["config"]["labelDensity"] == 0.666667

    escaped_viz = render(
        [(id="unsafe\"id", x=0.0, y=0.0, label="</script><script>alert(1)</script>")],
        EdgeSpec[];
        id="unsafe\"id",
    )
    escaped_html = sprint(show, MIME"text/html"(), escaped_viz)
    @test occursin("unsafe&quot;id", escaped_html)
    @test occursin("<\\/script><script>alert(1)<\\/script>", escaped_html)
    @test !occursin("</script><script>alert(1)</script>", escaped_html)
    @test occursin("""window.LargeGraphs.render("unsafe\\\"id")""", escaped_html)

    webgpu_viz = render(positioned_nodes, [(source="a", target="b", color="#94a3b8")]; runtime=:webgpu)
    @test webgpu_viz.runtime === :webgpu
    webgpu_html = sprint(show, MIME"text/html"(), webgpu_viz)
    @test occursin("window.LargeGraphsWebGPU.render", webgpu_html)
    @test occursin("window.LargeGraphsRuntimeCore", webgpu_html)

    sigma_viz = render(positioned_nodes, [(source="a", target="b", color="#94a3b8")]; runtime=:sigma)
    @test sigma_viz.runtime === :sigma
    sigma_html = sprint(show, MIME"text/html"(), sigma_viz)
    @test occursin("window.LargeGraphs.render", sigma_html)
    @test occursin("window.LargeGraphsRuntimeCore", sigma_html)

    default_export_viz = render(positioned_nodes, [(source="a", target="b", color="#94a3b8")])
    @test default_export_viz.runtime === :auto

    tempdir = mktempdir()
    output = joinpath(tempdir, "graph.html")
    savehtml(output, default_export_viz; self_contained=true)
    exported = read(output, String)
    @test occursin("<!doctype html>", exported)
    @test occursin("large-graphs-jl-root", exported)
    @test occursin("window.LargeGraphsOffline.render", exported)
    @test occursin("normalizePayload", read(joinpath(pkgdir(LargeGraphs), "assets", "offline-viewer.js"), String))
    @test !occursin("cdn.jsdelivr.net", exported)

    output_sigma = joinpath(tempdir, "graph-sigma.html")
    savehtml(output_sigma, positioned_nodes, [(source="a", target="b", color="#94a3b8")]; self_contained=false, height="480px")
    exported_sigma = read(output_sigma, String)
    @test occursin("window.LargeGraphs.render", exported_sigma)
    @test occursin("cdn.jsdelivr.net", exported_sigma)

    output_explicit_sigma = joinpath(tempdir, "graph-explicit-sigma.html")
    savehtml(output_explicit_sigma, sigma_viz; self_contained=true)
    exported_explicit_sigma = read(output_explicit_sigma, String)
    @test occursin("window.LargeGraphs.render", exported_explicit_sigma)
    @test occursin("cdn.jsdelivr.net", exported_explicit_sigma)

    output_webgpu = joinpath(tempdir, "graph-webgpu.html")
    savehtml(output_webgpu, webgpu_viz; self_contained=true)
    exported_webgpu = read(output_webgpu, String)
    @test occursin("window.LargeGraphsWebGPU.render", exported_webgpu)
    @test !occursin("cdn.jsdelivr.net/npm/pixi.js", exported_webgpu)

    output_explicit_webgpu = joinpath(tempdir, "graph-explicit-webgpu.html")
    savehtml(output_explicit_webgpu, positioned_nodes, [(source="a", target="b", color="#94a3b8")]; runtime=:webgpu, self_contained=false, height="480px")
    exported_explicit_webgpu = read(output_explicit_webgpu, String)
    @test occursin("window.LargeGraphsWebGPU.render", exported_explicit_webgpu)
    @test !occursin("cdn.jsdelivr.net/npm/pixi.js", exported_explicit_webgpu)
end

@testset "SFDP synchronous force updates" begin
    g = path_graph(150)
    function place(method; iterations=8)
        layout_graph(g; layout=:force_directed, algorithm=:sfdp,
            sfdp_method=method, seed=27, iterations, extent=2.0).nodes
    end
    xy(nodes) = [(p.x, p.y) for p in nodes]
    nl = LargeGraphs.NetworkLayout
    initial = first(nl.LayoutIterator(nl.SFDP(seed=27, iterations=1), g))
    direct = place(:direct; iterations=1)
    @test xy(direct) == xy(LargeGraphs._points_to_nodes(direct, initial; extent=2.0))
    @test xy(place(:networklayout; iterations=1)) ==
          xy(LargeGraphs._points_to_nodes(direct, nl.SFDP(seed=27, iterations=1)(g); extent=2.0))
    @test xy(place(:auto)) == xy(place(:direct))
    @test all(p -> max(abs(p.x), abs(p.y)) <= 2.0, place(:direct))
    @test_throws ArgumentError place(:unknown)

    xs, ys = [0., 3., 0.], [0., 0., 4.]
    dx, dy, energy = similar(xs), similar(ys), similar(xs)
    LargeGraphs._sfdp_sweep!(xs, ys, dx, dy, energy, path_graph(3), 0.5, 0.2, 1.0)
    @test energy[1] ≈ 9^2 + 0.05^2
    @test dx[1] ≈ 4.5 / sqrt(energy[1])
    @test dy[1] ≈ -0.025 / sqrt(energy[1])
    @test xs == [0., 3., 0.] && ys == [0., 0., 4.]
end

@testset "SFDP near and distant cells" begin
    n = 1600
    g = path_graph(n)
    xs = [sin(i * 0.13) for i in 1:n]
    ys = [cos(i * 0.07) for i in 1:n]
    grid = LargeGraphs._sfdp_grid(n)
    direct = (zeros(n), zeros(n), zeros(n))
    approx = (zeros(n), zeros(n), zeros(n))
    LargeGraphs._sfdp_sweep!(xs, ys, direct..., g, 0.1, 0.2, 1.0)
    LargeGraphs._grid_sweep!(grid, xs, ys, approx..., g, 0.1, 0.2, 1.0)
    @test sort(grid.order) == collect(1:n)
    @test sum(grid.mass) == n
    @test grid.offsets[1] == 1 && grid.offsets[end] == n + 1
    @test all(isfinite, approx[3])
    @test sum(hypot.(approx[1] .- direct[1], approx[2] .- direct[2])) / n < 0.003

    fill!(xs, 0.0)
    fill!(ys, 0.0)
    LargeGraphs._grid_sweep!(grid, xs, ys, approx..., g, 0.1, 0.2, 1.0)
    @test all(iszero, approx[3])
    @test length(grid.active) == 1

    function solve(method)
        data = layout_graph(g; layout=:force_directed, algorithm=:sfdp, sfdp_method=method,
            iterations=12, seed=21, C=0.4, K=1.5, extent=3.0)
        [(p.x, p.y) for p in data.nodes]
    end
    result = solve(:auto)
    @test result == solve(:grid)
    @test all(p -> max(abs(p[1]), abs(p[2])) <= 3.0, result)
    @test length(unique(result)) == n
end

@testset "Typed HTML payload" begin
    a = NodeSpec("α"; x=1/3, label="", color="")
    b = NodeSpec("b"; size=1/3, label="</script>", color="#ffeedd")
    e = EdgeSpec("α","b"; size=0.25, id="e1", label="edge")
    graph = assemble_graph([a,b], [e])
    for attributes in (false, true)
        if attributes
            a.attributes["x"] = 42
            e.attributes["nested"] = (score=1/3,)
        end
        html = sprint(show, MIME"text/html"(), graph)
        json = match(r"<script type=\"application/json\"[^>]*>(.*?)</script>"s, html).captures[1]
        decoded = LargeGraphs.JSON3.read(json, Dict{String,Any})
        @test decoded == LargeGraphs._graph_payload(graph)
        @test decoded["nodes"][1]["label"] == ""
        @test decoded["nodes"][2]["label"] == "</script>"
        @test !haskey(decoded["nodes"][1], "size")
        @test decoded["edges"][1]["key"] == "e1"
    end
end

@testset "Attribute ownership" begin
    attrs = Dict{String, Any}("weight" => 5)
    a = NodeSpec("a"; attributes=attrs)
    b = NodeSpec("b")
    e = EdgeSpec("a","b"; attributes=attrs)
    positioned = grid_layout([a,b])
    positioned[1].attributes["weight"] = 7
    e.attributes["weight"] = 8
    @test attrs["weight"] == a.attributes["weight"] == 5
    @test b.attributes !== NodeSpec("c").attributes
    @test NodeSpec("x"; attributes=(group=1,)).attributes == Dict("group"=>1)
    nodes = [a,b]
    edges = [e]
    graph = assemble_graph(nodes, edges)
    @test graph.nodes !== nodes && graph.edges !== edges
end

@testset "Packed offline graph" begin
    g = path_graph(3)
    pos = [(1.0,0.0),(2.0,3.0),(3.0,0.0)]
    view = packed_graph(g, pos; colors=["#112233","#abcdEF","#001122"])
    live = packed_graph(g, pos; simulation=true)
    @test live.simulation && !view.simulation
    @test occursin("const force64", repr(MIME"text/html"(),live))
    @test !occursin("const force64", repr(MIME"text/html"(),view))
    @test view.xy == Float32[1,0,2,3,3,0]
    @test view.links == UInt32[0,1,1,2]
    @test view.colors == UInt32[0x112233,0xabcdef,0x001122]
    html = repr(MIME"text/html"(),view)
    @test occursin("window.LargeGraphsOffline.renderPacked(",html)
    @test occursin("AAAAAAEAAAABAAAAAgAAAA==",html)
    @test !occursin("cdn.jsdelivr.net",html)
    mktempdir() do dir
        path = joinpath(dir,"packed.html")
        @test savehtml(path,view)==path
        @test startswith(read(path,String),"<!doctype html>")
    end
    @test_throws ArgumentError packed_graph(g,pos; node_color="red")
    @test_throws ArgumentError packed_graph(g,pos; size=0)
    @test_throws DimensionMismatch packed_graph(g,pos; colors=["#112233"])
    @test_throws DimensionMismatch packed_graph(g,pos[1:2])
    @test_throws ArgumentError packed_graph(g,[(NaN,0),pos[2],pos[3]])
    @test isempty(packed_graph(SimpleGraph(1),[(0,0)]).links)
end

@testset "Direct SFDP coordinates" begin
    @test isempty(sfdp_positions(SimpleGraph(0)))
    @test sfdp_positions(SimpleGraph(1)) == [(0.0, 0.0)]
    for (n, method) in ((17, :auto), (170, :direct), (1501, :auto), (170, :grid))
        g = path_graph(n)
        before = copy(g)
        options = (; iterations=6, seed=156, extent=3.0, sfdp_method=method)
        points = sfdp_positions(g; options...)
        ref = layout_graph(g; layout=:force_directed, algorithm=:sfdp, options...)
        @test points == [(p.x,p.y) for p in ref.nodes]
        @test g == before
        @test packed_graph(g, points).xy == Float32[x for p in points for x in p]
    end
    @test_throws ArgumentError sfdp_positions(path_graph(5); sfdp_method=:bad)
end
