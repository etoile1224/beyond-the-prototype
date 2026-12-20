#!/usr/bin/env node
/**
 * sync-agents — regenerate AGENTS.md from CLAUDE.md.
 *
 * CLAUDE.md is the only hand-edited copy. AGENTS.md is this script's output:
 * the same text with "Claude" replaced by the other agent's name, except
 *   (a) `.claude/` paths, which are real filesystem paths, and
 *   (b) the header line, which has to say the file is generated.
 *
 * 왜 있는가: Branchy Studio에서 두 파일을 손으로 맞추다가 6주 만에 60줄 넘게
 * 어긋났다. 두 번째 에이전트는 낡은 규칙으로 일하고 있었고 아무도 몰랐다.
 *
 *   node scripts/sync-agents.mjs            # rewrite AGENTS.md
 *   node scripts/sync-agents.mjs --check    # exit 1 if AGENTS.md is stale
 *
 * Before you adopt this: if both agents can read the same file — for example
 * a CLAUDE.md that only imports AGENTS.md, where your tools support imports —
 * share one file and skip this script. Generate only when the two texts really
 * have to differ. Check your agents' current documentation.
 *
 * No dependencies. Node 18+.
 */
import { readFileSync, writeFileSync, existsSync, realpathSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** The other agent's name. Change if your second agent is not Codex. */
export const OTHER_AGENT = "Codex";

/**
 * Phrases that contain "Claude" and must NOT be renamed — product and model
 * names, API names, anything that is a fact about the world rather than about
 * which agent is reading. The blanket replacement is blunt: in the project this
 * came from it turned a commit-attribution line into "Codex Fable 5.2".
 * List every such phrase your CLAUDE.md uses.
 */
export const KEEP = ["Claude API", "Claude Agent SDK", "Claude Opus", "Claude Sonnet", "Claude Haiku", "Claude Fable"];

/** The exact header line in CLAUDE.md (the script refuses to run without it). */
export const HEADER_SRC = "> Claude Code 용 에이전트 지침서.";
export const HEADER_OUT =
  `> ${OTHER_AGENT} 용 에이전트 지침서. **생성물** — 원본은 \`CLAUDE.md\`. CLAUDE.md 를 고친 뒤 \`node scripts/sync-agents.mjs\` 로 다시 만든다. 이 파일은 손으로 고치지 않는다.`;

const KEEP_RE = new RegExp(KEEP.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") || "(?!)", "g");

/** Pure: CLAUDE.md text → AGENTS.md text. Throws if the header anchor is missing. */
export function generateAgents(claude) {
  if (!claude.includes(HEADER_SRC)) {
    throw new Error(`sync-agents: header line not found in CLAUDE.md — expected: ${HEADER_SRC}`);
  }
  const HEADER_TOKEN = "\u0000H\u0000";
  const PATH_TOKEN = "\u0000P\u0000";
  return claude
    .replace(HEADER_SRC, HEADER_TOKEN)
    .replaceAll(".claude/", PATH_TOKEN)
    .replace(KEEP_RE, (m) => `\u0000K${KEEP.indexOf(m)}\u0000`)
    .replaceAll("Claude Code", OTHER_AGENT)
    .replaceAll("Claude", OTHER_AGENT)
    .replaceAll(PATH_TOKEN, ".claude/")
    .replace(/\u0000K(\d+)\u0000/g, (_, i) => KEEP[Number(i)])
    .replaceAll(HEADER_TOKEN, HEADER_OUT);
}

// realpath on both sides: when invoked through a symlink the plain comparison is
// false and the script would exit 0 having done nothing.
const isMain =
  !!process.argv[1] &&
  existsSync(process.argv[1]) &&
  realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url));
if (isMain) {
  const root = process.cwd();
  const claudePath = resolve(root, "CLAUDE.md");
  const agentsPath = resolve(root, "AGENTS.md");
  const next = generateAgents(readFileSync(claudePath, "utf8"));
  if (process.argv.includes("--check")) {
    const current = existsSync(agentsPath) ? readFileSync(agentsPath, "utf8") : "";
    if (current !== next) {
      console.error("sync-agents: AGENTS.md is stale — run `node scripts/sync-agents.mjs`.");
      process.exit(1);
    }
    console.log("sync-agents: AGENTS.md in sync.");
  } else {
    writeFileSync(agentsPath, next);
    console.log("sync-agents: AGENTS.md regenerated from CLAUDE.md.");
  }
}
