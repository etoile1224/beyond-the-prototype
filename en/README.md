# Beyond the Prototype — The AI-Native Development Playbook

© 2026 etoile1224 · Playbook and case studies **CC BY-NC 4.0** · Templates and code **MIT** · [License details](LICENSE.md)

You edit a line of dialogue and see the new words on your screen. What does a collaborator who has the same script open see?

Branchy Studio began as a writer’s tool for branching game scripts in Google Sheets. As it grew into a collaborative web service, some questions took two browsers to answer. This playbook follows the decisions behind that transition, from the first automated check to backups and release procedures.

Chapter 6 follows the writer’s solution to a problem with renumbering a branching script. In chapter 7, the same writer takes a script from Branchy into a Unity game. The checks now extend from the paths through the dialogue to the character motion in a recording.

**Version 1.1 · 20 December 2026**  This edition follows the same writer through the first two days of applying Branchy’s workflow to a Unity game. Chapter 7 describes which steps carried over and which checks the game needed while it was still in development.

## Who this is for
If you have a working prototype and are planning the next version with a coding agent, start with the decision in front of you. The examples cover how to divide the work, what evidence to ask for and how to evaluate it. A few exercises use terminal commands.

## Where to start
- **Your project has no tests and no rules file yet.** Start with chapter 0. It has its own, shorter day-one list, and it tells you when to come back to the setup steps below.
- **Your project already has a static check, tests and CI.** Go to “First setup” below, then read the chapters in order.

## Words used throughout

| Word | What it means here |
|---|---|
| Owner | You: the person who decides what the product is and accepts the work. |
| Agent | The AI coding tool that reads and changes the code. The examples use Claude Code. |
| Session | One conversation with the agent. It starts with no memory of earlier ones. |
| Instruction file | The file the agent reads at the start of every session (`CLAUDE.md`). |
| Gate | A check that must pass before work counts as finished, such as the static check or the tests. |
| Static check | An automatic check that reads the code without running it and reports what does not fit together. Depending on your language it is a type checker, a compiler or a linter. |
| Unit test, end-to-end test | A unit test checks one function. An end-to-end (E2E) test drives the real product the way a user would. For a web app that means in a browser. |
| CI | A service that runs the gates automatically every time code is pushed to the shared repository. |
| Guard | A test that searches the whole codebase for one kind of mistake (chapter 5). |
| Skill | A procedure kept in a file, which the agent loads only when it needs it (chapter 4). |
| Branchy | Short for Branchy Studio, the collaborative script editor featured in chapter 6. |

## What is in it

| | Chapter | The question it answers | Templates |
|---|---|---|---|
| 0 | [From prototype to first gate](playbook/00-from-prototype-to-first-gate.md) | What do I do in the first week after the prototype runs? | First-week prompts; secret-shape check |
| 1 | [Agent governance](playbook/01-agent-governance.md) | How do I give an agent rules that hold when I am not watching? | `CLAUDE.md`, AGENTS generator + test, memory file |
| 2 | [Documentation system](playbook/02-documentation-system.md) | Which documents are worth keeping, and how do they stay true? | Architecture, full-stack table, devlog, services, disaster recovery |
| 3 | [Development workflow](playbook/03-development-workflow.md) | How do we turn “show more of the script” into a test? | Roadmap, review response, owner checklist, prompts, `check-secret-shape.mjs` |
| 4 | [Reusable skills](playbook/04-reusable-skills.md) | How do I stop explaining the same procedure again? | `finish-task`, `db-migration`, `i18n-copy`, two i18n check scripts |
| 5 | [Quality assurance](playbook/05-quality-assurance.md) | What still needs checking after the tests pass? | Guard skeleton, TypeScript example, cross-model review prompts |
| 6 | [Case study](playbook/06-case-study.md) | What actually happened during the development of Branchy? | — |
| 7 | [A second case](playbook/07-second-case.md) | Did the same method work on a very different product, a Unity game? | Design brief, asset list, observation log |

## First setup (for a project that already has a static check, tests and CI)
1. Copy `templates/CLAUDE.md` to the repository root. Fill in sections 1, 6 and 7 and the placeholders in section 3. Remove unused rules and their skill rows together.
2. Copy the documents you need from `templates/docs/` to `docs/`. Start with the devlog and architecture (chapter 2). Include `DESIGN_BRIEF.md` and `ASSETS.md` for supplied designs or assets. If you skip both, remove 3-12, its two rows in section 7 and its reference in 3-10. Observations are a separate option. Follow `templates/docs/PLAYBOOK_METRICS.md` to enable them.
3. Copy the skills you use from `templates/skills/` into `.claude/skills/` and fill in the commands. Set up the script for rule 3-9 and `secret-shapes.json` as described in chapter 0 under “What to copy on day one”.
4. Copy `templates/scripts/sync-agents.mjs` into `scripts/` and `templates/tests/agents-sync.test.mjs` into `tests/`. After editing the instructions, run `node scripts/sync-agents.mjs`, then `node --test tests/agents-sync.test.mjs`.
5. Give the agent its next task using the first request in `templates/prompts/kickoff-prompts.md`.

Fill in the rest when you need it.

If you came through chapter 0, do not run these five steps in one sitting. The table in chapter 0 says when each piece comes in.

## What this is not
- It is not a prompt collection. The prompts are short because the context lives in files.
- It is not tied to one agent. The file names follow Claude Code conventions, but everything is plain markdown plus a few Node scripts with no dependencies.
- It is not tied to one programming language or framework. The method and the markdown templates assume none. Where an example needs a particular stack, it says which one.

## Requirements
**Your project can be written in any language.** The chapters and the markdown templates do not assume one. They talk about a “static check”, “tests” and “a migration”, and you fill in the commands your own stack uses.

**The scripts need Node 18 or later, as a tool.** They are the AGENTS generator, the secret-shape check, the two i18n checks, the guard skeleton and the observation log. None has dependencies, and none cares what language your project is in: they read files as text. A Python or Go project can run them as long as Node is installed on the machine and in CI.

**Examples from one stack are marked as examples.** Branchy is a TypeScript and React web application with a SQL database, and a few files show that stack on purpose:
- `templates/guards/examples/typescript-drizzle/` is a guard written with the TypeScript parser for one query builder. It shows what a parser-based guard looks like and is not meant to be copied into another stack. The stack-neutral starting point is `templates/guards/guard-skeleton.mjs`.
- The translation checks in `i18n-copy` draw on a JavaScript translation library. Add cases from your own tools.
- The `db-migration` skill gives its examples in SQL. The order of its steps holds for any database.
