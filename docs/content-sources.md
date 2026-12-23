# 📚 Content sources

The site aggregates five content sources at build time. The blog, standards,
garden, and bookmarks are public repositories referenced by URL in the playbooks.

| Source         | Repository                                                        | Branch       | Published under |
|----------------|-------------------------------------------------------------------|--------------|-----------------|
| Home / about   | This repo                                                         | `HEAD`       | `/`             |
| Blog           | [kieranpotts/essays](https://github.com/kieranpotts/essays)       | `latest/dev` | `/essays/`      |
| Standards      | [kieranpotts/standards](https://github.com/kieranpotts/standards) | `latest/dev` | `/standards/`   |
| Digital Garden | [kieranpotts/garden](https://github.com/kieranpotts/garden)       | `latest/dev` | `/garden/`      |
| Bookmarks      | [kieranpotts/bookmarks](https://github.com/kieranpotts/bookmarks) | `latest/dev` | `/bookmarks/`   |

Files under a source's `modules/ROOT/static/` directory are published verbatim
at the component's URL path by the `src/lib/static-files/` extension. The
standards use this to publish agent editions at `/standards/<NNN>/AGENTS.md`.

The look and feel comes from a custom Antora UI theme built in-repo from
`src/ui/`.

Custom AsciiDoc converters are defined in `src/lib/asciidoc/` and evolve
alongside the theme. They override Antora's default markup for certain
AsciiDoc blocks.
