#!/usr/bin/env node
/**
 * check-secret-shape — tell the owner whether their secrets LOOK right,
 * without printing any of them.
 *
 * Why this exists: in the project this came from, an afternoon went to four
 * round trips over one storage credential. The agent kept concluding "the
 * value is wrong" about a value it could not see. What ended it was a local
 * check that printed each value's length, a short fingerprint and any shape
 * problem — so two copies could be compared (laptop vs CI secret) and the
 * usual mistakes (trailing newline, the wrong one of two similar keys,
 * a truncated paste) showed up at once.
 *
 * Three ways to give it the values. None of them puts a secret in your shell
 * history, in chat, or on screen.
 *
 *   1. Type or paste each value at a hidden prompt (nothing is echoed):
 *        node scripts/check-secret-shape.mjs --ask
 *
 *   2. Point it at a file you already keep them in (KEY=VALUE lines). It reads
 *      only the names listed in secret-shapes.json and prints none of them:
 *        node scripts/check-secret-shape.mjs --from-file .env
 *
 *   3. Values already in the environment — this is how it runs in CI:
 *        node scripts/check-secret-shape.mjs
 *      GitHub Actions step (the secrets never appear in the log):
 *        - run: node scripts/check-secret-shape.mjs
 *          env:
 *            API_KEY: ${{ secrets.API_KEY }}
 *            API_SECRET: ${{ secrets.API_SECRET }}
 *
 * Do NOT run it as `API_KEY=abc… node scripts/…` — a value typed on the
 * command line is saved in your shell history.
 *
 * To find out whether the copy on your laptop and the copy in CI are the same
 * value, run it in both places and compare the sha256 column.
 *
 * The shapes file defaults to ./secret-shapes.json; pass another path as the
 * first plain argument. Without --from-file it never opens a .env by itself.
 *
 * secret-shapes.json:
 *   {
 *     "API_KEY":  { "length": 32, "charset": "hex", "note": "Dashboard → API → Access Key ID" },
 *     "API_SECRET": { "length": 64, "charset": "hex", "notLength": { "40": "that is the token, not the secret key" } },
 *     "WEBHOOK_SECRET": { "prefix": "whsec_", "minLength": 20 },
 *     "DATABASE_URL": { "prefix": "postgres", "url": true, "hostMustNotContain": ["prod"] }
 *   }
 * Every field is optional. charset: "hex" | "base64" | "alnum".
 * For a URL only the HOST is printed (never user, password, path or query).
 *
 * The fingerprint is the first 8 hex chars of SHA-256 — enough to tell two
 * copies apart, not a way to hide a short or guessable value. Do not post the
 * output publicly.
 *
 * Exit 0 = every listed variable is set and matches its shape. Exit 1 otherwise.
 * No dependencies. Node 18+.
 */
