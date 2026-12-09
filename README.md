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

| Command | Purpose |
| --- | --- |
| `npx skills list` | List installed skills |
| `npx skills check` | Check for available updates |
| `npx skills update` | Update installed skills |
| `npx skills remove <skill-name>` | Remove a skill |
| `npx skills install` | Restore skills from `skills-lock.json` |

## Skills

| Skill | Description |
| --- | --- |
| *Coming soon* | The first skills are being prepared for release. |

## Repository structure

Every skill lives in its own folder under `skills/`. The folder name matches the skill's `name`.

```
skills/
└── <skill-name>/
    ├── SKILL.md        Required. Frontmatter and instructions
    ├── references/     Optional. Longer documents the skill links to
    └── scripts/        Optional. Helper scripts the skill runs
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

**3. Test it locally**

From the repository root:

```bash
npx skills add ./ --skill <skill-name>
```

Then open a pull request with the new skill and a row for it in the table above.

## License

Copyright 2026 25Friday. All rights reserved.
