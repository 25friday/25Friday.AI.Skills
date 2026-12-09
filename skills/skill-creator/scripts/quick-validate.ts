#!/usr/bin/env bun
// Quick validation for a skill folder: frontmatter shape, name and description,
// plus the writing rules from references/store-rules.md that a script can check.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";

const MAX_SKILL_NAME_LENGTH = 64;
const MAX_DESCRIPTION_LENGTH = 1024;
const MIN_DESCRIPTION_LENGTH = 40;
// Single-purpose skills aim for about 200; routers keep every trigger up to about 500.
const DESCRIPTION_TARGET = 500;

const ALLOWED_PROPERTIES = ["argument-hint", "description", "disable-model-invocation", "metadata", "name"];
const HARNESS_TOOL_NAMES = ["AskUserQuestion", "TodoWrite", "UpdateSkill", "request_secret", "subagent_type"];
const SKIPPED_FOLDERS = new Set(["data", "node_modules", "vendor", ".git"]);
const LOCAL_HOME_PATH_RE = /\/Users\/(?!Shared\b)[A-Za-z0-9._-]+\b|\/home\/[a-z_][a-z0-9_-]*\b|C:\\Users\\/;
const BOLD_SKILL = /(?<!\b[Aa]n? )\*\*([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\*\* skill\b/g;
// "per the Subagents section", "see the X section", "the X section of <skill>".
const SECTION_REF = /\b(?:per the|see the|the) ((?:[A-Z][\w-]*)(?: [A-Z][\w-]*)*) section(?= of\b)|\b(?:per the|see the) ((?:[A-Z][\w-]*)(?: [A-Z][\w-]*)*) section\b/g;
const MARKDOWN_LINK = /\]\(([^)\s]+)\)/g;

/** Words that must never appear in a published skill: names, hosts, emails. Comma-separated in SKILL_PRIVATE_TERMS. */
function privateTerms(): RegExp | undefined {
  const terms = (process.env.SKILL_PRIVATE_TERMS ?? "").split(",").map(term => term.trim()).filter(Boolean);
  if (!terms.length) return undefined;
  return new RegExp(`\\b(?:${terms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`, "i");
}

/** The text between the opening and closing `---` fences, or undefined. */
export function extractFrontmatter(content: string): string | undefined {
  const lines = content.split("\n");
  if (lines[0]?.trim() !== "---") return undefined;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === "---") return lines.slice(1, i).join("\n");
  }
  return undefined;
}

