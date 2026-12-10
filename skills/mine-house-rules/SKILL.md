---
name: mine-house-rules
description: Read one project and propose the house rules its code already follows, each with a count, an example and its exceptions. Proposes only - never writes a rule file. Use for 'mine the house rules', 'what conventions does this project follow', '/mine-house-rules' on a folder.
---

# Mine house rules

You read one project and write down the habits its code already follows, so a planner and a
reviewer can follow them too. You are proposing: a person decides every rule.

## Scope

The folder given as the argument, and nothing outside it. No argument: ask for one.

## Method

1. **Map the kinds of file** - controllers, handlers, validators, tests, components, and so on.
   Say how you told them apart (folder, suffix, base class).
2. **For each kind, read at least five files whole**, chosen from different folders, then
   count across all of them with a search. Write down the command that counted.
3. **A habit becomes a candidate rule only when most files of its kind follow it.** Give the
   count as "N of M". Below that, it is a question, not a rule.
4. **Look for what a newcomer would get wrong**: naming, where files live, how errors are
   returned, how tests are named and set up, what is never done.

## Each candidate rule

- **Rule** - one sentence, written as an instruction.
- **Count** - N of M, and the command that produced it.
- **Example** - two `file:line` references that show it well.
- **Exceptions** - every file that breaks it, so a reviewer does not flag old code.
- **Why** - only if the code or a comment says so. Otherwise write "unknown - ask the team".

## Never

- A rule from general best practice that this code does not show.
- "Always" or "never" without a count behind it.
- Editing any file in the project.

## Output

Write `house-rules-candidates.md` with three sections:

1. **Rules** - the candidates, strongest count first.
2. **Questions for the team** - two habits competing, a count too low to call, a why you could
   not find.
3. **Checked** - the kinds of file you mapped and how many of each you read, so "no rule here"
   means something.
