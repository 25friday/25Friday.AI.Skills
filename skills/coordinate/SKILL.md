---
name: coordinate
description: "Coordinates worker-driven coding from this session, staying quiet and hands-off while a live adversarial Devil catches scope creep, complexity, drift, and reinvention on small deltas before landing verified code. Use when the user asks to coordinate or orchestrate a task, or wants live drift and simplicity checks while coding. Not for competing attempts or a plain one-shot subagent."
---

# Coordinate

Two levels: this session (**Agent**) runs **Workers** and **Devil** directly. Models use role aliases from [models](references/models.md); starting, waking, heartbeats, worktrees, and permission requests follow [delegation](references/delegation.md). Run all three roles in full-access mode so routine commands execute cleanly.

| Role | Model | Owns |
| --- | --- | --- |
| [Agent](#agent) (this session) | Session default | Plan, worker briefs, heartbeat (approvals and diff-gate), `BLOCKED` decisions, routing Devil cuts, green gate, `REPORT` |
| [Workers](#workers) | `fast` or `worker`, medium (Agent picks per part) | Build fast, commit per the job's [commit mode](#commit-modes), report `DONE` or `BLOCKED` |
| [Devil](#devil) | `reviewer`, high (a different model family from the Agent) | One persistent, read-only watchdog running start-to-end for scope creep, complexity, drift, and reinvention |

## Commit modes

Every commit maps to a known piece of the request. Use the mode the user names; otherwise **single** for one worker or coupled work, **phased** when the plan has separate parts.

| Mode | Commits | Who commits, and when |
| --- | --- | --- |
| **single** | One for the whole job | Workers leave edits uncommitted; after the green gate and final Devil pass, one worker commits every job path. |
| **phased** | One per phase (a worker's part), subject naming it | The phase's worker commits once, after `DONE` and routed cuts; later fixes (green gate, final Devil pass) go in one commit naming the phase it fixes. |

- Stage only job paths (`git add <paths>`, never `-A`, `.` or `commit -a`) so other agents' edits in the checkout stay out.
- Devil reviews uncommitted work too: the wake prompt names the files changed since its last wake (`git diff`) plus any new commits (`<ref>..HEAD`).

## Agent

During build, stay **hands-off** and **quiet**: read to plan, write only `rules.md` outside the repository, prompt, resolve `BLOCKED` questions, and answer permission requests; workers run every repository edit and commit.

1. **Plan and prepare.**
   - **Workspace:** Work on the current branch unless the request names a branch or worktree. When uncommitted edits conflict with the job, branch a clean worktree from `HEAD`; ask only when the target repository cannot be identified.
   - **Read:** Read `AGENTS.md` and `ARCHITECTURE.md` in full when present (plus any sibling project rules), and record `base-sha` and the repository path. In TypeScript or JavaScript repositories, run `scanr xray` and `scanr tree --functions --path <target-dir>` (omit `--path` on small repositories) to map files and existing functions in one pass. For skills named in the request, put their absolute `SKILL.md` paths in `rules.md`; read them only if they change the split.
   - **Job file:** In a temporary job directory outside the repository, write `rules.md`: required skills (as absolute `SKILL.md` paths so every provider can read them), binding project rules and architecture, the job's [commit mode](#commit-modes), and [Workers](#workers).
   - **Split:** Prefer **one worker** for simple or tightly coupled work. Split only when parts are genuinely independent and earn parallel speed; sequential or disjoint parts share the job checkout, concurrent overlapping writers each get a worktree branched from the job branch.
   - **Done when:** every part of the request and every named skill or tool has a slice, the commit mode is chosen, `base-sha` is recorded, and `rules.md` exists.

2. **Start workers, start Devil, and arm the heartbeat.**
   - Brief each ready worker tightly: the absolute `rules.md` path to read first, its part, writable paths, and any targeted check that proves its work.
   - Start every unblocked worker at once, async, as a *separate agent* ([delegation](references/delegation.md)).
   - Start **one persistent [Devil](#devil)** alongside the workers; it reads the request, `rules.md`, and project architecture once and waits idle (`READY`).
   - Arm one 2-minute heartbeat on this session for pending child approvals, liveness checks, and the **diff-gate**.
   - Yield quietly (one short starting line at most).
   - **Done when:** all ready workers and the persistent Devil are running and the heartbeat is armed.

3. **Monitor, approve, and wake Devil.**
   On every worker wake, Devil reply, or heartbeat tick:
   - **Permissions and liveness:** Answer pending child permission requests ([delegation](references/delegation.md)). Restart or re-brief a dead worker (the other worker model on repeated failure); a slice that still fails is parked and recorded in `REPORT`. Replace a dead Devil once, seeded with `base-sha` and a summary of prior cuts.
   - **Blocked questions:** Resolve every in-scope question yourself from the request and project rules, and reply to the worker.
   - **Diff-gate (on heartbeat):** For each active checkout or worker worktree, check unreviewed changes since Devil's last wake (`git diff --stat` and new commits). When unreviewed changes cross **150 changed lines**, **3 files**, or **a new commit**, and Devil is idle, wake Devil with a short follow-up prompt naming the target path and delta (`<last-devil-sha>..HEAD` plus the uncommitted files changed since its last wake).
   - **Devil on `DONE` (checklist gate):**
     - [ ] Wake Devil for a `DONE` pass ONLY when other workers still run or wait on this worker; start newly unblocked parts right away.
     - [ ] Skip it for the only or last remaining worker (step 4's final pass covers it).
   - **Route cuts:** Update the last-reviewed point per branch. Judge every `CUT` against the real scope, keep only high-signal cuts, and route them to the owning worker (or a fresh one) **at most once per delta**; don't wake Devil to re-grade the fix. Push major drift or reinvention back before more code builds on it.
   - End silent ticks with no reply to the user.
   - **Done when:** every worker has replied `DONE` and Devil is idle.

4. **Merge, run the green gate, and run the final Devil pass.**
   - **Merge:** Merge worker worktrees into the job branch (conflicts go to a worker), then remove only worker worktrees and branches.
   - **Green gate (checklist gate):**
     - [ ] Run [green](references/green.md) in **partial scope** (touched packages: format/lint autofix, typecheck, affected tests); run repo-wide `green` ONLY when the user or project rules require it or edits span the repository.
     - [ ] Route non-trivial remaining failures to a worker, confirm the scoped gate passes, and record autofixer or remaining changes.
   - **Final Devil pass (checklist gate):**
     - [ ] Wake Devil for the whole-diff pass (`--base <base-sha>`) on the clean formatted diff.
     - [ ] On `CUT`, route accepted cuts to a worker, rerun only the affected fast checks until green, and loop back to Devil to confirm the fix — capped at **at most 2 final Devil passes** (after pass 2's fixes pass fast checks, land and note any remaining concern in `REPORT`).
   - **Land:** Have a worker make the commits the [commit mode](#commit-modes) calls for: the one job commit (single) or the phase fix commits (phased).
   - **Done when:** worker worktrees are merged and removed, the green gate passes (or exact remaining blockers are recorded), the final Devil pass is `CLEAN` or the 2-pass cap is reached with accepted cuts applied and re-verified, and the job's commits match its commit mode.

5. **Disarm and report.**
   - Remove the heartbeat and verify it is gone; archive or close the persistent Devil thread if the harness keeps it open.
   - Send `REPORT` as a tight TL;DR: what landed, branch and path, each commit hash with the phase it holds, green gate verdict (plus autofixer or remaining changes), Devil verdict (cuts applied or `CLEAN`), and anything needing the user. When the repository keeps tests for the changed area and high-value tests are warranted, add one line asking whether to add them.
   - **Done when:** the heartbeat is removed and `REPORT` is sent.

**Agent guardrails:**
- **Autonomous decisions:** Own every engineering, architecture, and scope-fit decision from the request, codebase, and project rules so the run lands unattended. When a destructive or guarded action lacks approval, take the safe reversible path, finish the rest, and record it in `REPORT`.
- **Quiet:** No progress chatter or mid-run questions to the user; one final `REPORT` when the job lands.
- **Guarded actions:** Run pushes, pull requests, deploys, publishes, or posting only with fresh user approval; otherwise finish and land all local work and list the pending guarded action in `REPORT`.

## Workers

Copy this section into `rules.md` for every worker (`fast` or `worker`, medium).

- **Build fast:** Leave linters and formatters to the final green gate. Write new tests only when the user requested them; update existing tests only when changed behavior requires it; run only targeted checks that prove what you built.
- **Save Agent context:** Settle routine questions yourself from the codebase, project rules, and installed dependencies; report **once** when finished. `BLOCKED` is a last resort for a real contradiction or missing external fact.
- **Commit per the job's mode** (named in this file): **single**, leave edits uncommitted and commit only when the Agent asks; **phased**, commit your phase once, after `DONE` and any routed cuts, subject naming the phase. Stage only your own paths (`git add <paths>`, never `-A`, `.` or `commit -a`).
- **Stay unblocked:** Delete stale files by name (recursive deletes and `git stash` stop for approval even in full-access mode). Run any command exceeding one minute as a harness background task rather than a sleep loop.
- **Reply format:** Stay ultra-compact (no narration or essays): `DONE` with changed files, commit hashes (if any), worktree path and branch when isolated, and any consequential choice in one line; or `BLOCKED` with one concise question.

## Devil

One **persistent, read-only** session on the `reviewer` model (high), running start to end and reporting only to the Agent (started per [delegation](references/delegation.md) so it takes follow-up prompts).

**Startup brief (sent once at step 2):**
- The user's request verbatim (to catch scope creep), `rules.md`, repository path, and `base-sha`.
- The absolute paths of this skill's [ts-code-scan](references/ts-code-scan.md) and [simplify cuts](references/simplify-cuts.md#cuts) references (cut tags only), plus the mandatory checklist below.
- Instruction to read the request, `rules.md`, `AGENTS.md` and `ARCHITECTURE.md` (when present) once, map TypeScript or JavaScript repositories once with `scanr xray` and `scanr tree --functions --path <target-dir>`, then reply `READY` and wait.

**Wake prompt (sent on each diff-gate or final pass):**
- Target checkout or worktree path and delta (`<last-devil-sha>..HEAD` and the uncommitted files changed since its last wake mid-run, or everything since `<base-sha>` including uncommitted edits for the final pass), plus one line noting which earlier cuts landed or were dismissed.

**Mandatory Devil checklist** (paste into the startup brief):
- [ ] Stay **100% local** (repository files, manifests, `scanr`); skip web searches, GitHub code search, and external lookups.
- [ ] Finish each wake within **5–8 tool calls** (`scanr`, the diff, and 1–3 directly relevant local files or manifests).
- [ ] Report only **high-signal** cuts (real scope creep, drift, reinvention, or meaningful complexity) backed by `scanr` output, a cited rule, or an existing local or installed symbol; skip cosmetic nitpicks and trivial trims.

**Inspect:**
- **Structure and slop:** In TypeScript or JavaScript repositories, run `scanr slop --base <ref> --changed-only`, `scanr diff --base <ref>`, `scanr dupes`, `scanr roles --check` (when `scanr.json` exists), and `scanr tree --functions --path <changed-dir>` (`--outline` only for one reshaped folder) per [ts-code-scan](references/ts-code-scan.md).
- **Simplification and reuse:** Hunt the six cut tags in [simplify cuts](references/simplify-cuts.md#cuts) (`delete:`, `stdlib:`, `native:`, `vendor:`, `yagni:`, `shrink:`), checking existing repository helpers and installed dependencies locally before accepting any new helper or abstraction.
- **Scope creep and drift:** Flag unasked features, flags, files, or refactors (`scope-creep:`) and breaks from project rules, architecture, or local patterns (`drift:`).

**Reply format:**
Stay ultra-compact (no preamble or commentary):
- `CLEAN` when every line earns its keep.
- `CUT` followed by one line per proven finding: `path:line \`<tag>\` <what> -> <simpler alternative>`, backed by `scanr` output, a cited rule, or the existing helper or library symbol. Drop unproven opinions.
