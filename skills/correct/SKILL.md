---
name: correct
description: "Find recurring agent mistakes in a repository and block each class through architecture, types, lints, or tests proven against past errors."
disable-model-invocation: true
---

# Correct

Stop agents from repeating the same mistakes in this repository (see [Encode Lessons in Structure](references/encode-lessons-in-structure.md)). Assume every contributor is an agent that sees only the files it opened, copies the nearest example, and takes the shortest path that compiles. Design the repository so a change that looks right from one file is right for the whole repository.

## 1. Read what the repository enforces

Before grouping mistakes, read:

- `.agents/references/architecture.md`, when present: a rule there that nothing fails on is a mistake class waiting to happen; a rule naming its enforcer is already covered.
- Every checker the repository runs, in any language: linters and static analyzers (oxlint, ESLint, Clippy, PHPStan, Psalm, Ruff, golangci-lint), boundary tools (dependency-cruiser, Deptrac, import-linter), compiler settings (`tsconfig`, Cargo `[lints]`), and scripts the gate calls. For each, note its config and what it pulls in: a shared config or preset (`extends`, an `includes:` file, a workspace or package-level lint table, a config function from a package) and any custom rule package it loads.
- The gate: check and lint commands (package scripts, Makefile, composer scripts, `cargo` aliases) and the CI workflow, so a new check runs in both.

For each shared config or rule package, find its source: the package manifest (`package.json`, `composer.json`, `Cargo.toml`) names its repository, and the local checkout is the folder in the user's projects folder (or a package folder inside one) with the same package name.

**Done when:** every rule in `architecture.md` is marked enforced (by what) or unenforced, and you know each checker, its levels, and where each level's source lives.

## 2. Find the mistake classes

Read recent commits, reverts, review comments, agent instruction files, and comments that explain workarounds. Group the mistakes into classes. A class counts once it has happened twice.

**Done when:** recurring mistakes are grouped into classes, each with at least two occurrences as evidence.

## 3. Pick the highest enforcement level and cheapest check

Fix each class at the highest level that works:

1. **Architecture:** give each piece of state one owner and each task one supported way. Hide internals so the wrong import fails. Replace hand-synced lists with one source of truth. Delete old ways and dead code an agent would copy.
2. **Types, then lint or CI check:** enforce with types so the bad state cannot be written. If bad code still compiles, add a lint or CI check whose error names the file, type, or function to use instead. If the pattern is already common, fail only when a change adds more.
3. **Behavior tests:** fix or delete any test that still passes when the behavior it checks breaks, or that fails when only the internals change.
4. **Docs or agent rules (last, only for judgment calls):** nothing fails when an agent skips them.

When enforcing with a checker, pick the first option on this list that fails on the real past mistake:

1. A setting of a checker the repository already runs: a built-in rule turned on, a banned import, path or function, or a stricter compiler flag.
2. An option of the shared config the project already uses.
3. A new custom rule in a rule package the repository already loads.
4. A small script in the gate that fails with the fix in its message.
5. A new checker, only when none of the above can see the mistake.

**Done when:** each class has the highest enforcement level that works and, for checker rules, the cheapest check that fails on the real past mistake.

## 4. Place, fix, and prove

Fix the most frequent classes now, one commit each. Prove each new check fails on a real past mistake. Run the same command locally and in CI. Put exceptions on the offending line with a reason, an expiry date, and human approval.

Checkers stack in levels, from most shared to least:

| Level | Example | Owns |
| --- | --- | --- |
| rule package | `oxlint-plugin-arch` | a rule's logic: a kind of check no rule does yet, useful to any codebase |
| shared config | `@org/kit-tooling/oxlint` (in a shared tooling repo) | which rules every project on it turns on, for which folders, with which options |
| project | the repository's own config (`oxlint.config.ts`) | what only this project needs |

- **Shared config present:** fix at the core, the highest level where the rule holds for every project on it. A new kind of check is a rule package rule that the shared config turns on. With a local checkout, make the fix there in one commit, following that repository's instructions and tests, with a test that fails on the real past mistake. Without one, or when that repository's rules stop you, write the exact change as a suggestion for it. Either way, state that the project gets the rule only after a release and a version bump.
- **Project-only rule or no shared config:** inline the fix in the project's own config or code, and suggest the upper level it could move to and why.

**Done when:** each fixed class has its own commit (or core suggestion), sits at the highest level where it holds (or names the upper level and reason), is proven to fail on a real past mistake, and runs both locally and in CI.

## 5. Keep the rule table

Keep a table pairing each rule with what enforces it (a rule id, a type, a test, a script). Put it in `.agents/references/architecture.md` when the repository has one, and have the agent instruction file point to it instead of repeating it; otherwise keep it in the agent instruction file. A rule enforced by a shared config or rule package keeps its row and names that rule.

When the user corrects you, fix the mistake and add the rule. If the rule was already there and nothing enforces it, treat it as a repeat and fix it at the highest level in the same change. Drop a rule once its mistake cannot happen.

**Done when:** every added or changed rule names its enforcer in the table, and obsolete rules are removed.

## Reply

Report each class with its evidence, the enforcement level and check picked, why a higher level did not work, and its placement level. For a core fix, name the repository changed or the suggestion written, and the release the project waits on.
