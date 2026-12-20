/**
 * Every UPDATE / DELETE issued through the query builder carries a WHERE.
 *
 * Where this came from: a restore function ran an UPDATE with no WHERE for
 * six weeks because its `.where(...)` sat behind an end-of-line `//` comment
 * on the same line. The type checker was happy, the query was valid SQL, and
 * every soft-deleted row in the table came back. A second model reviewing a
 * zip of the repository found it.
 *
 * This walks the real syntax tree — a comment cannot fool it — and fails on
 * any `db|tx.update(...)` / `.delete(...)` whose call chain has no `.where`.
 * A statement that really means "every row" goes in ALLOWED with the reason.
 *
 * Before copying: if you already run ESLint, check whether your query
 * builder has a lint plugin with this rule (Drizzle has one) and use that.
 * This file is here to show how a guard is put together.
 *
 * Written for Drizzle-style chains (`db.update(t)…`, `tx.delete(t)…`) and
 * Vitest. Limits, so it does not give false comfort:
 *   - only receivers matching RECEIVERS are seen (`this.db`, `ctx.db` are not —
 *     widen the pattern to what your code actually uses);
 *   - only the method names `update` / `delete` (Kysely's `updateTable` /
 *     `deleteFrom` and Knex's `knex('t').del()` need their own detector);
 *   - raw SQL strings and .js/.mjs files are not scanned;
 *   - run it from the repository root (ROOTS are relative; ALLOWED keys use
 *     the path as printed on your OS).
 */
import { describe, it, expect } from "vitest";
import ts from "typescript";
import fs from "node:fs";
import path from "node:path";

const ROOTS = ["server", "scripts"];
const RECEIVERS = /^(db|tx|trx)$/;
/** `file:receiver.method(table)` → why it may touch every row. */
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

describe("writes are scoped", () => {
  it("the detector sees through an end-of-line comment (the shape of the incident)", () => {
    const swallowed = `await db.update(sheets).set({ deletedAt: null }) // note .where(eq(sheets.projectId, id));`;
    const scoped = `await db.update(sheets).set({ deletedAt: null }).where(eq(sheets.projectId, id));`;
    expect(unscopedWrites("x.ts", swallowed)).toEqual(["x.ts:db.update(sheets)"]);
    expect(unscopedWrites("x.ts", scoped)).toEqual([]);
    expect(unscopedWrites("x.ts", `await tx.delete(locks);`)).toEqual(["x.ts:tx.delete(locks)"]);
  });

  it("no UPDATE or DELETE runs without a WHERE", () => {
    const files = ROOTS.flatMap((r) => sourceFiles(r));
    // Guard the guard: if the roots are wrong it would pass by scanning nothing.
    expect(files.length).toBeGreaterThan(0);
    const offenders = files
      .flatMap((f) => unscopedWrites(f, fs.readFileSync(f, "utf8")))
      .filter((o) => !(o in ALLOWED));
    expect(offenders).toEqual([]);
  });
});
