# Simplify cuts

Behavior-preserving simplification of changed lines. Name every cut with one of the six tags below.

## Principles

- Preserve functionality and public APIs.
- Follow project instructions and established local patterns.
- Improve clarity by removing unnecessary complexity, nesting, silent fallbacks, and broad type escapes.
- The best outcome is a shorter diff. Subtract before adding: remove dead weight first, then build on the simpler base.
- Reuse existing helpers and types before creating new ones.

## Cuts

Hunt these six shapes by name. One line per cut: `path:line \`<tag>\` <what> → <replacement>`

- `delete:` dead code, unused flexibility, speculative feature. Replacement: nothing.
- `stdlib:` hand-rolled thing the standard library ships. Name the function.
- `native:` dependency or code doing what the platform or framework already does. Name the feature.
- `vendor:` hand-written code that a library the project already installs ships at its installed version. Name the export. Check the installed version in the lockfile, then its docs and its source in `node_modules` (or the equivalent). A replacement that needs a new package or an upgrade is a suggestion for the user, never installed.
- `yagni:` abstraction with one implementation, config nobody sets, layer with one caller, a wrapper that only passes through (imagine deleting it: if complexity vanishes, it was indirection).
- `shrink:` same logic, fewer lines. Show the shorter form.

A single smoke test or assert-based self-check is the minimum, not bloat; leave it.
