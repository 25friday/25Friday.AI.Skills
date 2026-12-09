---
name: steer
description: "Steers several worker agents on one task from this chat in three lanes: parallel (a clear multi-file split or mechanical sweep that finishes now), race (2–3 competing attempts or a model bakeoff on one hard task or design) and unattended (a long, dependent multi-unit goal run or resumed while the user steps away). Use when the user asks to split work across agents, race or compare models, or run a goal while away. Not for a single delegated task, code review or a hands-off coordinator job."
---

# Steer

Steer several worker agents on one task from this chat. To hand a job off to a coordinator agent instead, use the `coordinate` skill from this collection. For a single delegated task, spawn one subagent directly; for code review, use a code review workflow.

Pick the matching lane, name it in one line, read only that reference, and follow the shared rules below. Default to `parallel` unless the user asks for competing attempts (`race`) or an unattended run (`unattended`).

| Lane | Pick when | Load |
| --- | --- | --- |
| `parallel` | Scope is clear and finishes while the user is here (plan table, mechanical sweep, disjoint edits) | [references/parallel.md](references/parallel.md) |
| `race` | One hard task, investigation, or design benefits from 2–3 competing attempts or a model bakeoff | [references/race.md](references/race.md) |
| `unattended` | User is stepping away, or a large goal spans dependent modules needing a contract, golden units, heartbeats, and gates | [references/unattended.md](references/unattended.md) |

## Shared rules

- **Harness:** start, wake and clean up agents as [delegation](references/delegation.md) says. Keep nested orchestrators (`steer` and other fan-out skills) out of worker briefs.
- **Models:** pick worker models by role from [models](references/models.md). Route mechanical slices to cheaper models; keep high reasoning on the coordinator.
- **Isolation:** share a checkout only when active workers write strictly disjoint paths. Give overlapping writers and competing attempts isolated worktrees or separate output paths.
- **Standalone briefs:** workers see only their brief. Include exact goal, writable scope, load-bearing rules, checkable acceptance criteria, verify commands, bans, and report format.
- **Evidence verdicts:** workers return `PASS`, `ISSUES`, or `BLOCKED` with commit SHAs and verbatim check output. Inspect the diff and run checks yourself before accepting any result.
- **Guarded actions:** branches, pushes, PRs, deploys, new dependencies, and posting require fresh user approval and follow repository rules.
- **Cleanup:** archive spawned agents and worktrees when the run ends.
