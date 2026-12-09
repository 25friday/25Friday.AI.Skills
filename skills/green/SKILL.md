---
name: green
description: "Run and repair the repository's complete local CI gate across all workspaces until every required check passes from a clean start."
disable-model-invocation: true
---

# Green

Produce a **green gate**: every locally reproducible check the repository and its PR CI require passes from the Git root after all fixes. Never say "green" or "CI-ready" below the verdict bar in step 3.

**Scope:** **Full** unless the user explicitly asks for partial. Full uses repo-wide commands with no file, folder, package, or test filters; flags left from earlier debugging do not count. **Partial** runs exactly the requested boundary, lists omitted gates, and is never called CI-ready.

## 1. Resolve the gate

- Run every command from the Git root. In a monorepo, target members with the task runner, workspace filter, `--manifest-path`, or the tool's working-dir option. Record `git status --short` first.
- Read agent instructions, contributor/testing/release docs, the root task runner, manifests, lockfiles, and CI workflows. Follow declared workspaces or Cargo members; only without a declaration, find manifests with `rg --files`.
- Repo scripts and exact CI commands win. Fallbacks when no aggregate exists:
  - **Rust:** `cargo fmt --all` then `--check`; `check`, Clippy, tests, builds with `--workspace --all-targets` (`--all-features` / `nextest` when CI does). Clippy warnings are errors if CI says so.
  - **JS/TS:** lockfile's package manager; `lint:fix`/formatter, then `lint`, `typecheck`, non-watch `test`, `build`.
  - **PHP:** Composer scripts, else `vendor/bin` Pint (writer then `--test`) or PHP-CS-Fixer, PHPStan/Psalm, PHPUnit/Pest.
  - **Other:** the formatter, linter, typecheck, test, and build gates in config or CI.
- Exclude coverage: skip coverage scripts, flags, and jobs (`test:coverage`, `--coverage`, `cargo llvm-cov`, `pest --coverage`). Run the plain test command and list coverage under excluded checks. This exclusion alone does not make the gate partial.
- Build a matrix: map every relevant CI job (including generated-file/schema checks and integration/e2e when local prerequisites exist) to a local command or a named external-only blocker, counting every workspace once.

**Done when:** `git status --short` is recorded, scope is set, and every relevant CI job and workspace maps to an exact local command or named external-only blocker.

## 2. Fix, then verify

1. Run the repo's lint fixer and formatter writer across the scope (or the tool's own fix mode if only checks are documented).
2. Inspect the diff. Keep pre-existing user changes intact; keep gates, assertions, and coverage thresholds unweakened.
3. Run each matrix command independently so one failure does not hide others. Capture each command and exit status.
4. Fix failures within the task's scope and repeat. Stop and report on unrelated product changes, missing credentials or services, or external infra (a blocker is a failed gate).
5. Rerun the **entire matrix from a clean start**. Earlier targeted reruns are diagnostics, not the gate.

**Done when:** every matrix command has been rerun from a clean start with captured exit statuses (or stopped on a named blocker), and `git status --short` is rechecked.

## 3. Report the verdict

Report `FULL LOCAL GATE: PASS` only when, in the final pass, every full-mode command succeeded, every workspace was included, nothing beyond the coverage exclusion was skipped, narrowed, or swapped for a lighter command, generated files and the tree are in the expected state, and `git status --short` was rechecked with all gate-made changes reported. Otherwise report `FULL LOCAL GATE: FAIL` or `PARTIAL GATE: PASS|FAIL`.

End with the verdict, exact commands and statuses, files changed by fixers, and skipped checks or blockers.

**Done when:** the final verdict, exact commands and statuses, fixer-changed files, and any excluded checks or blockers are reported.
