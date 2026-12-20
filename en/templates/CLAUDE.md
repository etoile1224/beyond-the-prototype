# <Product name> — agent instructions

> Agent instructions for Claude Code.

<!--
HOW TO USE THIS TEMPLATE
1. Replace every <placeholder>. Delete rules that do not apply — a rule nobody enforces teaches the agent that rules are optional.
2. Keep this file under ~150 lines. It is read at the start of every session; every line costs context every time.
3. This file holds RULES and POINTERS. It does not hold history (that is DEVLOG), the file tree (ARCHITECTURE), or step-by-step procedures (skills).
4. Keep line 3 ("> Agent instructions for Claude Code.") exactly as it is — the generator looks for it and refuses to run without it.
5. After every edit run:  node scripts/sync-agents.mjs   (regenerates AGENTS.md; the test fails if you forget).
Delete this comment when you are done.
-->

## 1. What this product is

- **<One sentence: who uses it and for what.>**
- **Product type and what that implies**: <e.g. "Multi-user SaaS. Default assumption for every feature and review: several people use the same server at once.">
- **Where it runs**: production = <host / database / storage / auth provider>. This checkout is a **development environment only**.
- **What it is not**: <the two or three things an agent is most likely to assume wrongly — e.g. "Not a local single-user tool. The desktop app is a thin client; no server is bundled in it.">

## 2. How to talk to the owner

- Use plain language. Follow the owner’s product, policy and design decisions. Explain implementation choices and show what you verified.
- End every turn with one of three states, in one line: **done** / **blocked** (on what, and whether the owner must act) / **waiting** (for what, and whether you continue by yourself when it finishes).
- Acknowledge any gap between the request and the result. Check the work record and code, correct your omissions and verify the fix. Do not attribute an unverified cause to the owner.

## 3. Work rules

### 3-1. New work starts with a document
Multi-item work (a batch of review findings, a feature track, a set of defects, a launch checklist) gets `docs/YYYY-MM-DD_<topic>.md` **before any code**: items, priority, `[ ]` checkboxes, expected result. Steps only the owner can do are listed there and copied into `docs/OWNER_CHECKLIST.md`, which is the one list the owner works from. Show the expected-results table and **wait for approval** — creating the document is not permission to start. Then work in priority order. That document is the single source of truth for the track. Single-item fixes and questions are exempt.

### 3-2. Documents describe code that was read
Never write documentation from inference. Open the source, quote real code, match real names. If you did not read it, do not describe it.

### 3-3. Findings are reproduced before they are fixed
A finding from a review — yours, another model's, a person's — is a claim. Reproduce it first. Fix what reproduces, leave a test that fails on the old code, then look for **every other instance of the same kind** and record what you checked.

### 3-4. Gates before every commit
`<static-check command>` (your type checker, compiler or linter) and `<unit test command>` pass. If the change touches <the paths where two users or two processes meet>, `<e2e command>` too. A failure that "has nothing to do with my change" is fixed in the same session. Report a gate result only after it has run.

### 3-5. Finishing a task
Follow the `finish-task` skill: gates → DEVLOG → the other documents that changed → regenerate AGENTS.md if this file changed → `git add <named files>` → commit → push.

### 3-6. Git
- `git add` names files. Never `git add -A` or `git add .`.
- Commit message: `<type>(<scope>): <summary>`, a 2–3 line body (why, what, how verified).
- Never `--force`, never `--no-verify`, never amend a pushed commit. A failing hook gets a new commit.
- <Push policy: e.g. "Push to main after each finished task unless told otherwise" or "Always work on a branch and open a PR".>

### 3-7. Schema changes
Follow the `db-migration` skill. The order is fixed: branch → a migration that is safe to run twice → apply to dev → owner applies to production → merge → deploy → live probe. Production never receives an automatic schema push.

### 3-8. User-facing strings
<If the product is translated:> every user-visible string goes through `<your translation function>` and is added to all <N> locales in the same change. Follow the `i18n-copy` skill. <Otherwise delete this rule and the `i18n-copy` row in section 5.>

