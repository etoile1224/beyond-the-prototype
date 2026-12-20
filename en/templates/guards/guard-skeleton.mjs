#!/usr/bin/env node
/**
 * guard-skeleton — a guard that runs on a project written in any language.
 *
 * A guard is a check for one KIND of mistake across the whole codebase
 * (see README.md in this folder). This file is a complete, working guard
 * with one example rule, laid out so you can swap the rule for your own:
 *
 *   1. detect()      a pure function: source text → list of offenders
 *   2. SELF_TEST     the exact shape of the incident, and a correct shape
 *   3. the sweep     run detect() over the real files
 *   4. ALLOWED       exceptions, each with a reason
 *   5. this header   what happened, so nobody deletes the guard
 *
 *   node guards/guard-skeleton.mjs            # self-test, then sweep; exit 1 on any offender
 *   node guards/guard-skeleton.mjs src db     # sweep these folders instead of ROOTS
 *
 * It needs Node 18+ to RUN, and nothing else. It does not care what language
 * the project is written in: it reads source files as text.
 *
 * THE EXAMPLE RULE: a raw SQL UPDATE or DELETE with no WHERE.
 * Where it came from: in the project this playbook is based on, an UPDATE ran
 * without its WHERE for six weeks because the clause sat behind a comment.
 * Every test was green. This rule looks for the same kind of statement
 * wherever SQL is written out as text: .sql files and SQL strings in code.
 *
 * WHAT A TEXT-LEVEL GUARD CANNOT SEE (know this before trusting a green run):
 *   - statements built by a query builder or ORM (`db.update(t).set(...)`):
 *     those are code, not SQL text. Use your language's parser for that;
 *     examples/typescript-drizzle/ shows one.
 *   - SQL assembled from pieces at run time ("UPDATE " + table + ...).
 *   - lower-case keywords, unless you set CASE_INSENSITIVE (which also makes
 *     it match English prose such as "update the set").
 *   - a multi-line string with no ";" — it reads up to MAX_STATEMENT
 *     characters and may see a WHERE that belongs to later code.
 * When the mistake depends on structure rather than text, write the detector
 * with a parser. Keep the other four parts as they are.
 */
import { readFileSync, readdirSync, statSync, existsSync, realpathSync } from "node:fs";
import { resolve, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

/** Folders to sweep, relative to where you run it. Override on the command line. */
const ROOTS = ["."];
/** File types to read. Add or remove to match your project. */
const EXTENSIONS = /\.(sql|py|rb|go|java|kt|cs|php|rs|ex|exs|swift|js|mjs|cjs|ts|tsx|jsx)$/;
const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", "vendor", "target", ".venv", "venv", "__pycache__", "guards"]);
/** `file: statement` → why this one may touch every row. Paths use forward slashes. */
const ALLOWED = {
  // "db/maintenance/reset-demo.sql: DELETE FROM demo_events": "demo table is wiped on purpose every night",
};
const CASE_INSENSITIVE = false;
const MAX_STATEMENT = 400;

/** Pure: source text → [{ line, statement }] for every UPDATE/DELETE written as SQL text without a WHERE. */
export function detect(text) {
  const flags = CASE_INSENSITIVE ? "gi" : "g";
  // A table name: plain (users, public.users) or quoted ("users", `users`, [users]).
  const name = '(?:[\\w.]+|"[^"\\n]+"|`[^`\\n]+`|\\[[^\\]\\n]+\\])';
  const head = new RegExp(`\\b(?:UPDATE\\s+${name}\\s+SET\\b|DELETE\\s+FROM\\s+${name})`, flags);
  const where = new RegExp("\\bWHERE\\b", CASE_INSENSITIVE ? "i" : "");
  const found = [];
  for (const m of text.matchAll(head)) {
    // The statement runs to the first ";" (or MAX_STATEMENT characters).
    let rest = text.slice(m.index + m[0].length, m.index + m[0].length + MAX_STATEMENT);
    const semi = rest.indexOf(";");
    if (semi >= 0) rest = rest.slice(0, semi);
    // If the SQL sits inside a quoted string on this line, stop where that string closes.
    const lineStart = text.lastIndexOf("\n", m.index) + 1;
    const before = text.slice(lineStart, m.index);
    const quote = [...before].reverse().find((c) => c === '"' || c === "'" || c === "`");
    if (quote && before.split(quote).length % 2 === 0) {
      for (let i = 0; i < rest.length; i++) {
        if (rest[i] === "\\") { i++; continue; }
        if (rest[i] === quote) { rest = rest.slice(0, i); break; }
      }
    }
    // A WHERE inside a SQL comment is not a WHERE. This is the shape of the incident.
    rest = rest.replace(/--[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
    if (!where.test(rest)) {
      const line = text.slice(0, m.index).split("\n").length;
      found.push({ line, statement: m[0].replace(/\s+/g, " ") });
    }
  }
  return found;
}

/** The incident shape must be caught and the correct shape must pass. Without this a guard can silently detect nothing. */
const SELF_TEST = [
  { name: "WHERE hidden behind a SQL comment (the incident)", text: "UPDATE sheets SET deleted_at = NULL -- WHERE project_id = $1\n;", offenders: 1 },
  { name: "no WHERE at all, inside a string", text: 'db.execute("DELETE FROM sessions")\nlog("where")', offenders: 1 },
  { name: "scoped update", text: "UPDATE sheets SET deleted_at = NULL WHERE project_id = $1;", offenders: 0 },
  { name: "scoped delete inside a string with a quoted value", text: `run("DELETE FROM users WHERE email = 'a@b.c'")`, offenders: 0 },
];

function selfTest() {
  const failed = SELF_TEST.filter((c) => detect(c.text).length !== c.offenders);
  for (const c of failed) console.error(`guard self-test FAILED: ${c.name} — expected ${c.offenders}, got ${detect(c.text).length}`);
  return failed.length === 0;
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (EXTENSIONS.test(name)) out.push(p);
  }
  return out;
}

// realpath on both sides so a symlinked invocation still runs.
const isMain =
  !!process.argv[1] &&
  existsSync(process.argv[1]) &&
  realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url));
if (isMain) {
  if (!selfTest()) process.exit(1);
  const roots = process.argv.slice(2).length ? process.argv.slice(2) : ROOTS;
  const files = roots.flatMap((r) => (existsSync(r) ? walk(resolve(process.cwd(), r)) : []));
  // Guard the guard: with the wrong folders it would pass by reading nothing.
  if (files.length === 0) {
    console.error(`guard: no source files found under ${roots.join(", ")} — wrong folder, or EXTENSIONS does not match your project.`);
    process.exit(1);
  }
  const offenders = [];
  for (const f of files) {
    const rel = relative(process.cwd(), f).split(sep).join("/");
    for (const o of detect(readFileSync(f, "utf8"))) {
      if (!(`${rel}: ${o.statement}` in ALLOWED)) offenders.push(`${rel}:${o.line}: ${o.statement}`);
    }
  }
  if (offenders.length === 0) {
    console.log(`guard: OK — self-test passed, ${files.length} files read, no UPDATE/DELETE without WHERE.`);
    process.exit(0);
  }
  console.error(`guard: ${offenders.length} statement(s) with no WHERE:`);
  for (const o of offenders) console.error(`  ${o}`);
  console.error("If one really means every row, add it to ALLOWED with the reason.");
  process.exit(1);
}
