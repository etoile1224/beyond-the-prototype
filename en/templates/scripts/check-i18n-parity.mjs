#!/usr/bin/env node
/**
 * check-i18n-parity — every locale has exactly the keys the reference locale has.
 *
 * For projects that keep one JSON file per locale:
 *   locales/en.json, locales/ko.json, …        (nested or flat keys, both fine)
 *
 *   node scripts/check-i18n-parity.mjs                    # ./locales, reference en
 *   node scripts/check-i18n-parity.mjs src/locales ko     # another folder / reference
 *
 * Exit 0 when every file has the same key set as the reference; exit 1 with a
 * per-locale list of missing and extra keys otherwise. Also fails on a value
 * that is an empty string — an empty translation renders as nothing.
 *
 * Why this exists: "add the key to the other languages later" does not happen.
 * In the project this came from, keys left in English in three locales lived
 * for months before a parity check made the build fail on them.
 *
 * It runs on Node but only reads the locale files, so the project can be in
 * any language. If your strings are not JSON (YAML, .po, .strings, a code
 * module), keep the comparison (flattenKeys + the diff) and replace
 * loadLocale(), or export them to JSON first.
 * No dependencies. Node 18+.
 */
import { readFileSync, readdirSync, existsSync, realpathSync } from "node:fs";
import { resolve, join, basename } from "node:path";
import { fileURLToPath } from "node:url";

export function flattenKeys(obj, prefix = "", out = new Map()) {
  for (const [k, v] of Object.entries(obj ?? {})) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === "object" && !Array.isArray(v)) flattenKeys(v, path, out);
    else out.set(path, v);
  }
  return out;
}

/** Pure: { locale: object } + reference name → { locale: { missing, extra, empty } } for locales with problems. */
export function parityReport(locales, reference) {
  const ref = flattenKeys(locales[reference]);
  const report = {};
  for (const [name, data] of Object.entries(locales)) {
    const keys = flattenKeys(data);
    const missing = [...ref.keys()].filter((k) => !keys.has(k));
    const extra = name === reference ? [] : [...keys.keys()].filter((k) => !ref.has(k));
    const empty = [...keys].filter(([, v]) => v === "").map(([k]) => k);
    if (missing.length || extra.length || empty.length) report[name] = { missing, extra, empty };
  }
  return report;
}

function loadLocale(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

// realpath on both sides so a symlinked invocation still runs.
const isMain =
  !!process.argv[1] &&
  existsSync(process.argv[1]) &&
  realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url));
if (isMain) {
  const dir = resolve(process.cwd(), process.argv[2] ?? "locales");
  const reference = process.argv[3] ?? "en";
  if (!existsSync(dir)) {
    console.error(`check-i18n-parity: folder not found: ${dir}`);
    process.exit(1);
  }
  const locales = {};
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
    locales[basename(f, ".json")] = loadLocale(join(dir, f));
  }
  if (!locales[reference]) {
    console.error(`check-i18n-parity: reference locale "${reference}" not found in ${dir}`);
    process.exit(1);
  }
  const report = parityReport(locales, reference);
  const refCount = flattenKeys(locales[reference]).size;
  if (Object.keys(report).length === 0) {
    console.log(`check-i18n-parity: OK — ${Object.keys(locales).length} locales × ${refCount} keys.`);
    process.exit(0);
  }
  for (const [name, r] of Object.entries(report)) {
    console.error(`\n[${name}]`);
    if (r.missing.length) console.error(`  missing (${r.missing.length}): ${r.missing.join(", ")}`);
    if (r.extra.length) console.error(`  not in ${reference} (${r.extra.length}): ${r.extra.join(", ")}`);
    if (r.empty.length) console.error(`  empty value (${r.empty.length}): ${r.empty.join(", ")}`);
  }
  console.error(`\ncheck-i18n-parity: FAILED — reference "${reference}" has ${refCount} keys.`);
  process.exit(1);
}
