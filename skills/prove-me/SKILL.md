---
name: prove-me
description: "Verify a claim, bug report, or explanation using two independent blind adversarial investigators and tiered evidence."
disable-model-invocation: true
---

# Prove me

## 1. Frame the question

Identify the claim, suspected bug, disputed explanation, or uncertainty from the user's request and relevant material (any topic, including code). If the target is clear from the conversation, proceed; ask only when materially different questions could be intended.

Turn the claim into a neutral, answerable question. Preserve its scope, conditions, versions, dates, and raw observations. Treat the claim as unverified, regardless of who made it. For a suspected bug, distinguish observed behavior from expected behavior and establish what defines that expectation.

List the premises the claim rests on: which component, interface, version, or path it assumes. When a premise could be wrong, make it part of the question, so investigators can reject the framing, not only the details.

Pin the target: the commit, package version, or date the claim is about, and for code the scenario's real entry point (for example the WebSocket path, not HTTP). When the target moves during the run, re-check the claims against the new pin.

**Done when:** the question is bounded, the target is pinned, and supporting or contradicting evidence could change the answer.

## 2. Prepare two independent investigations

Follow [delegation](references/delegation.md) for every launch, follow-up, and cleanup.

- **Exactly two investigators,** in parallel, on models other than yours, picked by role from [models](references/models.md) through the live catalog (prefer two different families). A model fails → another non-coordinator model; two sessions of the same alternative beat using your own model, which is the last resort. Report the actual models and any fallback.
- **Fresh, blind contexts:** only the brief below and the operating rules, no conversation history. If the harness cannot isolate earlier conclusions, say so and do not call the review blind.
- **Adversarial, not predetermined:** both seek supporting evidence, counterexamples and alternative explanations, challenging their own assumptions too. They do not see each other's reports before submitting. Give concrete instructions, never a fan-out skill; investigators spawn no agents.

Use the same neutral core brief for both:

```text
QUESTION: The exact question or unverified claim, with scope and conditions.
MATERIAL: Raw inputs, observations, logs, relevant files, versions, dates, URLs.
PIN: Commit, version, or date under examination, and the scenario's entry point.
LEADS: Optional reference paths or search starting points; incomplete, not conclusions.
METHOD: First map the option space yourself, before reading MATERIAL's conclusions:
        the ways this can be done or reached, starting with how the system's own
        first-party tools do it. For code, trace the path from the entry point to
        the claim site, file:line per hop at PIN. Then test the claim, check that
        its scope covers the right option, and seek evidence both ways.
BOUNDARIES: Copy the read-only investigation rules from section 3 into this brief.
REPORT: Verdict; a claims table (claim | traced path | proof level | command and
        result); contrary evidence, alternative explanations, limitations, and
        what remains unknown.
```

Omit the coordinator's preferred answer, reasoning chain, proposed fix, confidence, and summaries of earlier investigations. Include enough surrounding material to avoid cherry-picking. When reviewing an argument itself, include it as the object under examination, clearly labeled as unverified material.

LEADS never narrow the search. Do not pass only paths taken from the material under review; each investigator must cite at least one decisive source that is not in LEADS.

**Done when:** two independent tasks are accepted, their handles and actual models are recorded, and both have the question, material, and boundaries.

## 3. Investigate within read-only boundaries

Apply these rules to both investigators and the coordinator:

- **Sources:** relevant local files, and web search for externally checkable facts (primary sources and official docs first, checked for the real version and date). Keep private material out of public queries; no web access → say so. Cite `file:line` locally and direct URLs externally. Separate observation, documented behavior, inference and untested hypothesis; a generic doc does not prove a local bug.
- **For code, the traced path is the evidence:** a function counts only when the path from the pinned entry point reaches it. Grep hits, vendored or minified lines and existing names are scouting, not proof.
- **Proof levels:** **L0** inference; **L1** source read along the traced path; **L2** the real code executed in isolation, mocking only boundaries such as network or storage, never the code under question; **L3** end to end in the real runtime. A claim about runtime behavior is supported only at L2 or above; below that, report it as untested.
- **Read-only:** experiments write only inside `mktemp -d /tmp/prove-me.XXXXXX`, with copied or synthetic inputs, no live services and no production credentials; inspect commands and test setup first, since a temp folder alone does not stop outside writes. Dependencies and caches stay in that folder. Projects, configs, credentials, databases and external systems stay unchanged: no fixes, commits, deploys, messages or destructive actions. Anything beyond this goes to the coordinator for the user's permission.
- Report exact commands, results and reproduction limits. Failing to reproduce is not proof of absence; an unrun test is not evidence of success.

Recover failed tasks with the model fallback above without duplicating active work. A launch error or timeout is not an investigative verdict; if two reports cannot be obtained, report incomplete verification.

**Done when:** each investigator returns an evidenced report or a named blocker, with all experiments confined to permitted resources.

## 4. Reconcile and report

Read both reports before deciding. Inspect the decisive citations, local evidence, and test results yourself, and re-run each decisive L2 or L3 command. Agreement alone is not proof, especially when both reports depend on the same source or assumption. A claim keeps the lowest proof level you confirmed, whatever the investigators asserted; an investigator's in-progress notes carry no level until its completed report states one.

If reports conflict, isolate the factual disagreement. Use at most one focused follow-up round, giving the relevant evidence and asking what would resolve it without steering toward your preferred answer. Follow [delegation](references/delegation.md) for follow-ups or fresh delegated rounds. Mark this round as informed by the initial reports. If still unresolved, preserve the disagreement rather than forcing consensus.

Report concisely:

- **Verdict:** supported, contradicted, partly supported, or inconclusive, scoped to the question.
- **Evidence:** the claims table (claim | traced path | proof level | command and result) at the pinned target, plus decisive source links.
- **Independent checks:** each investigator's model, conclusion, and material disagreement; disclose fallback or context limitations.
- **Limits:** what was not tested or established, what the question's framing excluded, and the smallest next check if needed. A verdict on claims as written says nothing about alternatives outside them.

Text the user will post or send (review comments, replies) carries only L2 or higher claims; label any lower claim as untested in the text, or leave it out.

Correct the coordinator's earlier statement when the evidence warrants it. Propose follow-up work separately; verification does not authorize implementing a fix. Capture enough evidence in the response before cleaning up only task-owned temporary files and stopping or closing only task-owned agents through the harness.

**Done when:** the user has an evidence-backed answer with uncertainty intact, and task-owned resources are accounted for.
