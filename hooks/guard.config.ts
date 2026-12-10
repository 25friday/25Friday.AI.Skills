// Guard rules, shared by Claude Code, Codex, Cursor, Grok and Pi.
//
// After an edit:  bun guard.ts
//
// Each list is keyed by the reason the agent sees.
//   deny  blocks everywhere.
//   ask   shows an approval prompt in Claude Code, Grok and Pi; Codex and Cursor cannot ask
//         from a hook, so there it is denied.

import { cmd, guard, regex } from "./guard.ts";

export default guard({
  deny: {
    "database drops are blocked": [
      cmd(["dropdb", "dropuser"]),
      regex("psql .*(drop|DROP) (database|DATABASE|table|TABLE)"),
    ],
  },
  ask: {
    "force push needs your approval": [cmd("git push").when("--force", "-f")],
    "opening or merging a pull request needs your approval": [cmd("gh pr", ["create", "merge"])],
  },
});
