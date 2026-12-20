# Devlog

> Append-only. One entry per finished task, written by the agent as part of finishing (see the `finish-task` skill). Newest at the bottom.
> This is the agent's long-term memory of *why*. Git records what changed; this records what was decided and what was measured.

## YYYY-MM-DD — <commit title, exactly as committed>

- **Why**: <the request or defect, in one sentence — quote the owner if their words set the scope>
- **What**: <files touched, grouped; the one design decision worth remembering>
- **Verified**: <gate results as numbers — "static check 0 errors · unit 412 passed · e2e 18 passed (2 skipped: reason)". Write this after the gates ran, never before.>
- **Not done / left for later**: <anything consciously excluded, and who decides>
- **Commit**: `<hash>`

<!--
RULES
- A number in "Verified" is a number that was printed by a command in this session.
- "Not done" is not optional. An entry with nothing excluded is usually an entry that did not look.
- If something can only be judged by watching, listening or operating it by hand, and that did not happen, say so under "Not done" ("not listened to", "not dragged with a real mouse"). The owner reads this line to decide where to look.
- If the task changed a rule, say which rule and link the line in CLAUDE.md.
- Two languages? Keep two files (DEVLOG_EN.md / DEVLOG_XX.md) and write both in the same commit. One always rots if it is "translated later".
-->
