# Fix cross-references

Scans this website's Antora components for broken cross-references (including
cross-references between components) and repairs them.

The agent is instructed not to repair anything that's ambiguous. For example, a
reference whose target component has no local checkout to verify against, or
that has more than one plausible target, is reported as unresolved.

## Interactivity

This skill is interactive, but rarely needs you. The agent asks which component
you mean only if your request is ambiguous. If you don't name one, it checks all
five.

## How to invoke

> Fix cross-references.

> Check for valid cross-references across the Antora modules.

> A link from garden into standards looks broken.

> Fix references in TS-10.

## Outcomes

Broken references are repaired in the repositories that own them, which may not
be this one. The changes are left uncommitted.

The agent reports each fix by repository and file, then every reference it
couldn't resolve and why. It also tells you about uncommitted AsciiDoc edits,
which the build it runs can't see.

## Recommended models

A small, fast model is sufficient. The workload is purely mechanical.
