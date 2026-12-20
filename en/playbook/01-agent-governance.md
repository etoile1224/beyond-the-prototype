# 1. Agent governance

© 2026 etoile1224 · Beyond the Prototype · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)

If an agent treats Branchy as a local editor, it may check only the screen where a change was made. The opening paragraph of the instruction file tells each new session that several writers can edit scripts on the same server.

**Templates used here**: `templates/CLAUDE.md` · `templates/scripts/sync-agents.mjs` · `templates/tests/agents-sync.test.mjs` · `templates/memory/feedback-template.md`

## What the next session needs
A useful instruction changes a decision. In this example it determines how many people a test needs to represent.

Space in each session is limited. Keep recurring decisions in the instructions and link to the detailed history.

## What goes in the file
Four kinds of content go in, along with a short table of commands, and nothing else.

1. **Product and setting.** Describe who uses the product, where it runs and which tasks people share.
2. **Work rules.** These say how work starts, how it is verified and how it ends. Each rule is something you would otherwise have to say again next week.
3. **Invariants.** These are things that must stay true, each with the date and the incident behind it. The reason is not decoration: an agent that knows *why* a rule exists applies it to cases the rule did not name.
4. **Pointers.** These say where the architecture, the history and the procedures live.

## What stays out
- **History.** That belongs in the devlog.
- **The file tree.** That belongs in the architecture document.
- **Step-by-step procedures.** Those are skills (chapter 4), which are loaded when needed and not in every session.

Branchy kept progress notes and the file tree alongside the rules. On 11 December 2026 the file ran to 385 lines and about 100 KB. History accounted for 30%, the annotated tree 42% and work rules 15%. By 20 December it reached 401 lines and about 156 KB. To reduce the text loaded each session, the template moves history and the tree into separate files. The game’s instruction file was 116 lines on day two.

## Carrying decisions forward
For reversible work, look for decisions that also apply to the next task. When a request recurs, the agent can propose a standing procedure.

For mistakes you cannot undo, write the rule before the first one happens. Lost data, a leaked secret, one user seeing another’s data, a write against the production database: nobody should learn these by having them once. That is why the template already contains a handful of rules — no `git add -A`, no force push, no secrets in chat, no automatic schema push to production — and why chapter 0 separates production before there is an incident. In a multi-user product, permissions and isolation belong on this side of the line (rule 3-11 in the template). Everything else on the page should have earned its place.

Across seven months of Branchy records, the writer asked for a plan before implementation at least 13 times. On 11 December 2026 this became a standing instruction. For a multi-item task the agent presents a table of work and acceptance criteria, then waits for approval. The writer can begin the next review with priorities.

A rule earns its place when it says what to do, when it applies, the date, and what happened. Compare these two:

> Be careful with database queries.

> Do not put a chained method after an end-of-line comment. (2026-12-09 — a `.where` behind a `//` comment was swallowed; the UPDATE ran without a WHERE for six weeks.)

## Two agents, one source
If you use a second agent, for review or as a fallback, it needs the same rules. Keeping two files in step by hand does not work. In Branchy, they drifted more than 60 lines apart in six weeks, and the second agent was working from a description of the stack that was two major versions old.

The fix is to make one file the source and generate the other from it. `sync-agents.mjs` does the substitution, and `agents-sync.test.mjs` makes your normal test run fail if you edited the source and forgot to regenerate. The pattern is general: **any document that is a function of another document should be generated, and a test should enforce it.**

There are two cautions. First, check whether you need generation at all. If both agents can read one shared file (some tools let an instruction file import another), that is simpler than keeping two texts. Second, the substitution is blunt. It renames every “Claude” unless told otherwise, and in Branchy it turned a model name in a commit-attribution rule into a name that does not exist. The script has a `KEEP` list for phrases that must survive.

In the second project this mechanism was used for a real handoff for the first time. One agent stopped partway through a task and another picked it up, starting from the same rules (reproduce first, report a gate only after it has run) and the same devlog. Chapter 7 tells what happened.

## Memory: rules about working with *you*
The instruction file holds rules about the project. A second store holds what the agent has learned about working with the owner: corrections, confirmed preferences and standing decisions. It consists of one small file per fact, plus an index (`MEMORY.md`) with one line per file, which is loaded in every session.

Three things make a memory file useful:
- **It says what to do**, not what went wrong.
- **It keeps the incident**: the date and, where possible, the owner’s words.
- **Record the decision.** “Use the hand-drawn mock-up in the reference folder for the puzzle screen” tells the next agent what to open and compare. A single session gives little basis for conclusions about the person directing the work.

## Setting up (15 minutes)
1. Copy `templates/CLAUDE.md` to the root of your repository. Fill in sections 1, 6 and 7 and the placeholders in section 3. Delete rules that do not apply.
2. Leave section 4 (invariants) nearly empty. It fills itself as you work.
3. Copy `templates/scripts/sync-agents.mjs` into `scripts/` and `templates/tests/agents-sync.test.mjs` into `tests/`. Run `node scripts/sync-agents.mjs`. Add the test to your test command.
4. Before closing the session, have the agent record decisions that carry forward in the instruction file or memory.
