# Delegation

How to start, wake, watch and clean up the agents a skill delegates to. Models are picked by role (fast workers for fact-finding).

## Starting agents

- Use the harness's own way to start a separate agent: a subagent or background task tool, or a new session from its CLI (for example `claude -p`, `codex exec`). A child must run as a separate agent with its own context, not as a step of the current one.
- Workers see only their brief. Give absolute paths, the exact goal, the writable scope and how to report.
- Name every agent, thread or worktree you start after what it changes, in sentence case, about 40 characters at most (`Fix typo in billing`, `Checkout v2: API`). Parts of one goal share a prefix; one job sent to several models keeps one name plus the model alias (`Cache layer shape (reviewer)`).
- Give each overlapping writer its own worktree, outside the repository: `git worktree add <worktrees-dir>/<repo>/<branch> -b <branch>`.

## Waking and watching

- Prefer a route that calls this session back when a child finishes, fails or asks for permission. Never poll with `sleep` loops.
- **Heartbeat:** when something cannot wake you (a detached session, slow outside work, a child whose permission requests do not wake you), create a recurring scheduled prompt bound to this session, if the harness supports one. Keep one per watch, choose an interval that fits the work (every 2 minutes for children that ask for permission), end each quiet tick with no message, and delete it as soon as the target finishes.
- Watch every agent you start until it finishes, and unblock it if it gets stuck. If the harness cannot wake this session at all, say so and keep watching only while the session is active.

## Permission requests

Answer your own children's permission requests yourself, one level up. Read what each request would run first.

- Accept it when the action is inside the child's brief and is not a guarded action (push, pull request, deploy, publish, posting, payment, deletion of anything that matters) that lacks the user's fresh approval.
- Otherwise decline it and restate the constraint to the child, or ask the user when only the user can decide.
- A denial never authorizes another tool or a wider permission.

## Reporting and cleanup

- Keep worker reports and timers to yourself. Message the user when the work is finished or needs them; on a long run, add one line when a milestone lands or the plan changes.
- When the run ends, stop or archive every agent you started. Once a worktree's branch is merged into the default branch, remove the worktree and delete its local branch. A worktree with uncommitted changes or unmerged commits stays; tell the user what is in it.