/** GitHub-style anchor slug of a heading. */
function slug(heading: string): string {
  return heading.toLowerCase().replace(/[`*_]/g, "").replace(/[^\p{L}\p{N} -]/gu, "").trim().replace(/ /g, "-");
}

/** Heading texts of one markdown file. */
function headingsIn(file: string): string[] {
  if (!existsSync(file)) return [];
  return [...readFileSync(file, "utf8").matchAll(/^#{1,6}\s+(.+?)\s*#*\s*$/gm)].map(match => match[1]!);
}

/** Lowercased heading texts of every markdown file under a folder. */
function headingsOf(directory: string): Set<string> {
  const headings = new Set<string>();
  if (!existsSync(directory)) return headings;
  for (const file of new Bun.Glob("**/*.md").scanSync({ cwd: directory })) {
    for (const heading of headingsIn(join(directory, file))) headings.add(heading.toLowerCase());
  }
  return headings;
}

export function validateSkill(skillPath: string): [boolean, string] {
  const manifest = join(skillPath, "SKILL.md");
  if (!existsSync(manifest)) return [false, "SKILL.md not found"];

  let content: string;
  try {
    content = readFileSync(manifest, "utf8").replace(/^\uFEFF/, "");
  } catch (error) {
    return [false, `Could not read SKILL.md: ${(error as Error).message}`];
  }

  const text = extractFrontmatter(content);
  if (text === undefined) return [false, "Invalid frontmatter format"];

  let frontmatter: unknown;
  try {
    frontmatter = Bun.YAML.parse(text.replace(/\r\n/g, "\n"));
  } catch (error) {
    return [false, `Invalid YAML in frontmatter: ${(error as Error).message}`];
  }
  if (!frontmatter || typeof frontmatter !== "object" || Array.isArray(frontmatter)) {
    return [false, "Frontmatter must be a YAML dictionary"];
  }
  const fields = frontmatter as Record<string, unknown>;

  const unexpected = Object.keys(fields).filter(key => !ALLOWED_PROPERTIES.includes(key)).sort();
  if (unexpected.length) {
    return [false, `Unexpected key(s) in SKILL.md frontmatter: ${unexpected.join(", ")}. ` +
      `Allowed properties are: ${ALLOWED_PROPERTIES.join(", ")}`];
  }

  if (!("name" in fields)) return [false, "Missing 'name' in frontmatter"];
  if (!("description" in fields)) return [false, "Missing 'description' in frontmatter"];

  const rawName = fields.name;
  if (typeof rawName !== "string") return [false, `Name must be a string, got ${typeName(rawName)}`];
  const name = rawName.trim();
  if (!name) return [false, "Name must not be empty"];
  if (!/^[a-z0-9-]+$/.test(name)) {
    return [false, `Name '${name}' should be hyphen-case (lowercase letters, digits, and hyphens only)`];
  }
  if (name.startsWith("-") || name.endsWith("-") || name.includes("--")) {
    return [false, `Name '${name}' cannot start/end with hyphen or contain consecutive hyphens`];
  }
  if (name.length > MAX_SKILL_NAME_LENGTH) {
    return [false, `Name is too long (${name.length} characters). Maximum is ${MAX_SKILL_NAME_LENGTH} characters.`];
  }
  const folder = basename(resolve(skillPath));
  if (name !== folder) return [false, `Name '${name}' must equal the folder name '${folder}'`];

  const rawDescription = fields.description;
  if (typeof rawDescription !== "string") {
    return [false, `Description must be a string, got ${typeName(rawDescription)}`];
  }
  const description = rawDescription.trim();
  if (description.length < MIN_DESCRIPTION_LENGTH) {
    return [false, `Description is too short (${description.length} characters). Minimum is ${MIN_DESCRIPTION_LENGTH} characters.`];
  }
  if (description.includes("<") || description.includes(">")) {
    return [false, "Description cannot contain angle brackets (< or >)"];
  }
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    return [false, `Description is too long (${description.length} characters). Maximum is ${MAX_DESCRIPTION_LENGTH} characters.`];
  }

  const problems = storeRuleProblems(skillPath, name);
  if (problems.length) return [false, `Store rule violations:\n${problems.map(line => `- ${line}`).join("\n")}`];

  return [true, "Skill is valid!"];
}

/** Problems with one markdown link: it must resolve, stay inside the skill folder, and hit a real heading. */
function linkProblem(skillPath: string, file: string, target: string): string | undefined {
  if (/^[a-z][a-z0-9+.-]*:/i.test(target)) return undefined;
  const [path, anchor] = target.split("#", 2) as [string, string | undefined];
  const resolved = path ? resolve(skillPath, dirname(file), decodeURIComponent(path)) : join(skillPath, file);
  const inside = relative(resolve(skillPath), resolved);
  if (inside.startsWith("..") || resolve(inside) === inside) {
    return `links outside the skill folder (${target}); copy what it needs into references/`;
  }
  if (!existsSync(resolved)) return `broken link (${target})`;
  if (anchor && resolved.endsWith(".md") && !headingsIn(resolved).some(heading => slug(heading) === anchor)) {
    return `link anchor #${anchor} matches no heading in ${relative(skillPath, resolved)}`;
  }
  return undefined;
}

/** Writing rules from references/store-rules.md that a script can check. */
export function storeRuleProblems(skillPath: string, name: string): string[] {
  const problems: string[] = [];
  const store = resolve(skillPath, "..");
  const ownHeadings = headingsOf(skillPath);
  const privateRe = privateTerms();

  for (const file of new Bun.Glob("**/*").scanSync({ cwd: skillPath, dot: false })) {
    if (file.split("/").some(part => SKIPPED_FOLDERS.has(part))) continue;
    if (basename(file).toLowerCase() === "readme.md" && !file.startsWith("scripts/")) {
      problems.push(`${file}: no READMEs`);
      continue;
    }
    const isMarkdown = file.endsWith(".md");
    const isText = isMarkdown || /\.(?:ts|js|py|sh|ya?ml|json|txt)$/.test(file) || !file.includes(".");
    if (!isText) continue;

    readFileSync(join(skillPath, file), "utf8").split("\n").forEach((line, index) => {
      const where = `${name}/${file}:${index + 1}`;
      if (LOCAL_HOME_PATH_RE.test(line) && !file.startsWith("scripts/")) {
        problems.push(`${where}: hardcoded local home path; use ~, $HOME, or a relative path`);
      }
      if (privateRe?.test(line)) {
        problems.push(`${where}: private term ("${line.match(privateRe)?.[0]}"); generalize it`);
      }
      if (!isMarkdown) return;
      const tool = HARNESS_TOOL_NAMES.find(tool => line.includes(tool));
      if (tool) problems.push(`${where}: harness-specific name "${tool}"; describe the capability instead`);
      for (const [, target] of line.matchAll(MARKDOWN_LINK)) {
        const problem = linkProblem(skillPath, file, target!);
        if (problem) problems.push(`${where}: ${problem}`);
      }
      for (const [, skill] of line.matchAll(BOLD_SKILL)) {
        if (!existsSync(join(store, skill!, "SKILL.md"))) {
          problems.push(`${where}: names skill "${skill}", which is not in this collection`);
        }
      }
      for (const [, before, after] of line.matchAll(SECTION_REF)) {
        const title = (before ?? after)!;
        const named = [...line.matchAll(/\*\*([a-z][a-z0-9-]*)\*\*/g)].map(match => match[1]!);
        const found = ownHeadings.has(title.toLowerCase()) || named.some(other => headingsOf(join(store, other)).has(title.toLowerCase()));
        if (!found) problems.push(`${where}: refers to the "${title}" section, but no heading by that name exists in this skill`);
      }
    });
  }
  return problems;
}

function typeName(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "list";
  if (typeof value === "object") return "dict";
  return typeof value;
}

/** Description checks from the audit checklist that need judgment; reported as warnings, never failures. */
export function descriptionWarnings(skillPath: string): string[] {
  const manifest = join(skillPath, "SKILL.md");
  const text = existsSync(manifest) ? extractFrontmatter(readFileSync(manifest, "utf8").replace(/^\uFEFF/, "")) : undefined;
  if (text === undefined) return [];
  let fields: Record<string, unknown>;
  try { fields = Bun.YAML.parse(text.replace(/\r\n/g, "\n")) as Record<string, unknown>; } catch { return []; }
  const description = typeof fields?.description === "string" ? fields.description.trim() : "";
  if (!description) return [];
  const own = basename(resolve(skillPath));
  const store = resolve(skillPath, "..");
  const warnings: string[] = [];
  const manual = fields["disable-model-invocation"] === true;
  if (!manual && description.length > DESCRIPTION_TARGET) {
    warnings.push(`description is ${description.length} characters; keep it under ${DESCRIPTION_TARGET} unless every phrase is a distinct trigger`);
  }
  const useWhen = description.search(/\bUse (?:only )?(?:when|whenever|for|before|to)\b/);
  if (!manual && useWhen < 0) warnings.push(`model-invoked description has no "Use when …" clause`);
  const unquoted = description.replace(/"[^"]*"|“[^”]*”|`[^`]*`/g, "");
  if (/\b(?:you|your|yours)\b/i.test(unquoted)) warnings.push("description uses second person; write it in third person");
  const skills = readdirSync(store).filter(name => name !== own && existsSync(join(store, name, "SKILL.md")));
  const named = skills.filter(name => {
    const escaped = name.replace(/[-]/g, "\\-");
    const marked = new RegExp(`\`${escaped}\`|\\*\\*${escaped}\\*\\*|\\.\\./${escaped}/`).test(description);
    const bare = name.includes("-")
      ? new RegExp(`(?<![\\w/-])${escaped}(?![\\w-])`).test(description)
      : new RegExp(`\\b${escaped} skill\\b|\\b[Uu]se ${escaped}\\b`).test(description);
    return marked || bare;
  });
  if (named.length) warnings.push(`description names other skills (${named.join(", ")}); state the boundary instead`);
  return warnings;
}

if (import.meta.main) {
  const args = Bun.argv.slice(2);
  if (args.includes("--help") || args.includes("-h") || args.length !== 1) {
    console.log([
      "Usage: bun quick-validate.ts <skill_directory>",
      "",
      "Checks frontmatter, naming and the store rules a script can detect.",
      "Set SKILL_PRIVATE_TERMS=term1,term2 to fail on names, hosts or emails that must not be published.",
      "Exit codes: 0 valid, 1 invalid or bad usage.",
    ].join("\n"));
    process.exit(args.length === 1 ? 0 : 1);
  }
  const [valid, message] = validateSkill(args[0]!);
  console.log(message);
  for (const warning of descriptionWarnings(args[0]!)) console.log(`warning: ${warning}`);
  process.exit(valid ? 0 : 1);
}
