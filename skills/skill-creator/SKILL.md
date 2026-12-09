---
name: skill-creator
description: "Owns every change to a skill in the skill store: creates, edits, trims, restructures, repairs, audits and validates skills and their bundled references and scripts against the store's writing rules, including description discovery tests. Use for any skill change, new or existing, choosing whether a skill is model- or user-invoked, or a review-only skill audit."
---

# Skill creator

The collection's rules live in [store rules](references/store-rules.md); its *Writing* section and the [audit checklist](#audit-checklist) below are the bar every edit must meet. Skills adapted from an upstream collection keep their upstream wording unless the user asks.

**Audit only** (review, no edits): read the skill and every resource it ships, run step 4's checks, and report each failed [audit checklist](#audit-checklist) item with file, line and the fix. **Audit and fix**: same read, then steps 3 and 4.

1. Define the task.
   - Read the existing skill and every resource it ships in full; for a new skill, check whether an existing one can cover the request.
   - For a durable rule, find its existing owner first: global or project instructions, or the owning domain skill (see [write-for-agents](references/write-for-agents.md#pruning)). No catch-all shared policy files.
   - Identify distinct workflow branches, without treating synonyms as separate cases.
   - **Done when:** each branch has a trigger, expected result, and destination.
2. Choose invocation and structure.
   - Read [write-for-agents](references/write-for-agents.md) and its [skill mechanics](references/skill-mechanics.md) for writing, frontmatter and invocation.
   - New skill: recommend a name and family from the [store rules](references/store-rules.md#naming-and-grouping), then ask whether agents may invoke it automatically or only the user. Automatic: omit `disable-model-invocation` and write a trigger description. Manual-only: set it to `true` and write a human-facing summary. On edits, keep the existing invocation policy.
   - Shared procedure in `SKILL.md`, branch detail in `references/`, helpers in `scripts/`, output resources in `assets/`. Prefer folding a small reference into its parent over adding a file.
   - **Done when:** the name and invocation match the user's choice and every resource has a purpose and a pointer.
3. Write or edit.
   - Skills in this collection live in `skills/<name>/`, with the folder named after the skill; skills owned by another repository follow that repository's conventions.
   - Keep skills generic by default: say `the user` or `the owner`, never a person's name, and strip project-specific bias or private local assumptions unless the file is an explicit personal voice, bot soul, or literal account/sender record.
   - Cut what does not change the agent's behavior: repeated rules, restated defaults, history, generic knowledge. Name models by role alias, never by product name, and keep the alias table and agent wiring in the skill's own `references/models.md` and `references/delegation.md`.
   - A correction lands as current truth: rewrite the sentence it fixes and drop the old wording, with no dates, ticket ids or incident stories. A repeated lesson sharpens the existing rule instead of adding one.
   - Rewriting or trimming keeps every command, flag, path, value and caveat that still holds. Before saving a rewrite, diff old against new and confirm each of those, and every never, only and ask-before rule, survived.
   - **Done when:** the saved instructions cover every branch, pass the audit checklist, and say nothing twice.
4. Verify and link.
   - Run `bun scripts/quick-validate.ts <skill-directory>`. It checks frontmatter and naming (the name must equal the folder), plus the store rules it can detect: harness tool names, home paths, private terms listed in `SKILL_PRIVATE_TERMS`, READMEs, and links that leave the skill folder or do not resolve, and warns on description rules. Fix every failure and every warning. Also run touched helpers, since syntax checks do not prove behavior.
   - From the repository root, run `npx skills add ./ --list` and confirm the skill is listed under its name.
   - Validation proves shape, not behavior. For a new or rewritten model-invoked skill, give a fresh agent a realistic request and the skill, without the intended answer, and read what it did.
   - For a new or rewritten model-invoked description, test discovery: a few prompts that should fire it and a few near-misses, each in a fresh one-turn session with stdin closed (`claude -p "<prompt>" < /dev/null`; without it, a run inside a read loop swallows the rest of the input). Check which skill fired.
   - **Done when:** validation passes, the CLI lists the skill, references resolve, helpers work, and discovery tests match the saved skill.

## Audit checklist

Every item is pass or fail. Fix or report each failure.

**Description**
- [ ] Model-invoked: third person, what it does first, then `Use when …` with one phrase per distinct case. Trigger words sit in the first 150 characters. Keep every distinct trigger the user actually says (names, sites, quoted asks): about 200 characters for a single-purpose skill, up to about 500 for a skill that routes across several tools or sites. Never cut a real trigger to hit a number. A skill that owns a whole domain says so first ("every task done in a browser", "any machine lookup") and lists examples after, so unlisted asks still route to it.
- [ ] Manual-only (`disable-model-invocation: true`): a one-line human summary, no trigger list.
- [ ] Names no other skill. States a boundary (`Not for …`) only where misrouting is likely.
- [ ] No marketing words, no vague verbs ("helps with"), no `<` or `>`.

**Body**
- [ ] Starts with what to do. Routing lives in the description: no "When to use" section.
- [ ] The rules that matter most sit near the top; long skills lose their tail after context compaction.
- [ ] Multi-step workflows use numbered steps, each ending in a checkable **Done when:**. Reference-only skills and one-line steps skip it.
- [ ] Strictness matches risk: exact commands for fragile or destructive steps, one default with an escape hatch instead of a menu of equal options.
- [ ] Each rule is an imperative, plus one short clause of why when the reason is not obvious. All-caps MUST, ALWAYS or NEVER only on a rule where a miss causes damage.
- [ ] Gotchas, if any, are short: the non-obvious failure and the safe path.
- [ ] No history, dates, ticket ids or "why we built this"; a `checked <date>` stamp on a volatile outside fact and an upstream issue the agent can recheck stay. No rule the model follows by default; no fact the environment answers in one lookup; nothing said twice; one term per concept.
- [ ] Points to another skill only when the workflow needs it, and copies what it needs into `references/` so the skill works when installed alone.
- [ ] About 100 lines for a simple skill, 200 for a complex one; branch-only detail moves to `references/`.

**Resources**
- [ ] Every reference is linked from `SKILL.md` with when to read it, one level deep. Files over 100 lines open with a short contents list.
- [ ] Every file has a purpose and a pointer; no orphans, no READMEs.
- [ ] Scripts: the skill says run or read; scripts take no interactive input, print data to stdout and diagnostics to stderr, keep output bounded, and fail with an actionable message and nonzero exit. New scripts also offer `--help`.

**Store**
- [ ] `quick-validate.ts` passes with no warnings and `npx skills add ./ --list` lists the skill.
- [ ] Model-invoked: the discovery test from step 4 fires the skill on its prompts and stays quiet on near-misses.

## Skeleton

```md
---
name: do-thing
description: Does X for Y. Use when the user asks to …, or …
---

# Do thing

1. Step. **Done when:** …
2. Step. **Done when:** …
```
