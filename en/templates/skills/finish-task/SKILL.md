---
name: finish-task
description: Checklist for finishing a task. Use just before calling a feature, fix or refactor done — runs the gates, updates the documents, regenerates AGENTS.md, stages named files, commits and pushes.
---

# finish-task

A task is finished when the gates passed, the documents match the code, and the commit is pushed. Not before.

## 1. Gates — run them, then read the output
```bash
<static-check command>     # type check, compile or lint — whichever your language has
<unit test command>
```
- Changed anything two users or two processes share (saving, locking, sync, permissions)? Also `<e2e command>`.
- Investigate and fix failures in the same session. If blocked, report the failing check and the blocker.
- Record the numbers that were printed. Do not write a result you expect.

## 2. Documents
| Document | Update when |
|---|---|
| `docs/DEVLOG.md` | Always. One entry, in the shape of the sample entry; the rules are in the comment at the end of that file. |
| `docs/FULLSTACK_TABLE.md` | A feature was added or changed. |
| `docs/ARCHITECTURE.md` | A module, interface, data table, message type or piece of shared state was added, removed or moved. |
| The track's roadmap document | `[ ]` → `[x]`, results table filled, commit hash. |
| `docs/SERVICES.md` | An external service or environment variable was added or removed. |
| `docs/OWNER_CHECKLIST.md` | The task left a step only the owner can do. |
| `docs/DISASTER_RECOVERY.md` | An incident happened, or a recovery step changed. |
| `docs/DESIGN_BRIEF.md`, `docs/ASSETS.md` | When a project using these files changes a design decision, source asset or placeholder. |
| `CLAUDE.md` | A rule or invariant changed. Then step 3. |

When tracking observations, follow `docs/PLAYBOOK_METRICS.md`. Leave a blank line after the commit body and add `Playbook-Task: TASK` with the actual task ID for tracked work.

## 3. Regenerate AGENTS.md (only if CLAUDE.md changed)
```bash
node scripts/sync-agents.mjs
```

## 4. Stage by name
```bash
git status
git add <file> <file> …
```
Never `git add -A` or `git add .`. Read `git status` first: env files, uploads, build output and other sessions' work do not belong in this commit.

## 5. Commit
```bash
git commit -m "$(cat <<'MSG'
<type>(<scope>): <summary in the imperative, under 72 chars>

<Why this change was needed.>
<What it does, and how it was verified — the gate numbers.>
MSG
)"
```
A failing hook is fixed and committed as a new commit. No `--no-verify`, no amending a pushed commit.

## 6. Push
Follow the push policy in `CLAUDE.md` §3-6 (push the working branch, or push and open a pull request).
```bash
git push origin <current-branch>
```
No remote configured → skip and say so.

## 7. Report
One line: what was done, the gate numbers, the commit hash, and the state — done / blocked / waiting.
