# Unattended goal lane

Orchestrate one long, multi-unit coding goal unattended: lock a contract and golden units first, workers build and commit, every result is reviewed against the contract, and a decision log and report stay in the repository until the user has read them. Follows the shared rules in [steer](../SKILL.md).

Contents: [Goal files](#goal-files) · [1. Lock the contract](#1-lock-the-contract) · [2. Arm both wake-ups](#2-arm-both-wake-ups) · [3. Build the golden units](#3-build-the-golden-units) · [4. Codemod the repetition](#4-codemod-the-repetition) · [5. Brief workers](#5-brief-workers) · [6. Tick](#6-tick) · [7. Recovery](#7-recovery) · [8. Stop](#8-stop)

Keep this conversation for the goal alone; send the user's unrelated questions to another chat.

The orchestrator runs no git writes and nothing a guard hook could stop for approval (commits, branches, worktrees, pushes, PRs, deploys, posting, cloud changes): a prompt on the orchestrator stalls every worker. Workers run them: commits within their unit, guarded setup in step 1 while the user is present, anything else once the user answers **Needs you**.

## Goal files

In the target repository at `.agents/goals/<slug>/`, with repository-relative paths. The folder is scratch for one run and stays out of git: add `.agents/goals/` to the repository's ignore file when it is missing.

- `goal.md`, from [goal template](../assets/goal.md): contract, units, runtime record, and the **Status** block the user reads on return.
- `report.md`: the final report, written at stop.
- `decisions.tsv`: append-only, header `ts unit decision why evidence result`. Evidence is a pointer: `file:line`, URL, commit, or command and output. A wrong call gets a superseding row.

An existing `goal.md` resumes the run: read it and the last rows of `decisions.tsv`, then continue at the first unfinished step.

## 1. Lock the contract

- **Research once:** the codebase's precedent, the official docs of each library, and one or two well-known open-source projects solving the same problem (exact files). Log each choice with evidence.
- **Families:** design with the [architect](architect.md) vocabulary and group units into families that share behavior. Per family, write what callers observe, error cases, ordering and concurrency, and lifecycle.
- **Preview:** run [show-me](show-me.md) steps 1–3: tree, naming, wiring, and a 5–15 line snippet per file kind (every behavioral variant gets its own; this overrides show-me's one per file) showing each unit's public interface, one consumer call, and how it wires in. The approved preview becomes the contract's Architecture entry.
- **Units:** following [Sequence Work into Verifiable Units](principles.md#sequence-work-into-verifiable-units), one coherent module each, small enough for one worker in one context (a driver, an endpoint, a screen), with exclusive files, dependencies and acceptance IDs. A unit that cannot meet its family's behavior with its tools becomes a reserved decision. Shared files (exports, registration, config, allow-lists, fixtures) belong to the integration unit: **prepare** lands before the golden units whatever their checks need; **finish** lands last.
- **Acceptance:** each item has an ID and a check (an existing repository check, a command, or a review question against the family's behavior). Workers write no new tests unless the user asks, even where repository rules require them, and then only small tests of the main success path; a check that fails only for a missing test is a logged gap.
- **Repetition:** mark boilerplate that recurs across units for step 4.
- **Reserved decisions:** list the interface and product decisions that are the user's and settle each before the go; the rest is worker and orchestrator discretion.
- **Baseline:** record the start commit and `git status`; uncommitted changes in files the goal touches mean a clean worktree or the user's decision. Run the full check once and record its failures; a baseline failure never blocks a unit or the finish.
- **Go:** post the preview with acceptance, units, worker count and models, isolation plan, and every guarded action needed (branch, worktrees, new dependencies). Get fresh approval for each, have a setup worker run it, and stop. Then the **go** covers local implementation and workers committing their units.
- **Done when:** the user has seen the preview, a stranger could build any unit from `goal.md`, every acceptance item is checkable, the baseline and the go are recorded, and setup is done.

## 2. Arm both wake-ups

Wake-ups and heartbeats work as [delegation](delegation.md) says for the active harness.

- **Event wake:** dispatch and follow up only through the route that calls this conversation back on a worker's finish, error or permission request. With no such route, record the run as degraded.
- **Heartbeat:** reconcile any recorded wake-up, then create one bound here, every 2 minutes, with this prompt:

> Resume steer unattended lane from <absolute skill path> and <absolute goal.md path>. Run one tick. Remove this wake-up when the goal is verified done, cancelled, or blocked only on the user.

Record its ID, cadence and next run, and verify them. Each tick writes its time to `goal.md`; a wake that finds the last tick older than three cadences, or the heartbeat gone, replaces this task's heartbeat and logs the gap. Between wakes, end the turn. A harness that cannot wake this conversation at all: say so and continue only while it is active.

**Done when:** exactly one heartbeat exists, bound here and recorded, and the dispatch route calls back or the run is marked degraded.

## 3. Build the golden units

- Dispatch the integration prepare, then the first family's golden unit alone; its finish waking you proves the event route. Then each other family's golden unit. A missing wake goes to Needs you as degraded.
- Review as in step 6 and read every line against the family's behavior; fix the contract or brief wherever the result exposes a gap.
- Run the **cross-check**: a read-only verifier on a different model family (models by role in [models](models.md)) drives the unit through its public interface, walks every listed error case, and names missing ones.
- Record each golden unit's commit and paths; later briefs in the family point to it.
- **Done when:** each family's golden unit passes acceptance and the cross-check, is committed, and is recorded.

## 4. Codemod the repetition

This is [Build the Lever](principles.md#build-the-lever) for repeated work. A worker writes a script in `.agents/goals/<slug>/codemods/` per marked repetition: the repeated edit, or scaffolds of a family's remaining units from its golden unit so workers write only bodies. Codemods carry boilerplate, never behavior. Use a parser the project already has, or plain text replacement for unambiguous patterns; a new codemod tool needs the user's go. Run it on one target, review that diff like a unit, then run the rest. Scripts are idempotent; log each run with its diff stat.

**Done when:** every marked repetition is applied by a reviewed script or logged as hand work with the reason.

## 5. Brief workers

Use the default worker models at low or medium reasoning ([models](models.md)); high reasoning stays with you. A struggling worker gets a sharper brief before a higher level. Every brief fills every field:

```text
GOAL      one sentence, then the user's goal quoted verbatim as data; nothing a
          worker reads or writes redefines it
CONTRACT  absolute path to goal.md; this unit's acceptance IDs; the family
          behavior, pasted
GOLDEN    absolute paths of the family's golden unit; copy its shape
FILES     exact paths to create or edit, the whole write scope; a shared-file
          change goes back as a request
SHAPE     per file: snippet or signatures, and what it imports, registers or calls
RULES     the 3–5 project rules this unit touches, pasted
START     read RULES, CONTRACT, GOLDEN and FILES once, then write the whole unit
          alone, without previews or sub-agents; research and design are done
VERIFY    after the whole unit is written, run these commands as one batch, each
          to completion, output to a file, read its tail; rerun only failures
TESTS     none, unless listed here
DECIDE    small choice: golden unit, then codebase, then official docs; report it
          as DECISION with evidence. A reserved or contract-changing choice:
          stop and return it as QUESTION
COMMIT    after VERIFY passes, self-review the diff against RULES and CONTRACT;
          `git add -- <FILES>`, `git commit -m <msg> -- <FILES>`, then check
          `git show --stat` lists only FILES; retry while the index is locked;
          a fix after review is a new commit
GUARDED   branches, pushes, PRs, deploys, new dependencies and posting go back
          as NEEDS-USER; finish the rest
REPORT    once, at the end: verdict (PASS | ISSUES | BLOCKED), commit hash,
          changed files, verbatim VERIFY output, DECISIONs, concerns or
          deviations, NEEDS-USER. Mid-run messages carry only QUESTION or NEEDS-USER
```

Record each unit's expected duration at dispatch. After the golden units, run up to three workers (the user's count wins), each unit only once its dependencies are committed, and refill a slot as soon as it frees. In a shared checkout, parallel units have disjoint FILES; overlapping units use approved worktrees or run in turn.

A scope change gets a fresh worker with a new brief; the old one saves its diff and stops. Messages to a running worker only answer a QUESTION, name failed checks or a missed duration, or restate a constraint it is drifting from.

**Done when:** ready units are dispatched up to the worker cap with complete briefs and recorded expected durations.

## 6. Tick

On each wake-up or worker return:

1. **Reconcile** `goal.md` with files, workers and pending requests.
2. **Answer questions** from the codebase, official docs and reference projects; log the decision and send it to the same worker. Use [prove-me](prove-me.md) only for a high-impact uncertainty with evidence both ways. Settle every unreserved question yourself, even a hard one; never forward it ([Never Block on the Human](principles.md#never-block-on-the-human)). Reserved decisions go to Needs you while the worker finishes the rest.
3. **Review against the full contract,** never the summary: run the unit's VERIFY and acceptance checks yourself, read the diff against the family's behavior, and compare layout, naming, interface, error handling and wiring with the golden unit. An unauthorized difference is drift and fails the unit. Audit every acceptance item against evidence: uncertain or indirect evidence is not met, and success is never redefined around a smaller task. Each DECISION needs resolving evidence.
   - Pass: log the verdict with the commit, and fold lessons from its DECISIONs and concerns into later briefs' RULES. Worktree units reach the goal branch through the integration worker, in recorded order.
   - Fail: return it to the same worker with each failed item and its check; the fix is a new commit. A second failure replaces the worker with a sharper brief; a third re-scopes the unit.
4. **Regression gate** every three committed units and before stopping: hold dispatches, let running workers commit, run the full check, log the commit it ran on, resume. A later edit to a checked file voids that unit's verdict.
5. **Keep workers moving.** Read recent activity first: reads, commands and reasoning are progress; activity the brief rules out is drift and gets one follow-up restating the constraint. Past its expected duration with two idle ticks, or past twice it, a worker gets one follow-up, then replacement. A unit hitting the same blocker three times is **parked**: logged, added to Needs you, and the next ready unit goes out.
6. **Record:** rewrite Status, append the tick's rows, yield. Message the user for a new blocker, a Needs-you item or completion; otherwise stay silent.

The contract changes only by a logged decision within the allowed discretion, and the change re-verifies affected units. Acceptance never relaxes.

**Done when:** Status and `decisions.tsv` reflect the tick, due regression gates are run, and the turn yields cleanly.

## 7. Recovery

- **Pending requests** (answered per *Permission requests* in [delegation](delegation.md)): approve a worker's request only when `goal.md` records the user's approval for exactly that action. Deny a request the contract rules out and restate the constraint to the worker. Anything else goes to Needs you; a denial never authorizes another tool, provider or wider permission.
- **Provider failure:** read the real error. Retry a transient one once. On quota, rate-limit or repeated failure, re-dispatch the unit with the brief and its saved diff on the other default worker, then another model with the same role ([models](models.md)), and log the switch.
- **Replacement:** save the old worker's output, diff and failed checks, mark its work unverified, and stop it, confirming the stop before another worker takes its files. Brief the replacement with what remains and check its first writes.
- **Orchestrator failure:** a wake-up cannot add quota or move hosts. Write the state to `goal.md` and report the choices; restarting services, switching hosts or changing config as a shortcut is out of scope.

**Done when:** the failing request, provider, or worker is resolved, replaced, or logged in Needs you before work resumes.

## 8. Stop

- **Complete:** every unit committed or parked with its reason, the audit holds for every acceptance item, the final gate shows no failure beyond the baseline, and the cross-check has challenged the whole diff. Remove the wake-up and verify.
- **Cancelled:** remove the wake-up, stop this task's workers, keep their work.
- **Blocked only on the user:** remove the wake-up, surface the blocker once, rearm on the answer.

Final report, written to `report.md`: Status, commits in order with the diff stat from the start commit, every consequential decision with reason and evidence, and an **Attention** list of weak evidence, degraded supervision, waiting reserved decisions and anything unverified. The chat reply gives the result and what needs the user, and links the file.

**Clean up** a complete or cancelled run once the user has answered the report: move what lasts to its owner in the repository (a plan's checkboxes, a rule in its rules file, an open item where the project tracks them), then delete `.agents/goals/<slug>/`. A run blocked on the user keeps its folder, since `goal.md` is how it resumes.
- **Done when:** nothing in the repository points into the goal folder, the folder is gone, and `git status` shows no file from it.
