# Parallel lane

Split one clear, mechanical job into standalone worker briefs run in parallel, then verify, integrate, and clean up. Follows the shared rules in [steer](../SKILL.md).

## 1. Confirm scope and setup

Restate the split in 2–4 lines (scope, slices, what stays with the coordinator). Use an active `.agents/plans/` task table as the board (`Depends`, `[P]`, `Verify`); otherwise derive the slices yourself.

Ask once for confirmation and setup:
- **Models and split:** which models and quota split to use ("just go" uses the defaults in [models](models.md); mechanical rows go to cheaper models, judgment stays with you).
- **Isolation:** shared checkout (strictly disjoint files) or worktrees (overlapping files, risky edits, or patch review). Recommend one.
- **Concurrency:** default 5 active workers.

**Done when:** the user confirms the split, models, isolation, and concurrency cap.

## 2. Track the board

Keep one board as the sole source of truth (coordinator writes only). With no plan table, write a scratch manifest in a temp directory:

```md
| ID | Task | Agent | Model | Worktree | Status | Verdict |
```

`Status`: `pending | dispatched | returned | done | trashed`. Update on every dispatch, return, and verdict.

**Done when:** the board file exists with every slice listed and is updated on each state change.

## 3. Brief and dispatch

Every field below is required before dispatch:

```text
GOAL        one sentence, executable with no chat history
SCOPE       writable paths; off-limits paths; worktree or branch
CONTEXT     file pointers; sibling outputs pasted in full
RULES       3–5 load-bearing repo rules inline (plus exact doc paths for architectural work)
ACCEPTANCE  checkable criteria, one per line
VERIFY      exact commands to run before reporting
FORBIDDEN   no new deps, no edits outside SCOPE, no git push, plus task bans
REPORT      verdict (PASS | ISSUES | BLOCKED), changed files, verbatim verify output, deviations
```

Dispatch ready rows up to the concurrency cap and refill slots as workers return.

**Done when:** every planned row has returned or been resolved.

## 4. Reconcile

Read every diff, check against `ACCEPTANCE`, and run `VERIFY` yourself before marking a row `done`.

- **`PASS`:** shared-checkout edits are already in place; patch-apply worktree diffs onto the target branch and fix minor deviations yourself. Stop and ask if the target checkout has unrelated uncommitted changes.
- **`ISSUES` or red verify:** mark `trashed`, archive the worktree immediately, and respawn once with a sharper brief naming the exact failure. On a second failure, complete that task yourself; escalate only a user decision.

**Done when:** every row is `done` on the target branch.

## 5. Verify and clean up

Run the repository's full verification suite (tests, lint, typecheck) on the integrated result. On green, archive every spawned agent and worktree and return the final board table.

**Done when:** full verification is green, all workers and worktrees are archived, and the final board is reported.
