# Models

Skills in this collection pick models by **role alias**, never by product name. Map each alias to a model your team can run; change this table, not the skills.

| Alias | Role | Example model | Reasoning |
| --- | --- | --- | --- |
| `worker` | Default implementation worker | Claude Opus | medium |
| `fast` | Mechanical code work: lint fixes, renames, codemods, tightly briefed slices | Claude Sonnet | low to medium |
| `deep` | Hardest research, planning and design | Claude Opus or GPT (highest tier) | high |
| `reviewer` | Independent review, cross-checks and adversarial verification | A different model family from the coordinator (GPT or Gemini when the coordinator is Claude) | high |

- **Reasoning level:** `low` for mechanical work, `medium` for implementation, fixes and tests, `high` for review, research and planning. A level the user names wins.
- **Independence:** a check that must be independent (a cross-check, a blind investigation, a review of a worker's output) runs on a different model family from the agent whose work it checks.
- **Fallback:** when a model fails, hits a quota or is unavailable, use another model with the same role and say which one ran.
