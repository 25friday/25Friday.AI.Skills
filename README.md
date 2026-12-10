# 25Friday AI Skills

> A curated collection of agent skills from 25Friday, installable into Claude Code, Codex, Cursor and other coding agents with a single command.

Agent skills are small, self-contained packages of instructions that teach a coding agent how to carry out a specific task the same way every time. This repository holds the skills 25Friday builds and uses, packaged in the open [Agent Skills](https://agentskills.io) format so they install with the [`skills`](https://github.com/vercel-labs/skills) CLI and work across agents.

## Features

- **One command to install.** Add every skill, or only the ones you need, with `npx skills add`.
- **Works across agents.** The same skill installs into Claude Code, Codex, Cursor, OpenCode and the other agents the CLI supports.
- **Plain Markdown.** Each skill is a folder with a `SKILL.md` file, so it is easy to read, review and change.
- **Pinned and reproducible.** Project installs are recorded in `skills-lock.json`, so a team gets the same version of every skill.

## Installation

**Requirements:** Node.js 22.20 or later.

**Install from the full catalog**

```bash
npx skills add 25friday/25Friday.AI.Skills
```

The CLI lists the available skills and the coding agents it found on your machine, and installs your choices into the current project.

**Install one skill for one agent**

```bash
npx skills add 25friday/25Friday.AI.Skills --skill <skill-name> -a claude-code
```

**Install for every project**

```bash
npx skills add 25friday/25Friday.AI.Skills -g
```

The `-g` flag installs into your user directory, so the skill is available in every project.

## Usage

Once installed, a skill is picked up by the agent automatically. The agent reads each skill's `description` and loads the full instructions when a task matches. You can also call a skill by name in agents that support it, for example `/<skill-name>` in Claude Code.

```bash
npx skills list                 # List installed skills
npx skills check                # Check for available updates
npx skills update               # Update installed skills
npx skills remove <skill-name>  # Remove a skill
npx skills install              # Restore skills from skills-lock.json
```

## Skills

### Planning and design

- **[show-me](skills/show-me)**: Previews a change before it is built: a file tree of new, changed and deleted files, a before/after snippet per file, reused helpers and affected callers, then waits for approval.
- **[grill-me](skills/grill-me)**: Interviews the user in rounds about a plan or decision until every open question is settled, with a recommended answer for each, and saves the discussion verbatim.

### Multi-agent orchestration

- **[coordinate](skills/coordinate)**: Runs worker agents on a coding task while a read-only adversarial reviewer catches scope creep, drift and reinvention on each small delta before the code lands.
- **[steer](skills/steer)**: Steers several worker agents on one task in three lanes: parallel splits, competing attempts or model bakeoffs, and long unattended goal runs.
- **[handoff](skills/handoff)**: Compacts the current conversation into a handoff document another agent can pick up.

### Verification and quality

- **[green](skills/green)**: Runs and repairs the repository's complete local CI gate across all workspaces until every required check passes from a clean start.
- **[prove-me](skills/prove-me)**: Verifies a claim, bug report or explanation with two independent, blind adversarial investigators and tiered evidence.
- **[correct](skills/correct)**: Finds recurring agent mistakes in a repository and blocks each class through architecture, types, lints or tests proven against past errors.

### House-rules code review

- **[mine-house-rules](skills/mine-house-rules)**: Reads one project and proposes the house rules its code already follows, each with a count, an example and its exceptions. Proposes only; a person confirms every rule.
- **[review-house-rules](skills/review-house-rules)**: Reviews the current branch's changes against the team's confirmed house rules, citing the rule and its example file for every finding. Reports only.
- **[review-cold](skills/review-cold)**: Reviews the same changes in a fresh session with no house rules or earlier review, to find what the rules do not cover. Reports only.
- **[review-report](skills/review-report)**: Merges the house-rules and cold reviews into one self-contained HTML report (found by both, only with the rules, only cold) with a verdict to mark on every finding.

### GitHub workflow

- **[github-babysit-pr](skills/github-babysit-pr)**: Watches a pull request until it is ready: required checks green, review bots finished, threads resolved, branch up to date with its base.
- **[write-for-prs](skills/write-for-prs)**: Drafts and posts GitHub comments, review replies and thread resolutions, with secret checks and post-verification.

### Skill authoring

- **[skill-creator](skills/skill-creator)**: Creates, edits, audits and validates skills against the collection's writing rules, including description discovery tests.
- **[write-for-agents](skills/write-for-agents)**: Rules for wording any document an agent reads: skill descriptions as triggers, progressive disclosure, invocation choice and router skills.

Each skill is self-contained: anything it links to is bundled in its own `references/` folder, so it works when installed alone. Skills that delegate to other agents pick models by role (`worker`, `fast`, `deep`, `reviewer`); map those roles to your own models in the skill's `references/models.md`.

## Hooks

A small safety guard that checks every shell command before it runs, in Claude Code, Codex, Cursor, Grok and Pi. Hooks are not skills, so `npx skills add` does not install them. Install them from a clone of this repository with [Bun](https://bun.sh) and `jq`:

```bash
git clone https://github.com/25friday/25Friday.AI.Skills.git
bun 25Friday.AI.Skills/hooks/sync.ts --dry-run   # Show what would change
bun 25Friday.AI.Skills/hooks/sync.ts             # Install or update
```

`sync.ts` copies the guard to `~/.agents/hooks` and adds it to every harness it finds, keeping your other hooks. Run it again to update. The starter rules deny database drops and ask before a force push or opening or merging a pull request; add your own in `~/.agents/hooks/guard.config.ts`. See [hooks/](hooks) for the rule syntax and what each harness supports.

> **macOS and Linux only.** The guard is a bash script and the configs point at `~/.agents/hooks`; Windows needs its own adaptation.

## Repository structure

Every skill lives in its own folder under `skills/`. The folder name matches the skill's `name`. The safety guard lives in `hooks/`.

```
skills/
└── <skill-name>/
    ├── SKILL.md        Required. Frontmatter and instructions
    ├── references/     Optional. Longer documents and bundled copies of anything the skill links to
    └── scripts/        Optional. Helper scripts the skill runs
hooks/
├── guard.config.ts     The guard's rules
├── guard.sh            The guard every harness runs
├── install/            The hook entry for each harness
└── sync.ts             Installs the guard into every harness
```

## Creating a skill

**1. Create the folder and template**

```bash
cd skills
npx skills init <skill-name>
```

**2. Write the `SKILL.md`**

```markdown
---
name: <skill-name>
description: What the skill does, and when the agent should use it.
---

# <Skill Name>

Step-by-step instructions for the agent.
```

| Field | Required | Notes |
| --- | --- | --- |
| `name` | Yes | Lowercase letters and hyphens. Must match the folder name. |
| `description` | Yes | What the skill does and when to use it. The agent relies on this to decide when to load the skill. |
| `metadata.internal` | No | Set to `true` to hide a skill that is still in progress. |

**3. Validate and test it locally**

From the repository root:

```bash
bun skills/skill-creator/scripts/quick-validate.ts skills/<skill-name>
npx skills add ./ --skill <skill-name>
```

The validator checks the frontmatter, that `name` matches the folder, and that every link resolves inside the skill folder. A skill never links outside its own folder; copy what it needs into its `references/` instead.

Then open a pull request with the new skill and a row for it in the table above.

## Credits

Some skills are adapted from open-source collections, used under the MIT License:

- [pstack](https://github.com/cursor/plugins/tree/main/harness/pstack/claude-code) by Lauren Tan, [MIT](https://github.com/cursor/plugins/blob/main/harness/pstack/claude-code/LICENSE) license: `correct`, and the architecture and principle references bundled in `steer` and `correct`
- [mattpocock/skills](https://github.com/mattpocock/skills) by Matt Pocock, [MIT](https://github.com/mattpocock/skills/blob/main/LICENSE) license: `handoff`, `grill-me`, `write-for-agents`, and the writing references bundled in `skill-creator`
- [scanr](https://github.com/nikuscs/scanr), [MIT](https://github.com/nikuscs/scanr/blob/main/LICENSE) license: the TypeScript code scan reference bundled in `show-me`, `coordinate` and `steer`

The full license texts are in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

## License

Copyright 2026 25Friday. All rights reserved, except for the third-party material listed under Credits, which remains under its original license.
