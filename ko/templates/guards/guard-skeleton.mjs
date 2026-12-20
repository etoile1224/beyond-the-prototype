#!/usr/bin/env node
/**
 * guard-skeleton — 어떤 언어로 만든 프로젝트에서든 돌릴 수 있는 가드.
 *
 * 가드는 코드 전체를 훑어 특정한 종류의 실수를 찾아내는 검사다(이 폴더의
 * README.md 참고). 이 파일은 예제 규칙 하나가 들어 있는, 그대로 동작하는
 * 가드다. 규칙만 내 것으로 바꿔 쓸 수 있게 다섯 부분으로 나눠 두었다.
 *
 *   1. detect()      순수 함수. 소스 텍스트 → 위반 목록
 *   2. SELF_TEST     사고가 났던 바로 그 모양과, 올바른 모양
 *   3. 전체 검사     실제 파일 전부에 detect() 를 돌린다
 *   4. ALLOWED       예외. 하나하나 이유를 적는다
 *   5. 이 머리말     무슨 일이 있었는지. 누가 이 가드를 지우지 않게 하려고 적는다
 *
 *   node guards/guard-skeleton.mjs            # 자체 시험 후 전체 검사. 위반이 있으면 exit 1
 *   node guards/guard-skeleton.mjs src db     # ROOTS 대신 이 폴더들을 검사
 *
 * 실행하려면 Node 18 이상이 필요하고, 그 밖에는 아무것도 필요 없다. 프로젝트가
 * 어떤 언어로 되어 있든 상관없다. 소스 파일을 텍스트로 읽기 때문이다.
 *
 * 예제 규칙: SQL 로 직접 쓴 UPDATE·DELETE 에 WHERE 가 없는 경우.
 * 계기: 이 플레이북의 바탕이 된 프로젝트(Branchy Studio)에서 UPDATE 하나가
 * 6주 동안 WHERE 없이 실행됐다. WHERE 절이 주석 뒤에 가려져 있었고, 테스트는
 * 전부 통과했다. 이 규칙은 SQL 이 텍스트로 적힌 곳(.sql 파일, 코드 안의 SQL
 * 문자열)에서 같은 종류의 문장을 찾는다.
 *
 * 텍스트만 읽는 가드가 볼 수 없는 것 (초록불을 믿기 전에 알아 둘 것):
 *   - 쿼리 빌더나 ORM 으로 만든 문장(`db.update(t).set(...)`). 이것은 SQL
 *     텍스트가 아니라 코드다. 쓰는 언어의 파서로 검출 함수를 써야 한다.
 *     examples/typescript-drizzle/ 에 그런 예제가 있다.
 *   - 실행 중에 조각을 이어 붙여 만드는 SQL("UPDATE " + table + ...).
 *   - 소문자 키워드. CASE_INSENSITIVE 를 켜면 잡지만, "update the set" 같은
 *     영어 문장도 함께 걸린다.
 *   - ";" 없이 여러 줄에 걸친 문자열. MAX_STATEMENT 글자까지만 읽으므로,
 *     뒤따르는 코드에 있는 WHERE 를 이 문장의 것으로 볼 수 있다.
 * 실수가 텍스트가 아니라 코드의 구조에 달려 있다면 검출 함수를 파서로 쓴다.
 * 나머지 네 부분은 그대로 둔다.
 */
import { readFileSync, readdirSync, statSync, existsSync, realpathSync } from "node:fs";
import { resolve, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

/** 검사할 폴더. 실행하는 위치 기준. 명령줄 인자로 바꿀 수 있다. */
const ROOTS = ["."];
/** 읽을 파일 종류. 내 프로젝트에 맞게 더하거나 뺀다. */
const EXTENSIONS = /\.(sql|py|rb|go|java|kt|cs|php|rs|ex|exs|swift|js|mjs|cjs|ts|tsx|jsx)$/;
const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", "vendor", "target", ".venv", "venv", "__pycache__", "guards"]);
/** `파일: 문장` → 이 문장이 모든 행을 건드려도 되는 이유. 경로는 / 로 적는다. */
const ALLOWED = {
  // "db/maintenance/reset-demo.sql: DELETE FROM demo_events": "demo table is wiped on purpose every night",
};
const CASE_INSENSITIVE = false;
const MAX_STATEMENT = 400;

/** 순수 함수: 소스 텍스트 → WHERE 없이 SQL 로 적힌 UPDATE/DELETE 마다 { line, statement }. */
export function detect(text) {
  const flags = CASE_INSENSITIVE ? "gi" : "g";
  // 테이블 이름: 그냥 쓴 것(users, public.users) 또는 따옴표로 감싼 것("users", `users`, [users]).
  const name = '(?:[\\w.]+|"[^"\\n]+"|`[^`\\n]+`|\\[[^\\]\\n]+\\])';
  const head = new RegExp(`\\b(?:UPDATE\\s+${name}\\s+SET\\b|DELETE\\s+FROM\\s+${name})`, flags);
  const where = new RegExp("\\bWHERE\\b", CASE_INSENSITIVE ? "i" : "");
  const found = [];
  for (const m of text.matchAll(head)) {
    // 문장은 첫 ";" 까지(없으면 MAX_STATEMENT 글자까지)로 본다.
    let rest = text.slice(m.index + m[0].length, m.index + m[0].length + MAX_STATEMENT);
    const semi = rest.indexOf(";");
    if (semi >= 0) rest = rest.slice(0, semi);
    // SQL 이 이 줄의 문자열 안에 있으면 그 문자열이 닫히는 곳에서 멈춘다.
    const lineStart = text.lastIndexOf("\n", m.index) + 1;
    const before = text.slice(lineStart, m.index);
    const quote = [...before].reverse().find((c) => c === '"' || c === "'" || c === "`");
    if (quote && before.split(quote).length % 2 === 0) {
      for (let i = 0; i < rest.length; i++) {
        if (rest[i] === "\\") { i++; continue; }
        if (rest[i] === quote) { rest = rest.slice(0, i); break; }
      }
    }
    // SQL 주석 안의 WHERE 는 WHERE 가 아니다. 사고가 바로 이 모양이었다.
    rest = rest.replace(/--[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
    if (!where.test(rest)) {
      const line = text.slice(0, m.index).split("\n").length;
      found.push({ line, statement: m[0].replace(/\s+/g, " ") });
    }
  }
  return found;
}

/** 사고의 모양은 잡혀야 하고 올바른 모양은 통과해야 한다. 이것이 없으면 가드가 아무것도 못 잡으면서 조용히 통과할 수 있다. */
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

// 심볼릭 링크로 실행해도 동작하도록 양쪽 모두 realpath 로 비교한다.
const isMain =
  !!process.argv[1] &&
  existsSync(process.argv[1]) &&
  realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url));
if (isMain) {
  if (!selfTest()) process.exit(1);
  const roots = process.argv.slice(2).length ? process.argv.slice(2) : ROOTS;
  const files = roots.flatMap((r) => (existsSync(r) ? walk(resolve(process.cwd(), r)) : []));
  // 가드를 지키는 검사: 폴더가 틀리면 아무것도 읽지 않고 통과해 버린다.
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
