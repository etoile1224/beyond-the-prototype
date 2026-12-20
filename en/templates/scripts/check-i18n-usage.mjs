#!/usr/bin/env node
/**
 * check-i18n-usage — every key the code passes to t() exists in the reference locale.
 *
 *   node scripts/check-i18n-usage.mjs                         # ./src, ./locales/en.json
 *   node scripts/check-i18n-usage.mjs client/src locales/en.json
 *
 * It runs on Node but reads your source as text, so the project can be in any
 * language. Tell it what your translation call looks like and which files to read:
 *   --fn=t,translate      names of the translation function (default: t)
 *   --ext=py,html         file extensions to read (default: js, ts, jsx, tsx, vue, svelte …)
 *   Python + gettext:     node scripts/check-i18n-usage.mjs app locales/en.json --fn=_,gettext --ext=py,html
 *   Ruby on Rails:        node scripts/check-i18n-usage.mjs app locales/en.json --fn=t --ext=rb,erb
 * The reference locale has to be JSON with nested or flat keys. If yours is
 * YAML, .po or something else, export it to JSON first or replace the one
 * line that loads it.
 *
 * Why this exists: a parity check compares the locales with each other. A call
 * like  t('menu.newFolder', 'New Folder')  whose key was never registered
 * passes parity and shows its English default in EVERY language. In the
 * project this came from, 178 such calls had accumulated before a check like
 * this one was added to the standard gate.
 *
 * What it sees: t('key') / t("key") / i18n.t('key') / t(`key`) with a plain
 * string, found by pattern — no parser, so it runs on source files in any
 * language without dependencies. For a template key such as t(`error.${code}`) it
 * checks the fixed head: at least one reference key must start with "error.".
 *
 * What it does NOT see (know this before you trust a green result):
 *   - keys built from variables or concatenation: t(prefix + name), t(KEYS.save)
 *   - a translation function under another name — pass it with --fn
 *   - calls written without parentheses (Ruby's  t 'key'), or split so that
 *     the opening quote is not right after "t("
 * It also does not find user-visible text that never goes through t() at all;
 * that needs a parser for your UI templates and is not included here.
 *
 * A key counts as present when the reference has it, or one of its plural
 * forms (key_one, key_other, …). Exit 0 / 1. No dependencies. Node 18+.
 */
import { readFileSync, readdirSync, statSync, existsSync, realpathSync } from "node:fs";
import { resolve, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { flattenKeys } from "./check-i18n-parity.mjs";

const DEFAULT_NAMES = ["t"];
const DEFAULT_EXTENSIONS = ["js", "mjs", "cjs", "ts", "mts", "jsx", "tsx", "vue", "svelte"];
const SKIP_DIRS = new Set(["node_modules", "dist", "build", ".git"]);
const PLURALS = ["_zero", "_one", "_two", "_few", "_many", "_other"];
const KEY_SHAPE = /^[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*$/;

/** Pure: source text → [{ key, dynamicHead }] for every t() call with a literal first argument. */
export function usedKeys(text, fnNames = DEFAULT_NAMES) {
  const names = fnNames.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const re = new RegExp(`(?<![A-Za-z0-9_$])(?:[A-Za-z0-9_$]+\\.)?(?:${names})\\(\\s*(['"\`])((?:\\\\.|(?!\\1).)*)\\1`, "g");
  const out = [];
  for (const m of text.matchAll(re)) {
    const [, quote, body] = m;
    if (quote === "`" && body.includes("${")) {
      const head = body.slice(0, body.indexOf("${"));
      if (head && /^[A-Za-z0-9_.-]+$/.test(head)) out.push({ key: body, dynamicHead: head });
    } else if (KEY_SHAPE.test(body)) {
      out.push({ key: body, dynamicHead: null });
    }
  }
  return out;
}

/** Pure: is this use covered by the reference key set? */
export function isPresent(use, refKeys) {
  if (use.dynamicHead) return [...refKeys].some((k) => k.startsWith(use.dynamicHead));
  return refKeys.has(use.key) || PLURALS.some((s) => refKeys.has(use.key + s));
}

function walk(dir, extensions, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, extensions, out);
    else if (extensions.has(name.slice(name.lastIndexOf(".") + 1))) out.push(p);
  }
  return out;
}

/** "--fn=a,b" → ["a", "b"]; missing flag → fallback. */
function listFlag(args, flag, fallback) {
  const hit = args.find((a) => a.startsWith(`--${flag}=`));
  if (!hit) return fallback;
  return hit.slice(flag.length + 3).split(",").map((s) => s.trim().replace(/^\./, "")).filter(Boolean);
}

// realpath on both sides so a symlinked invocation still runs.
const isMain =
  !!process.argv[1] &&
  existsSync(process.argv[1]) &&
  realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url));
if (isMain) {
  const args = process.argv.slice(2);
  const plain = args.filter((a) => !a.startsWith("--"));
  const fnNames = listFlag(args, "fn", DEFAULT_NAMES);
  const extensions = new Set(listFlag(args, "ext", DEFAULT_EXTENSIONS));
  const src = resolve(process.cwd(), plain[0] ?? "src");
  const refFile = resolve(process.cwd(), plain[1] ?? "locales/en.json");
  for (const p of [src, refFile]) {
    if (!existsSync(p)) {
      console.error(`check-i18n-usage: not found: ${p}`);
      process.exit(1);
    }
  }
  const refKeys = new Set(flattenKeys(JSON.parse(readFileSync(refFile, "utf8"))).keys());
  const files = walk(src, extensions);
  const missing = [];
  let uses = 0;
  for (const f of files) {
    for (const use of usedKeys(readFileSync(f, "utf8"), fnNames)) {
      uses++;
      if (!isPresent(use, refKeys)) missing.push(`${relative(process.cwd(), f)}: ${use.key}`);
    }
  }
  if (files.length === 0) {
    console.error(`check-i18n-usage: no .${[...extensions].join(" / .")} files under ${src} — wrong folder, or pass --ext=…`);
    process.exit(1);
  }
  if (missing.length === 0) {
    console.log(`check-i18n-usage: OK — ${uses} ${fnNames.join("/")}() calls in ${files.length} files, all present in the reference locale.`);
    process.exit(0);
  }
  console.error(`check-i18n-usage: ${missing.length} key(s) used in code but not in the reference locale:`);
  for (const m of missing) console.error(`  ${m}`);
  process.exit(1);
}
