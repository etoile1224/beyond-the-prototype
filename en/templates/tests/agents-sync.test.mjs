/**
 * AGENTS.md must be the generated twin of CLAUDE.md.
 *
 * Run with:  node --test tests/agents-sync.test.mjs
 * (or move the two tests into your own test runner — the point is that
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
  assert.ok(agents !== null, "AGENTS.md is missing — run: node scripts/sync-agents.mjs");
  const expected = generateAgents(claude);
  if (agents !== expected) {
    const have = agents.split("\n");
    const want = expected.split("\n");
    const n = Math.max(have.length, want.length);
    let i = 0;
    while (i < n && have[i] === want[i]) i++;
    assert.fail(
      `AGENTS.md is stale at line ${i + 1}:\n  have: ${have[i]}\n  want: ${want[i]}\nRun: node scripts/sync-agents.mjs`,
    );
  }
});

test("filesystem paths stay literal and the file says it is generated", () => {
  const out = generateAgents(claude);
  const count = (s) => s.split(".claude/").length - 1;
  assert.equal(count(out), count(claude), "`.claude/` paths must not be renamed");
  assert.ok(!out.includes(`.${OTHER_AGENT.toLowerCase()}/`));
  assert.ok(out.split("\n")[2].includes("GENERATED"), "header line must say the file is generated");
});
