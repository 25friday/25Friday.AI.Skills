// Rule helpers for guard.config.ts, and the compiler that turns it into guard.json.
//
//   cmd("gh pr", ["create", "merge"])   a command by its words; an array lists alternatives
//     .when("--force", "-f")            ...only when one of these flags follows
//   regex("psql .*drop database")       escape hatch: an extended regex at the start of a command
//
// After editing guard.config.ts, run `bun guard.ts`; guard.sh reads the guard.json it writes.

type Word = string | string[];
type Level = "deny" | "ask";
export type Policy = Partial<Record<Level, Record<string, Rule[]>>>;

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const alternatives = (word: Word) => (Array.isArray(word) ? `(${word.map(escape).join("|")})` : escape(word));

export class Rule {
  private flags: string[] = [];

  constructor(private readonly pattern: string, private readonly words: boolean) {}

  /** Only when one of these flags follows the command: cmd("git push").when("--force"). */
  when(...flags: string[]) {
    this.flags.push(...flags);
    return this;
  }

  compile() {
    const tail = this.flags.length
      ? ` (.* )?(${this.flags.map(escape).join("|")})([ =]|$)`
      : this.words ? "( |$)" : "";
    const regex = `^(${this.pattern})${tail}`;
    new RegExp(regex); // a typo fails the compile, not a live hook
    return regex;
  }
}

export const cmd = (...parts: Word[]) =>
  new Rule(parts.flatMap(part => (typeof part === "string" ? part.split(" ") : [part])).map(alternatives).join(" "), true);
export const regex = (pattern: string) => new Rule(pattern, false);
export const guard = (policy: Policy) => policy;

export function compile(policy: Policy) {
  const rules = (["deny", "ask"] as const).flatMap(level =>
    Object.entries(policy[level] ?? {}).flatMap(([reason, list]) =>
      list.map(rule => ({ level, regex: rule.compile(), reason }))));
  return `${JSON.stringify({ rules }, null, 2)}\n`;
}

if (import.meta.main) {
  const { default: policy } = await import("./guard.config.ts");
  await Bun.write(`${import.meta.dir}/guard.json`, compile(policy));
  console.log("guard.json written");
}
