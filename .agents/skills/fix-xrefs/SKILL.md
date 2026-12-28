---
name: fix-xrefs
description: >-
  Find and repair broken cross-references within and between the Antora
  components that are aggregated into this website. Use this skill when the
  user says something like "fix cross-references", "check links",
  "check for valid cross-references", or "a link into <component> is broken".
compatibility: >-
  requires Read, Write, Edit, Glob, Grep,
  Bash (git, npm, antora)
license: CC0-1.0
---

# Fix cross-references

Find and repair broken cross-references, both _within_ one Antora component of
this website and _between_ components. Fix only what is demonstrably broken.
Leave anything you can't resolve with certainty untouched, and report it.

## Parameters

Infer the inputs from the conversation, working directory, and environment.
Ask the user if a required input is missing or ambiguous.

- **Scope (OPTIONAL)** — One component: `website`, `essays`, `standards`,
  `garden`, or `bookmarks`. Defaults to all of them. For each in-scope
  component, scan every `.adoc` file under its `modules/` tree.

## Success criteria

- Every in-scope reference MUST either resolve to a page, partial, or index
  entry, verified against the target component's own content, or be listed in
  the report as unresolved.

- A reference you can't resolve with certainty (eg. its target component has
  no local checkout) MUST NOT be changed.

- A reference that already resolved MUST come out byte-identical.

- The AsciiDoc content around a fixed reference MUST otherwise be unchanged.

- Each fix MUST be applied in the reference's owning repository, and MUST NOT
  be committed.

## Step-by-step instructions

1.  Build the component registry from `content.sources` in `site-ci.yml`. For
    the local `.` source, the name comes from `src/content/antora.yml`. For each
    remote `https://github.com/kieranpotts/<repo>.git` source, the name comes
    from `<start_path>/antora.yml` in that repo (`start_path` is `src`).

    Resolve each remote component to a local checkout by matching `<repo>`
    against this session's other working directories (siblings of this repo,
    at `.../kieranpotts/<repo>/default`). If there's no match, or its
    `antora.yml` `name:` disagrees, mark the component _unavailable_ in the
    registry — don't try to verify references into it.

2.  Check for uncommitted work. The build in the next step reads committed
    `latest/dev`, not working-tree edits. Run `git -C <worktree> status --short`
    in every in-scope repo. If any `.adoc` file is dirty, the build won't
    reflect those edits, so include that gap in your report.

3.  Detect failures with an Antora build. This is the authoritative method.
    Antora resolves every `xref:`/`include::` against the aggregated content
    catalog and logs a warning for anything it can't resolve, which is far more
    reliable than walking files by hand. Antora owns the slug algorithm and
    anchor resolution — don't reimplement this.

    - Run the build with `--log-failure-level=warn`. Unresolved `xref:` targets
      and failed `include::` directives will be surfaced at the _warn_ level
      and fail the build. The exit code and warn-level lines are the failure
      list.

    - Antora cannot read this repo's working tree directly, because it's a Git
      worktree where `.git` is a pointer file, not a directory. Also, the Antora
      playbooks fetch the four sub-repos from GitHub, which needs network. So,
      to validate offline, write a throwaway playbook that points _every_ source
      at its local bare repo on `latest/dev`. `site-dev.yml` already does this
      for the website's own `../.bare`. Copy `site-dev.yml`, and replace its
      content sources with these:

      ```yaml
      content:
        sources:
          - url: ../.bare            # website (ROOT)
            branches: latest/dev
            start_path: src/content
          - url: ../../essays/.bare
            branches: latest/dev
            start_path: src
          - url: ../../standards/.bare
            branches: latest/dev
            start_path: src
          - url: ../../garden/.bare
            branches: latest/dev
            start_path: src
          - url: ../../bookmarks/.bare
            branches: latest/dev
            start_path: src
      ```

      Confirm each `../../<repo>/.bare` exists and has `latest/dev` before
      building.

      Delete the throwaway playbook and output when done.

    - The UI bundle must exist (`src/ui/dist/ui.yml`). Run `npm run bundle:ui`
      first if it doesn't.

    - Ignore _info_ level `"possible invalid reference: ..."` lines in the
      verbose log. These are just Asciidoctor pre-processing noise, not Antora's
      unresolved-xref warnings (which are at _warn_ level).

4.  Fall back to a manual check only if a build is impossible. For each in-scope
    component, find every `xref:` and `include::` target in its `.adoc` files
    and resolve each. Check cross-component `xref:` against the target
    component's `modules/<module>/pages/` (`partial$` under `partials/`). Check
    same-component refs within the component's own content. This is best-effort
    and error-prone — prefer the build.

5.  Fix only what failed validation. Fix only the cross-reference itself, not
    the linking text, title, or TS-* number. Never convert an `xref:` to a
    `link:`, or the reverse. Write the fix into the file in its _owning_
    repository, which may not be this one. Do not commit it.

6.  Report your fixes, grouped by repository then file, followed by every
    unresolved reference and why (including ones left alone because their
    component has no local checkout, and any committed/working-tree gap you
    couldn't close).

## Rules

- You MUST NOT invent a component or module name. A `component:module:file`
  reference naming something outside the registry is either external content
  (leave it) or a typo (report it) — don't guess which.

- You MUST NOT touch a reference that already resolves.

- An `xref:` slug MUST be recalculated from the target page's _current_
  title, never copied from a stale one. Titles can change without warning.

- You MUST NOT guess. A reference with more than one plausible target, or
  whose target component has no checkout, stays untouched and gets reported.

## Edge cases

- If a reference targets something outside this site entirely (other standards
  bodies, vendor docs, RFCs — anything not naming one of the five components),
  then leave it alone, even if the syntax looks wrong (eg. an `xref:` that
  should be a `link:`). Report it, don't silently convert it.

- If a cross-component reference names a module other than `ROOT`, then check it
  against the target component's real `modules/` tree. No component currently
  defines a second module, but don't assume either way.