import { createHash } from "node:crypto";
import { readFileSync, existsSync, realpathSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const CHARSETS = {
  hex: /^[0-9a-fA-F]+$/,
  base64: /^[A-Za-z0-9+/_-]+=*$/,
  alnum: /^[A-Za-z0-9]+$/,
};

/** Pure: (name, raw value, shape) → { ok, line }. Never returns the value. */
export function checkShape(name, raw, shape = {}) {
  if (raw === undefined || raw === "") return { ok: false, line: `✗ ${name}: not set` };
  const trimmed = raw.trim();
  const fp = createHash("sha256").update(raw).digest("hex").slice(0, 8);
  const facts = [`length ${raw.length}`, `sha256 ${fp}`];
  const problems = [];
  if (trimmed !== raw) problems.push("HAS LEADING/TRAILING WHITESPACE OR NEWLINE");
  if (/^["'].*["']$/.test(trimmed)) problems.push("is wrapped in quotes");
  if (shape.length != null && trimmed.length !== shape.length) problems.push(`expected ${shape.length} chars`);
  if (shape.minLength != null && trimmed.length < shape.minLength) problems.push(`expected at least ${shape.minLength} chars`);
  if (shape.notLength && shape.notLength[String(trimmed.length)]) problems.push(shape.notLength[String(trimmed.length)]);
  if (shape.charset) {
    const re = CHARSETS[shape.charset];
    if (!re) problems.push(`unknown charset "${shape.charset}" in shapes file`);
    else if (!re.test(trimmed)) problems.push(`contains characters outside ${shape.charset}`);
  }
  if (shape.prefix && !trimmed.startsWith(shape.prefix)) problems.push(`expected to start with "${shape.prefix}"`);
  if (shape.url) {
    try {
      const host = new URL(trimmed).host;
      facts.push(`host ${host}`);
      for (const bad of shape.hostMustNotContain ?? []) {
        if (host.includes(bad)) problems.push(`host contains "${bad}"`);
      }
    } catch {
      problems.push("is not a valid URL");
    }
  }
  const ok = problems.length === 0;
  const note = !ok && shape.note ? `  ↳ where to find it: ${shape.note}` : "";
  return { ok, line: `${ok ? "✓" : "✗"} ${name}: ${[...facts, ...problems].join(", ")}${note ? "\n" + note : ""}` };
}

// realpath on both sides so a symlinked invocation still runs.
const isMain =
  !!process.argv[1] &&
  existsSync(process.argv[1]) &&
  realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url));
/** Pure: text of a KEY=VALUE file → { KEY: value }. `export `, quotes and # comments are handled; nothing is printed. */
export function parseEnvFile(text) {
  const out = {};
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    const q = v[0];
    if ((q === '"' || q === "'") && v.endsWith(q) && v.length >= 2) v = v.slice(1, -1);
    out[m[1]] = v;
  }
  return out;
}

/** Ask for each value without echoing it. With piped input (no terminal) it reads one line per name. */
async function askHidden(names) {
  const values = {};
  if (!process.stdin.isTTY) {
    const lines = readFileSync(0, "utf8").split(/\r?\n/);
    names.forEach((n, i) => { if (lines[i] !== undefined && lines[i] !== "") values[n] = lines[i]; });
    return values;
  }
  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.setEncoding("utf8");
  try {
    for (const name of names) {
      process.stdout.write(`${name} (hidden, Enter to skip): `);
      values[name] = await new Promise((done) => {
        let buf = "";
        const onData = (chunk) => {
          for (const ch of chunk) {
            if (ch === "\r" || ch === "\n") { process.stdin.off("data", onData); process.stdout.write("\n"); return done(buf); }
            if (ch === "\u0003") { process.stdin.setRawMode(false); process.exit(130); }
            if (ch === "\u007f" || ch === "\b") buf = buf.slice(0, -1);
            else buf += ch;
          }
        };
        process.stdin.on("data", onData);
      });
      if (values[name] === "") delete values[name];
    }
  } finally {
    process.stdin.setRawMode(false);
    process.stdin.pause();
  }
  return values;
}

if (isMain) {
  const args = process.argv.slice(2);
  const ask = args.includes("--ask");
  const envIdx = args.indexOf("--from-file");
  const envFile = envIdx >= 0 ? args[envIdx + 1] : null;
  const plain = args.filter((a, i) => !a.startsWith("--") && i !== envIdx + 1 || (envIdx < 0 && !a.startsWith("--")));
  const file = resolve(process.cwd(), plain[0] ?? "secret-shapes.json");
  if (!existsSync(file)) {
    console.error(`check-secret-shape: ${file} not found — create it (format in this script's header).`);
    process.exit(1);
  }
  const shapes = JSON.parse(readFileSync(file, "utf8"));
  const names = Object.keys(shapes);
  let source = process.env;
  let from = "the environment";
  if (envFile) {
    const p = resolve(process.cwd(), envFile);
    if (!existsSync(p)) {
      console.error(`check-secret-shape: --from-file ${p} not found.`);
      process.exit(1);
    }
    source = parseEnvFile(readFileSync(p, "utf8"));
    from = envFile;
  } else if (ask) {
    source = await askHidden(names);
    from = "the hidden prompt";
  }
  console.log(`Secret shape check — values from ${from}. Values are never printed; compare the sha256 column between machines.`);
  let allOk = true;
  for (const name of names) {
    const r = checkShape(name, source[name], shapes[name]);
    console.log(r.line);
    if (!r.ok) allOk = false;
  }
  process.exit(allOk ? 0 : 1);
}
