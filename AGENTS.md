# Website

Source and build for [kieranpotts.com](https://kieranpotts.com). This is a
static site built with [Antora](https://antora.org) from
[AsciiDoc](https://asciidoc.org) sources.

The build aggregates the homepage defined in this repository with the essays,
digital garden, and bookmarks defined in other repositories in this workspace,
and pulled in at build time. The build applies a custom UI theme and custom
AsciiDoc block converters, both maintained in this repository.

> [!IMPORTANT]
> The capitalized words REQUIRED, MUST, MUST NOT, RECOMMENDED, SHOULD,
> SHOULD NOT, OPTIONAL, and MAY are to be interpreted as described in
> [IETF RFC 2119](https://www.ietf.org/rfc/rfc2119.txt).

## Tech stack

- **Node.js**, installed by [**mise**](https://mise.jdx.dev), which reads
  `.nvmrc` that defines the Node.js version.

- **Antora** for content aggregation + site generation.

- **Asciidoctor.js**, which is extended with custom block converters defined in
  `src/lib/asciidoc/`.

- A custom **Antora UI theme**, defined in `src/ui/`. Includes Handlebars
  layouts, PostCSS-built CSS, minified JS, web fonts — all built by **Gulp**.

- **Stylelint** for the theme's CSS.

## Project structure

- **`src/content/`** — AsciiDoc content for this site (the "ROOT" Antora
  component).

- **`src/static/`** — Supplemental files that are published to the site root,
  eg. Netlify `_redirects` and `_headers` files, plus `robots.txt`,
  `favicon.ico`, and `.xsl` stylesheets for the news feeds. See
  `./src/static/ui.yml`.

- **`src/ui/`** — The custom Antora UI theme. Built by `gulpfile.js` into
  `src/ui/dist/`, which is Git-ignored. `src/ui/preview/` is a standalone
  showcase for previewing the theme without building the whole site. See
  `src/ui/README.md`.

- **`src/lib/asciidoc/`** — Custom AsciiDoc block converters that emit semantic
  HTML — `<figure>`, `<blockquote>`, etc. — and wired in via the Antora
  playbooks' `asciidoc.extensions` config.

- **`src/lib/feeds/`** — Antora extension that generates the RSS/Atom/JSON feeds
  from the aggregated essays at build time.

- **`src/lib/static-files/`** — Antora extension that publishes files from a
  component's `modules/ROOT/static/` directory verbatim at the component's URL
  path, eg. standards' `static/002/AGENTS.md` at `/standards/002/AGENTS.md`.

- **`site-dev.yml`**, **`site-ci.yml`** — Antora playbooks for local
  development and production. Netlify and CI use `.site-ci.yml`.

- **`gulpfile.js`** — Builds the `src/ui/` theme. Runs automatically before
  Antora.

- **`run/`** — Wrapper scripts for the build tasks. Each runs `npm` under the
  pinned Node.js version, via `mise exec`.

- **`docs/`** — Design notes and architecture decisions.

- **`.github/workflows/`** — CI and automation.

  - `verify-build.yaml` builds, validates, and link-checks the site on every
    change to `latest/dev`.

  - `netlify-build.yaml` triggers a nightly Netlify rebuild via a build hook to
    pull in new sub-repository content. Requires the `NETLIFY_BUILD_HOOK`
    secret to be set up correctly.

  - `validate-commit-messages.yaml` validates commit-message format on
    every push.

  - `sync-labels.yaml` syncs issue labels nightly from `kieranpotts/.github`.

## Tools

- **`make install`** — Install the pinned Node.js and the `npm` dependencies.
  Run it first, on a new machine or devcontainer, and again after `.nvmrc` or
  `package.json` changes.

- **`make build`** — Build the site into `public/` (dev playbook). Builds the UI
  theme first.

- **`make clean`** — Remove build output and caches.

- **`make watch`** — Watch sources and rebuild, without serving.

- **`make preview`** — Watch sources and rebuild, served at `:8080`.

- **`make serve`** — Serve the already-built site at `:8080`.

- **`make preview-ui`** — Build the theme's standalone showcase into `www/`.

- **`make preview-ui-serve`** — Build the showcase and serve it at `:8081`.

- **`make lint`** — Build with `--log-failure-level=warn` (fails on broken
  xrefs etc.).

- **`make lint-css`** — Lint the theme stylesheets.

- **`make linkcheck`** — Crawl the built site for broken internal links. Run
  `make build` first.

- **`make version`** — Tag a release point. Interactive. Moves the
  `CHANGELOG.md` "Unreleased" entries under the new version, commits, and
  creates an annotated tag, without pushing.

The following have no `make` target. Run them directly under the pinned Node.js
version.

- **`mise exec -- npm run build:ci`** — Build against the production playbook
  (used by Netlify/CI).

- **`mise exec -- npm run lint:ci`** — Lint against the production playbook.

- **`mise exec -- npm run bundle:ui`** — Build the UI theme into
  `src/ui/dist/`.

- **`make format`** — Format the Markdown files, in place. To format only some
  files, run `./run/format <file>...` directly.

## Rules

- This working tree is a Git worktree, which Antora's aggregator (which uses
  isomorphic-git internally) cannot read directly. Local dev (`site-dev.yml`)
  therefore reads the sibling bare repo (`../.bare`) on `latest/dev`, so local
  builds reflect only committed content on the default branch. The theme
  showcase works around the same limitation by snapshotting `src/ui/preview/`
  into a throwaway `tmp` repo.

- The UI bundle MUST contain `ui.yml` at its root. Antora rejects a bundle
  without it. It is at `src/ui/ui.yml` and copied into `src/ui/dist/`.

- The essays/garden/bookmarks are submodules and cannot be read as local
  content sources. They are referenced by public remote URL in the playbooks,
  so changes there must be pushed to their published branches before they
  appear here.

- Agents SHOULD use `tmp/` at the repository root as their scratchpad. Create
  the directory as needed. Git ignores its contents.

## References

The following technical standards (TS) govern this project. Fetch and ingest
the relevant standards as-and-when required for the task at hand.

- [**TS-28: AsciiDoc**](https://kieranpotts.com/standards/028/AGENTS.md)
- [**TS-38: Node.js Applications**](https://kieranpotts.com/standards/038/AGENTS.md)
- [**TS-36: ECMAScript (JavaScript/TypeScript)**](https://kieranpotts.com/standards/036/AGENTS.md)
- [**TS-25: Technical Documentation**](https://kieranpotts.com/standards/025/AGENTS.md)
- [**TS-9: Version Control**](https://kieranpotts.com/standards/009/AGENTS.md)
