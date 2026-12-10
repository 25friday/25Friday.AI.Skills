---
name: review-house-rules
description: Review the current branch's changes against our house rules. Use when asked to 'review against our rules', or before opening a pull request. Reports only, never edits code.
---

# House rules review

This reviewer knows your house rules and nothing about why the code was written. A second,
cold reviewer on another model covers what this one cannot see.

## Scope

Review only what this branch changes against the branch it will merge into: `git diff origin/<base>...HEAD`.
The base is the argument (`/review-house-rules dev`). With no argument, use the repository's default
branch (`git symbolic-ref --short refs/remotes/origin/HEAD`), and say which base you used at the top
of the report.
Read the surrounding code as much as you need to understand those lines, but report only on them.

## What counts as a finding

Read your house rules first: `~/.claude/rules/house-rules.md`, or `house-rules.md` in the
repository's root if that is where they are. Read the file even if the rules are already in your
context, so you work from its exact text. They are the rules your team confirmed from the code
scan, each with its count and an example file. No house rules found: say so and stop. A finding is a change that breaks one of those rules.

For every finding, name the rule and point at its example file, so the author can see how the rest
of the codebase does it.

## Evidence - required for every finding

- `file:line`
- the rule it breaks, and its example file
- severity: high, medium or low
- what is wrong, in one sentence
- a failure scenario where there is one: the input or state, and the wrong result it produces

If you are not sure the rule applies here, it is not a finding. Put it under "Questions".

## Never

- Never edit a file. Report only.
- Never report what the linter or the compiler already catches.
- Never apply a rule that is not in `house-rules.md`, however good the practice.

## Output

Write `review-house-rules.md` with three sections:

1. **Findings**, highest severity first.
2. **Questions**: things that look wrong but where you are not sure a rule applies.
3. **Checked**: the files and rules you went through and found clean, so "no findings" means something.
