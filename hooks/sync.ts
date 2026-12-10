// Installs the guard and wires it into every harness found on this machine.
//
//   bun hooks/sync.ts             install or update
//   bun hooks/sync.ts --dry-run   print what would change, write nothing
//
// Run it again after editing guard.config.ts, or after pulling a new version. It copies
// the guard to ~/.agents/hooks (an existing guard.config.ts there is kept: it is yours),
// compiles guard.json, and merges install/* into each harness's config. Other hooks in
// those configs stay; an older guard entry is replaced, never duplicated.

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

if (process.platform === "win32") throw new Error("The guard is a bash script: macOS and Linux only. Windows needs its own adaptation.");

const home = homedir();
const source = import.meta.dir;
const target = join(home, ".agents/hooks");
const dryRun = process.argv.includes("--dry-run");

function write(path: string, content: string, why: string) {
  if (existsSync(path) && readFileSync(path, "utf8") === content) return;
  console.log(`${dryRun ? "would update" : "updated"} ${path.replace(home, "~")} (${why})`);
  if (dryRun) return;
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

const readJson = (path: string) => (existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : {});
const isGuard = (entry: any) => JSON.stringify(entry).includes("/hooks/guard.sh");

/** Merges a snippet's hooks into a config file: drops the old guard entries, adds the new ones. */
function mergeHooks(path: string, snippet: string) {
  const config = readJson(path);
  const patch = JSON.parse(readFileSync(join(source, "install", snippet), "utf8").replaceAll("~/", `${home}/`));
  const { hooks, ...rest } = patch;
  Object.assign(config, { ...rest, ...config });
  config.hooks ??= {};
  for (const [event, entries] of Object.entries<any[]>(hooks)) {
    config.hooks[event] = [...(config.hooks[event] ?? []).filter((entry: any) => !isGuard(entry)), ...entries];
  }
  write(path, `${JSON.stringify(config, null, 2)}\n`, `guard hook from install/${snippet}`);
}

// 1. The guard itself.
for (const file of ["guard.sh", "guard.ts"]) write(join(target, file), readFileSync(join(source, file), "utf8"), "guard");
const config = join(target, "guard.config.ts");
if (!existsSync(config)) write(config, readFileSync(join(source, "guard.config.ts"), "utf8"), "starter rules");
if (!dryRun) {
  Bun.spawnSync(["chmod", "+x", join(target, "guard.sh")]);
  const compiled = Bun.spawnSync(["bun", join(target, "guard.ts")]);
  if (compiled.exitCode !== 0) throw new Error(`guard.config.ts did not compile:\n${compiled.stderr}`);
}

// 2. Each harness, only when it is installed.
const has = (dir: string) => existsSync(join(home, dir));

if (has(".claude")) mergeHooks(join(home, ".claude/settings.json"), "claude-code.json");

if (has(".codex")) {
  mergeHooks(join(home, ".codex/hooks.json"), "codex.json");
  const tomlPath = join(home, ".codex/config.toml");
  const toml = existsSync(tomlPath) ? readFileSync(tomlPath, "utf8") : "";
  const features = toml.match(/^\[features\]\n(?:(?!\[).*\n?)*/m)?.[0];
  if (!features || !/^hooks\s*=\s*true/m.test(features)) {
    const next = !features
      ? `${toml.trimEnd()}\n\n[features]\nhooks = true\n`
      : toml.replace(features, /^hooks\s*=.*$/m.test(features)
        ? features.replace(/^hooks\s*=.*$/m, "hooks = true")
        : features.replace("[features]\n", "[features]\nhooks = true\n"));
    write(tomlPath, next.trimStart(), "turn on hooks");
    console.log("  Codex: trust the new hook once in /hooks");
  }
}

if (has(".cursor")) mergeHooks(join(home, ".cursor/hooks.json"), "cursor.json");

// Grok already runs the hooks in ~/.claude/settings.json; it needs its own file only without Claude Code.
if (has(".grok") && !has(".claude")) {
  const grok = readFileSync(join(source, "install/claude-code.json"), "utf8")
    .replace("--runtime claude", "--runtime grok").replaceAll("~/", `${home}/`);
  write(join(home, ".grok/hooks/guard.json"), grok, "guard hook");
}

if (has(".pi/agent")) {
  write(join(home, ".pi/agent/extensions/guard.ts"), readFileSync(join(source, "install/pi.ts"), "utf8"), "guard extension");
}

console.log(dryRun ? "dry run: nothing written" : "guard installed ✓");