### 3-9. Steps only the owner can do
Secrets, production SQL, dashboards, DNS, payments. Write them click by click: which site → which menu → which field → what the value looks like (length, prefix) → what success looks like. Never ask for a secret to be pasted into chat. If an owner step fails, do not conclude "the value is wrong" — you cannot see it. Give a check the owner can run locally that prints no secret (`node scripts/check-secret-shape.mjs`).

### 3-10. Design review
If a reference exists, follow 3-12. When the direction is open, show alternative layouts or interactions before implementation and explain the trade-offs.

### 3-11. Other people's data
<If more than one person uses the product:> every read and write of user data is limited to the people allowed to see it, and the check runs on the server, not only in the screen. A new route, query or background job states who may call it, and ships with a test in which a second user is refused. Deleting, exporting and sharing are checked the same way. When unsure whether something crosses from one user to another, stop and ask. <If the product is single-user, delete this rule.>

### 3-12. Material the owner supplies
<If the owner makes the art, video, audio, script or screen mock-ups:> use what the owner supplied. Do not pick something similar in its place. Original files are never edited or deleted; if one must change, make a new file in a separate folder. If something needed does not exist, fill the gap with a stand-in, mark it as a stand-in, list it in `docs/ASSETS.md` and tell the owner. Before building a screen, look for its mock-up. A screen that has a mock-up is not reported as "matched": list what still differs. Content (names, setting, dialogue) comes only from `docs/DESIGN_BRIEF.md` or from the owner. <If this does not apply, delete this rule and the two rows in section 7.>

### 3-13. What only eyes, ears and hands can check
The gates can pass while the screen or the sound is wrong. Work that changes what is seen or heard is run for real, and a capture or a recording is kept. What no person has watched, listened to or operated by hand is written in the DEVLOG under "Not done", in those words — "not watched", "not listened to", "not done with a real mouse or touch". Never write an unchecked thing as if it were checked.

## 4. Invariants

<!-- One line each: the rule, the date, and what broke. Add a line every time a defect reveals a rule. Remove a line when a guard test enforces it — then point to the test instead. -->

| Invariant | Since | Why (what happened) | Enforced by |
|---|---|---|---|
| <e.g. Every UPDATE/DELETE carries a WHERE> | <date> | <one sentence> | <test file, or "review only"> |
| | | | |

## 5. Skills (`.claude/skills/`)

| Skill | When | What it holds |
|---|---|---|
| `finish-task` | Just before calling a task done | Gates, document list, commit format |
| `db-migration` | Any schema change | The fixed order and the forbidden shortcuts |
| `i18n-copy` | Any user-visible string | Locale procedure and copy rules |

A procedure you have explained twice becomes a skill. Principles stay here; steps go there.

## 6. Commands

| Purpose | Command |
|---|---|
| Dev server | `<…>` |
| Static check (type check / compile / lint) | `<…>` |
| Unit tests | `<…>` |
| End-to-end tests | `<…>` |
| Production build | `<…>` |
| Regenerate AGENTS.md | `node scripts/sync-agents.mjs` (`--check` to verify only) |

## 7. Where things live

| Question | Document |
|---|---|
| What are we making (the design)? | `docs/DESIGN_BRIEF.md` |
| Which art, video and audio exists, and where? | `docs/ASSETS.md` |
| How is the system built? | `docs/ARCHITECTURE.md` |
| Which screen talks to which endpoint and table? | `docs/FULLSTACK_TABLE.md` |
| What changed, when, and why? | `docs/DEVLOG.md` |
| What external services does it depend on? | `docs/SERVICES.md` |
| What do we do when it breaks? | `docs/DISASTER_RECOVERY.md` |
| What must the owner still do? | `docs/OWNER_CHECKLIST.md` |
| What is in progress? | the newest `docs/YYYY-MM-DD_*.md` |
