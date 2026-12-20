/**
 * AGENTS.md must be the generated twin of CLAUDE.md.
 *
 * Run with:  node --test tests/agents-sync.test.mjs
 * (or move the two assertions into your own test runner — the point is that
 * the normal test command fails when CLAUDE.md was edited and AGENTS.md was not.)
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { generateAgents, OTHER_AGENT } from "../scripts/sync-agents.mjs";

const root = process.cwd();
const claude = readFileSync(resolve(root, "CLAUDE.md"), "utf8");
const agentsPath = resolve(root, "AGENTS.md");
const agents = existsSync(agentsPath) ? readFileSync(agentsPath, "utf8") : null;

test("AGENTS.md equals generateAgents(CLAUDE.md)", () => {
  assert.ok(agents !== null, "AGENTS.md 가 없다 — 실행: node scripts/sync-agents.mjs");
  const expected = generateAgents(claude);
  if (agents !== expected) {
    const have = agents.split("\n");
    const want = expected.split("\n");
    const n = Math.max(have.length, want.length);
    let i = 0;
    while (i < n && have[i] === want[i]) i++;
    assert.fail(
      `AGENTS.md 가 ${i + 1} 번째 줄에서 어긋난다:\n  지금: ${have[i]}\n  기대: ${want[i]}\n실행: node scripts/sync-agents.mjs`,
    );
  }
});

test("filesystem paths stay literal and the file says it is generated", () => {
  const out = generateAgents(claude);
  const count = (s) => s.split(".claude/").length - 1;
  assert.equal(count(out), count(claude), "`.claude/` 경로는 바뀌면 안 된다");
  assert.ok(!out.includes(`.${OTHER_AGENT.toLowerCase()}/`));
  assert.ok(out.split("\n")[2].includes("생성물"), "머리말이 생성물임을 밝혀야 한다");
});
