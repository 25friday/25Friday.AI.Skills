---
name: github-babysit-pr
description: "Watches a GitHub PR until it is ready: required CI checks green, review bots (Greptile, Macroscope, CodeRabbit) finished, threads fixed or answered and resolved, branch rebased on its base, merged only when asked. Use when the user asks to watch, monitor or babysit a PR, keep an eye on its CI, or get it green or ready to merge. Not for one pass over review comments."
metadata:
  requires:
    bins: [gh, python3]
---

# Babysit PR

## Ready gate and rules

A PR is ready only when, on the latest head commit: all required checks are green, every active gating review bot (Greptile, Macroscope, CodeRabbit) has finished and is green, all review threads are resolved, and the branch is neither `BEHIND` nor `DIRTY`.

- **One watcher per PR.** Use the active harness's built-in PR watcher if it has one, otherwise run `scripts/pr-wait`. Do not write a custom watcher, polling loop, or `sleep` loop, and do not run both watchers on the same PR because every watcher on a GitHub account shares one rate limit.
- **Stay quiet on no-op events.** When an event needs no action or nothing changed, end the turn without a message; do not post or say "still waiting".

## 1. Watch the PR

Handle existing checks and comments before starting a watcher, then watch until an event needs action or the ready gate passes.

### Built-in harness PR watcher

Start the harness's PR watch and end your turn so it wakes you on check failure, required checks passing, comments/reviews, or conflicts.

- **Only the session owning the PR watches it.** Delegated child tasks do not start a harness PR watch (the parent owns the PR), and no session watches PRs it is not working on.
- **A wake is news, not a merge decision.** Check the ready gate yourself.
- **Unwatch before handing off.** A watched session stays active and out of the user's inbox; stop the harness PR watch before reporting ready, blocked, or asking a question (a merge or close ends it automatically).
- **Read failure on a watch** usually means GraphQL rate limit exhaustion. Run `gh api rate_limit --jq .resources.graphql` before watching again. If `remaining` is near 0, wait for `reset` with one background command, then watch again; do not retry in a tight loop.

### Fallback watcher: `scripts/pr-wait`

When the harness has no built-in PR watcher, run `scripts/pr-wait` from this skill's directory (using its absolute path):

```bash
pr-wait <pr> [--repo owner/name] [--until ready|green|any-change]
```

- Prints one line per real event. Exits `0` when `--until` is met or the PR merges, `1` when it needs action (failed required check or review bot, `WAITING` check while required checks stay pending, conflicts, unresolved threads, PR closed), and `2` on bad input or lock conflict.
- Modes: `ready` (default, full ready gate for babysitting), `green` (required checks only, when the repo has no review bots), `any-change` (exit on the first event).
- Run through the harness's streaming command monitor (with a long timeout such as 1 hour) if available so each line wakes you; otherwise run it as one long command.
- Restart it after pushing, resolving comments, handling exit `1`, or resuming; it remembers reported events so nothing arriving in between is lost. If another pid already watches the PR, do not start a second one; kill the old one only if its events do not reach you.

### Approval-gated checks and rate limits

- Once actively running checks (`IN_PROGRESS`, `QUEUED`) and review bots settle and unresolved threads are handled, check for `WAITING` jobs (`gh pr checks --json name,state,bucket,link`). If any remain (required or optional), unwatch and ask the user whether to approve or run them. Approve or dispatch workflows only after the user says yes, then resume watching.
- `gh pr create`, `gh pr view`, and `gh pr checks` use GraphQL. When GraphQL is exhausted, use the separate REST limit: `gh api repos/<owner>/<repo>/pulls/<n>` for the PR and `gh api repos/<owner>/<repo>/commits/<sha>/check-runs` for checks.

**Done when:** the active watcher reports the ready gate met, an actionable failure/comment/conflict, or a `WAITING` gate requiring user approval.

## 2. Handle reviews and failures

Act only on checks and comments newer than the latest push. Verify every bot finding against the source before changing code.

- Fix real bugs in the intended case and real CI failures; distinguish repository failures from infrastructure flakes.
- **Protect deliberate behavior.** Bot findings do not change what the code does on purpose. When a finding asks to remove, rewrite, or simplify away deliberate logic (a branch, guard, fallback, retry, option, or feature), neither apply nor dismiss it: quote the finding, state in one line what the code does, and give your recommendation to the user. Leave that thread open until they answer and continue working other findings meanwhile. Pure cleanups that preserve identical behavior (dead imports, typos, naming) do not need asking.
- If the repo has `.macroscope/check-run-agents/*.md`, read those rules before replying to a Macroscope finding, since its findings cite them.
- **Reply and resolve.** When dismissing false positives or low-value bot feedback, reply with a written reason and resolve the thread. Follow [write-for-prs](references/write-for-prs.md) for every comment posted on the user's behalf; screenshots and videos help when you have a way to upload them.
- **Keep scope tight.** Review loops grow PRs one cheap-looking fix at a time. Decline unneeded tests, irrelevant edge-case guards, extra compatibility layers, and minor performance tweaks with a written reason and list them as follow-ups. Prefer fixes that delete or narrow code while preserving intended behavior.
- **Resolve scope drift honestly.** When a bot flags work as outside the linked ticket (such as CodeRabbit's "Out of Scope Changes" check), trim the PR if it grew past the user's goal, or propose updating the stale ticket/PR description if the user widened scope on purpose (apply after their yes). Never remove a user-requested feature to satisfy a scope check.
- Do not stop after one review bot finishes if another active bot is running, comments remain unresolved, or a push triggered a fresh review.

**Done when:** every actionable CI failure and review comment on the current head is fixed, dismissed with a written reason and resolved, or escalated to the user, and any new commits are pushed for another watch cycle.

## 3. Track base branch and finish

- Watch for `main` updates and rebase when needed. `pr-wait` reports base commits touching PR files and `BEHIND`/`DIRTY` state; a built-in watcher may report conflicts only, so check for `BEHIND` yourself before calling the PR ready.
- If an overlapping PR makes this one obsolete, stop monitoring, report it to the user, and ask before closing unless closure was explicitly authorized.
- Stop when `pr-wait` exits `0` or the ready gate passes on the latest head. Unwatch and report that the PR is ready.
- Merge only when the user explicitly requested it. Right before merging, run `git fetch` and recheck the PR: if it is `BEHIND` or `DIRTY`, or if base commits landed after the last green run touch this PR's files, rebase, push, and wait for green again.

**Done when:** the PR is merged (if requested), reported ready with the watch stopped, or cleanly handed back for a user decision.
