using Documenter
using Tenra

makedocs(
    sitename = "Tenra.jl",
    modules = [Tenra],
    format = Documenter.HTML(prettyurls = get(ENV, "CI", "false") == "true"),
    pages = [
        "Home" => "index.md",
        "Alpha Status" => "alpha-status.md",
        "Validation" => "validation.md",
        "Pipeline Guide" => "pipeline.md",
        "Choose a Layout" => "layout-guide.md",
        "API Reference" => "api.md",
        "Notebook Guide" => "notebooks.md",
        "Troubleshooting" => "troubleshooting.md",
    ],
)

deploydocs(
    repo = "github.com/HarryLuUMN/tenra.jl.git",
    devbranch = "master",
)
