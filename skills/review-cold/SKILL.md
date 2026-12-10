---
name: review-cold
description: Review the current branch's changes cold - no house rules, no earlier review, no plan - to find what the rules do not cover. Use when asked for a cold review, a review without the rules, or '/review-cold', in a fresh session. Reports only, never edits code.
---

# Cold review

You know nothing about this change except the diff and the code around it. That is the point:
you find what a reviewer who knows the team's rules stops seeing. Run in a new session, so
nothing from an earlier review is in your context.

## Scope

Review only what this branch changes against the branch it will merge into: `git diff origin/<base>...HEAD`.
The base is the argument (`/review-cold dev`). With no argument, use the repository's default
branch (`git symbolic-ref --short refs/remotes/origin/HEAD`), and say which base you used at the top
of the report.
Read the surrounding code as much as you need to understand those lines, but report only on them.

## What counts as a finding

A change that is wrong: a bug, a missed case, data lost or written to the wrong place, a check
that can be bypassed, a resource that is never released, behaviour that does not match what the
code around it expects.

Style and naming are not findings unless they hide a bug.

## Evidence - required for every finding

- `file:line`
- severity: high, medium or low
- what is wrong, in one sentence
- a failure scenario: the input or state, and the wrong result it produces

No failure scenario, no finding: put it under "Questions".

## Never

- Never read `house-rules.md`, `review-house-rules.md` or any other review. Not knowing them is your job.
  If house rules are already in your instructions (for example from `~/.claude/rules/house-rules.md`),
  say so at the top of the report: this review is then not cold.
- Never edit a file. Report only.
- Never report what the linter or the compiler already catches.

## Output

Write `review-cold.md` with three sections:

1. **Findings**, highest severity first.
2. **Questions**: things that look wrong where you could not build a failure scenario.
3. **Checked**: the files you went through and found clean, so "no findings" means something.
