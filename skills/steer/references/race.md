# Race lane

Spawn 2–3 competing workers on one hard task, investigation, or design, evaluate with evidence, and pick or graft the winner. Follows the shared rules in [steer](../SKILL.md).

## 1. Frame

Set four facts before launching:

1. **Artifact and done predicate:** exact deliverable (code patch, design sketch, benchmark, bug proof) and what passing means.
2. **Selection rule:** pick one:
   - `first pass`: ship the first independently verified `PASS` and cancel remaining workers.
   - `best-of`: drain all candidates, score against the rubric, pick the strongest.
   - `rank all`: drain all candidates and report every approach ranked.
   - `graft`: pick the strongest base and fold 1–2 winning ideas from losing candidates in by hand.
3. **Rubric:** 3–6 gradeable criteria (for example, depth, locality, seam placement, test pass, diff size). Keep the rubric with the coordinator; candidates see only the task and constraints.
4. **Runners and isolation:** pick 2–3 models (distinct model families for judgment or design; same model when generation-bound) and give each candidate its own worktree or `/tmp/steer-race-<slug>/candidate-<n>/`.

**Done when:** artifact, done predicate, selection rule, rubric, runners, and isolated paths are fixed.

## 2. Fan out

Launch all N candidates in parallel with standalone briefs carrying:

- Exact goal, shared grounding (file paths, commit SHAs for verification or measurement, and measurement method for benchmarks), and isolated output path or worktree.
- Distinct design constraints per candidate when exploring design space (for example, minimal interface vs. caller-optimized vs. port-based).
- Required report: verdict (`PASS` | `ISSUES` | `BLOCKED`), commit SHA or output path, verbatim verification output, and a short rationale naming rejected alternatives.

If a worker drops out, continue with N-1 and log the dropout.

**Done when:** the first `PASS` arrives (`first pass`) or every live candidate has returned.

## 3. Judge and pick

1. Require every brief-mandated SHA, method, and verbatim output; respawn a missing result once max, then record a gap (a gap is a failure, never a pass).
2. For `first pass`, verify the candidate directly on the real artifact; once green, cancel remaining workers.
3. For `best-of`, `rank all`, or `graft`, read every candidate end to end and score criterion by criterion. For high-stakes design bakeoffs, spawn one read-only cross-judge from a different model family than the coordinator to score candidates blindly by path label.
4. For `graft`, fold 1–2 winning ideas into the chosen base by hand under one coherent mental model. Ship consensus directly when candidates converge; reframe and re-run if wild divergence exposes an under-specified frame.

**Done when:** one winner (or ranked report) is selected with criterion-by-criterion evidence.

## 4. Verify and clean up

Run real verification on the final chosen or grafted artifact yourself. Archive losing worktrees and agents, and return one table: candidate, model, verdict, rubric score, chosen base (plus grafts), and any dropouts.

**Done when:** final verification is green, losing worktrees and agents are archived, and the summary table is returned.
