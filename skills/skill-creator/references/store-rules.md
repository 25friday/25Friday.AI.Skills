# Store rules

Rules for every skill in this collection. `scripts/quick-validate.ts` checks the ones a script can detect; follow the rest anyway.

## Layout

Each skill is one folder under `skills/`, installable on its own with `npx skills add`:

```
skills/<skill-name>/
  SKILL.md       required, the only .md at the root
  references/    *.md sub-documents, including copies of anything the skill links to
  scripts/       executables, lower-kebab-case (.py may use snake_case)
  assets/        templates, config and images the skill ships
  agents/        openai.yaml only (Codex invocation policy)
```

- **Self-contained:** a skill never links outside its own folder. When it needs another skill's procedure or a shared reference, copy the needed part into its `references/` and link it there, so the skill still works when installed alone.
- Secrets never go in the repository. Scripts read them from the environment.
- Manual-only skills carry `agents/openai.yaml` with `policy: allow_implicit_invocation: false` for Codex.

## SKILL.md frontmatter

```yaml
---
name: my-skill                   # must equal the folder name
description: What it does, then when to use it.
disable-model-invocation: true   # optional. true = only the user can run it (/my-skill)
argument-hint: "What to pass"    # optional, shown when the user types the command
metadata:                        # optional, machine-checkable prerequisites only
  requires:
    bins: [gh, jq]
    env: [SOME_API_KEY]
---
```

- `name` is lowercase and hyphenated, unique across the whole collection, and equal to the folder name.
- `description` is 40 to 1024 characters and is all an agent reads before choosing the skill. Model-invoked: third person, what it does, then `Use when …`, trigger words in the first 150 characters, about 200 characters for a single-purpose skill and up to about 500 for one that routes across several tools, every real trigger kept, no other skill's name. Full checklist: the audit checklist in `SKILL.md`.

## Writing

- Short is the goal. Fewer files: fold a small reference into its parent instead of splitting. No READMEs inside a skill folder.
- Name models by role alias (`worker`, `fast`, `deep`, `reviewer`), never by product name; the alias table lives in the skill's `references/models.md`. Starting, waking and watching agents live in `references/delegation.md`.
- No harness-specific tool names in generic skills; describe the capability instead ("the harness's question tool").
- Generic by default: say "the user" or "the owner", never a person's name, and keep personal info, machine names, local paths and project bias out.
- A skill holds the procedure and the current setup, organized by the things it covers; history and side notes stay out. Short gotchas (the non-obvious failure and the safe path) are fine.
- Paths inside a skill are relative to the skill folder: `scripts/do-it.ts` means `<skill>/scripts/do-it.ts`, even when written inside `references/`.
- Rewriting or merging a skill keeps every detail: cut buzzwords and repeats, restructure into tables for quick lookup, and carry each command, flag, name, value and caveat over.
- Skills adapted from an upstream collection keep their upstream wording; edit them only to fit these rules (links, tool names), and keep the credit in the repository README.
- Size warnings (over 2,000 words for `SKILL.md`, 5,000 for other docs, or 500 lines) are review prompts, not failures.

## Scripts

TypeScript run with Bun by default (`bun scripts/do-this.ts`), no build step, no `package.json` for a single file. Shell only for short wrappers; Python only when a required library has no usable JS equivalent or the script already is Python.

- Name the entry point after its action (`read-sessions.ts`, not `utils.ts`).
- Inputs as arguments or `assets/` config, credentials from the environment. Results to stdout, diagnostics to stderr, nonzero exit on failure.
- Prefer zero dependencies; declare any in `metadata.requires`.

## Naming and grouping

Lowercase, hyphen-separated, named after what it does. A prefix only for a real family (`github-*`, `write-*`).

Merge two skills only when they share the trigger, the outcome and the blast radius, and the merged `description` is still one clear sentence. A merged skill is a router table in `SKILL.md`, one row per mode; more than about six rows means two skills.
