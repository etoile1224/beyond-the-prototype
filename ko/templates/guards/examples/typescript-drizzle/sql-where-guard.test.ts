/**
 * 쿼리 빌더로 나가는 모든 UPDATE / DELETE에는 WHERE가 있다.
 *
 * 계기: 복원 함수 하나가 6주 동안 WHERE 없는 UPDATE를 실행했다. `.where(...)`가
 * 같은 줄의 줄 끝 `//` 주석 뒤에 있었기 때문이다. 타입 검사는 통과했고, 쿼리는
 * 올바른 SQL 이었고, 테이블의 지워졌던 행이 전부 되살아났다. 저장소 zip을 읽은
 * 다른 모델이 찾아냈다.
 *
 * 이 테스트는 실제 구문 트리를 따라간다 — 주석에 속지 않는다. 호출 체인에
 * `.where`가 없는 `db|tx.update(...)` / `.delete(...)`가 있으면 실패한다.
 * 정말로 "모든 행"을 뜻하는 문장은 이유와 함께 ALLOWED에 넣는다.
 *
 * 복사하기 전에: 이미 ESLint를 쓰고 있다면 쓰는 쿼리 빌더의 린트 플러그인에
 * 이 규칙이 있는지 먼저 본다(Drizzle에는 있다). 있으면 그것을 쓴다. 이 파일은
 * 가드를 어떻게 짜는지 보여 주려고 둔 것이다.
 *
 * Drizzle식 체인(`db.update(t)…`, `tx.delete(t)…`)과 Vitest 기준. 한계를 알고 쓴다:
 *   - RECEIVERS에 맞는 이름만 본다(`this.db`, `ctx.db`는 못 본다 — 실제 코드에
 *     맞게 패턴을 넓힌다).
 *   - 메서드 이름은 `update` / `delete`만(Kysely의 `updateTable` / `deleteFrom`,
 *     Knex의 `knex('t').del()`은 검출 함수를 따로 써야 한다).
 *   - 직접 쓴 SQL 문자열과 .js/.mjs 파일은 보지 않는다.
 *   - 저장소 루트에서 돌린다(ROOTS는 상대 경로, ALLOWED의 키는 OS가 찍는 경로).
 */
import { describe, it, expect } from "vitest";
import ts from "typescript";
import fs from "node:fs";
import path from "node:path";

const ROOTS = ["server", "scripts"];
const RECEIVERS = /^(db|tx|trx)$/;
/** `파일:수신자.메서드(테이블)` → 모든 행을 건드려도 되는 이유. */
const ALLOWED: Record<string, string> = {};

function sourceFiles(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) sourceFiles(p, out);
    else if (/\.tsx?$/.test(e.name)) out.push(p);
  }
  return out;
}

export function unscopedWrites(file: string, text: string): string[] {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const found: string[] = [];
  const visit = (n: ts.Node) => {
    if (
      ts.isCallExpression(n) &&
      ts.isPropertyAccessExpression(n.expression) &&
      (n.expression.name.text === "update" || n.expression.name.text === "delete") &&
      RECEIVERS.test(n.expression.expression.getText(sf))
    ) {
      const chain: string[] = [];
      let top: ts.Node = n;
      while (
        top.parent &&
        ((ts.isPropertyAccessExpression(top.parent) && top.parent.expression === top) ||
          (ts.isCallExpression(top.parent) && top.parent.expression === top))
      ) {
        if (ts.isPropertyAccessExpression(top.parent)) chain.push(top.parent.name.text);
        top = top.parent;
      }
      if (!chain.includes("where")) {
        const table = n.arguments.map((a) => a.getText(sf)).join(",");
        found.push(`${file}:${n.expression.expression.getText(sf)}.${n.expression.name.text}(${table})`);
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return found;
}

describe("쓰기에는 범위가 있다", () => {
  it("검출 함수는 줄 끝 주석에 속지 않는다 (사고가 난 바로 그 모양)", () => {
    const swallowed = `await db.update(sheets).set({ deletedAt: null }) // note .where(eq(sheets.projectId, id));`;
    const scoped = `await db.update(sheets).set({ deletedAt: null }).where(eq(sheets.projectId, id));`;
    expect(unscopedWrites("x.ts", swallowed)).toEqual(["x.ts:db.update(sheets)"]);
    expect(unscopedWrites("x.ts", scoped)).toEqual([]);
    expect(unscopedWrites("x.ts", `await tx.delete(locks);`)).toEqual(["x.ts:tx.delete(locks)"]);
  });

  it("WHERE 없는 UPDATE·DELETE 가 없다", () => {
    const files = ROOTS.flatMap((r) => sourceFiles(r));
    // 가드를 지키는 줄: ROOTS가 틀리면 아무것도 읽지 않고 통과해 버린다.
    expect(files.length).toBeGreaterThan(0);
    const offenders = files
      .flatMap((f) => unscopedWrites(f, fs.readFileSync(f, "utf8")))
      .filter((o) => !(o in ALLOWED));
    expect(offenders).toEqual([]);
  });
});
