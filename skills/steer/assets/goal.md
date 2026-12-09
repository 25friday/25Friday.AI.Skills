# <Goal>

## Status

Updated <ISO time> · last tick <ISO time> · <committed>/<total> units · <n> workers active

- Done: U1 (<commit>), U2 (<commit>)
- In progress: U3 (<worker id>, due <time>)
- Needs you: <action or decision, why, what waits on it> | none
- Next: <next action>

## Contract

Goal: <what, for whom, in scope, out of scope>
Approvals: <guarded actions done in setup, and what the go covers>
Reserved for the user: <interface and product decisions>
Families: <name: behavior callers observe, errors, ordering, lifecycle>
Acceptance:

- A1 <criterion> · check `<command>` or review question → <passing result>
Architecture: <tree, naming, connections, one snippet per file kind>
Golden units: <family: paths>
Baseline: <start commit; git status at start; full check failures before the run>

## Units

- [ ] U0 integration · prepare: <files> · finish: <files>
- [ ] U1 <name> · status open|committed|parked · family <f> · files <paths> · depends <ids> · meets A1, A2 · worker <id> · due <time> · attempts <n> · commit <sha> · checked at <sha>

## Runtime

Harness and workspace, isolation, wake-up ID, cadence and next run, event route verified or degraded, workers with models, pending request IDs.
