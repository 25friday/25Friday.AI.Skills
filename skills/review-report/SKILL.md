---
name: review-report
description: Merge a rules review and a cold review of the same branch into one HTML report - found by both, only with the rules, only cold - with a verdict to mark on every finding. Use when both reviews exist and the user asks to merge them, for the review report, or '/review-report'.
---

# Review report

Two reviewers looked at the same change. You put their findings side by side so a person can
judge each one. You judge nothing yourself.

## Input

`review-house-rules.md` and `review-cold.md`, in the repository's root. If one is missing, say
which and stop.

## Matching

Two findings are the same when they point at the same place (same file, lines close together)
and describe the same problem. Same place, different problem: two findings. When unsure, keep
them apart and say so on both.

For a finding found by both, keep each reviewer's wording: the difference is useful.

## Before writing

Open the code at every `file:line` and check the line exists and shows what the finding
describes. A reference that does not match: keep the finding, mark it "line not found".

## Output

Write `review-report.html`, one self-contained file, no external scripts or fonts.

- At the top: the branch, the base, the date, and the counts per group.
- Three groups, in this order: **Found by both**, **Only with your rules**, **Only cold**.
  Then the two reviews' **Questions**, unmerged.
- Each finding: `file:line`, severity from each reviewer that found it, what is wrong, the
  failure scenario, and for the rules reviewer the rule and its example file.
- Each finding gets three buttons: **confirmed**, **wrong**, **not sure**. Clicking one marks
  the finding; a line at the top counts how many are judged and how each way.
- Readable: body text at 17px or larger, good contrast, works in a narrow browser pane.

## Never

- Never mark a verdict yourself, and never drop a finding because it looks weak.
- Never edit any file except `review-report.html`.
