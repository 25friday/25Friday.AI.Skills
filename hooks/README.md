# Hooks

A small safety guard that checks every shell command an agent runs, before it runs. One script serves Claude Code, Codex, Cursor, Grok and Pi. It catches agent mistakes, not attackers.

> **macOS and Linux only.** The guard is a bash script, and the configs call it by a Unix path. Windows is not supported yet and needs its own adaptation (a PowerShell guard, or running the harness inside WSL).

The starter rules are deliberately few: database drops are denied, and force pushes and opening or merging a pull request ask first. Add your own in `guard.config.ts`.

## Install

**Requirements:** [Bun](https://bun.sh) and `jq`.

```bash
git clone https://github.com/25friday/25Friday.AI.Skills.git
bun 25Friday.AI.Skills/hooks/sync.ts --dry-run   # see what would change
bun 25Friday.AI.Skills/hooks/sync.ts             # install
```

`sync.ts` copies the guard to `~/.agents/hooks`, compiles the rules, and adds the hook to every harness it finds. Your other hooks and settings stay as they are. Run it again to update; it never adds the guard twice and never overwrites your `~/.agents/hooks/guard.config.ts`.

- **Claude Code:** `~/.claude/settings.json`. Ask shows an approval prompt.
- **Codex:** `~/.codex/hooks.json`, and `hooks = true` under `[features]` in `config.toml`. Trust the hook once in `/hooks`. Ask becomes deny.
- **Cursor:** `~/.cursor/hooks.json`. Ask becomes deny.
- **Grok:** nothing extra, since Grok runs the hooks in `~/.claude/settings.json` (without Claude Code: `~/.grok/hooks/guard.json`). Ask shows an approval prompt.
- **Pi:** `~/.pi/agent/extensions/guard.ts`. Ask shows an approval prompt.

To wire a harness by hand instead, copy its file from [`install/`](install) into the config above.

## Add a rule

Edit `~/.agents/hooks/guard.config.ts`, then compile it:

```bash
bun ~/.agents/hooks/guard.ts
```

```ts
deny: {
  "database drops are blocked": [cmd(["dropdb", "dropuser"])],
},
ask: {
  "force push needs your approval": [cmd("git push").when("--force", "-f")],
},
```

- `cmd("gh pr", ["create", "merge"])` matches a command by its words; an array lists alternatives.
- `.when("--force")` matches only when one of these flags follows.
- `regex("psql .*drop table")` is the escape hatch: an extended regex matched at the start of a command.

Each list is keyed by the reason the agent sees. `deny` blocks everywhere. `ask` prompts where the harness can, and is denied in Codex and Cursor, which cannot ask from a hook.

## How it works

```
guard.config.ts   the rules: edit this file
guard.ts          rule helpers and the compiler; `bun guard.ts` writes guard.json
guard.json        generated, read by guard.sh
guard.sh          the engine: splits the command line, matches each command, replies in each harness's format
install/          the hook entry for each harness, merged by sync.ts
sync.ts           installs and updates everything
```

**Limits:** commands inside scripts, `bash -c '…'` and heredocs are not checked, and the guard checks shell commands only, not file edits.
