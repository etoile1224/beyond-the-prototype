# 6. Case study — Branchy Studio

© 2026 etoile1224 · Beyond the Prototype · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)

When a writer renumbers a branching script, the important question is where each choice leads. A perfectly ordered list of scene numbers can still tell the wrong story.

In March 2025, six successive revisions from the chat model failed to solve that problem. The writer paused the edits and specified a two-step algorithm. First, assign the new numbers in order and record each old ID alongside its replacement. Then use that mapping to update every reference.

## What was built
Branchy Studio is a web tool for writing branching game scenarios. It has a spreadsheet-style script editor, a flowchart, validation for dead ends and loops, a simulator, exports for game engines, a translation mode, and real-time collaboration with edit locking. It runs as a multi-user service with authentication, plans, audit logging, backups and a desktop client. It is a TypeScript and React web application with a SQL database; where other chapters name a specific tool, the tool comes from this stack.

The rule the writer explained in terms of spreadsheet columns also gives the web editor a useful acceptance test. After renumbering, does a reader making the same choice reach the same scene?

State on 2026-12-11: 959 unit and integration tests, 39 end-to-end scenarios, and 1,225 interface strings in 7 languages. A public trial opened on 2026-12-09.

## Timeline
| When | What |
|---|---|
| March 2025 | A scripting tool inside Google Sheets, written with a chat model by pasting code back and forth. First working code on 5 March; a beta on 14 March with 18 scripts, 1,944 lines. |
| 30 Jan 2026 | A web prototype with a hosted coding agent, started with the 18 scripts as reference. First version in about seven and a half hours. |
| 20 Apr 2026 | Moved to a local repository and a terminal coding agent. |
| Apr–Jun 2026 | 237 commits: off the prototype platform; authentication, plans, payments, deployment. |
| Jul–Sep 2026 | No commits. |
| Oct 2026 | 94 commits: audits, an engine export format, collaboration safety, four new views, a two-browser test suite. |
| Dec 2026 | Public trial; external reviews; a full review of the editor. |

Chapter 0 lays out the first weeks, from the first commit to the first gates, step by step.

## From chat to a shared project record

**March 2025.** The writer ran scripts in the spreadsheet and shared code and logs in chat. About 1,295 coding messages passed between the writer and the model over 20 days.

**2026.** The agent could open files directly and look up earlier decisions in the repository. The surviving sample covers 218 messages from the writer across 12 sessions and 16 working days. Median message length shifted from about 100 characters to 30. The May records cover work on only 18 of 118 commits. The sample cannot establish a general trend or separate the effects of tooling and documentation.

> Figures draw on Git history, project documents and local session records compiled on 11 December 2026. Later updates appear below.

## Six decisions that carried forward

| What happened | What it became |
|---|---|
| The agent assumed a collaborative service ran as a local tool. | The opening instructions specify concurrent editing. |
| The agent dismissed three failures as unrelated. | Investigate and address failures in the same session. |
| The writer wanted to review scope and sequence before implementation. | The agent submits a plan and expected results for approval first. |
| A flowchart upgrade passed every test but changed 203 measurements on screen. | A new test compares the rendered chart before and after an upgrade. |
| An external review found a six-week-old UPDATE missing its WHERE clause. | A syntax-tree check, a review of all writes and a read-only production check. |
| Missing translation keys left 178 strings in English across all languages. | The standard checks now verify that every key used in code is registered. |

The next check determines where the decision belongs. An agent reads the order of work in the instructions. A missing translation key can be detected automatically on every run.

## Changes to the workflow
**Database targets, May 2026.** A script inherited a production connection from the shell, and tutorial content had to be restored. The incident led to a migration procedure and a recovery runbook.

**Sign-in broken after deploys.** Authentication across a marketing domain and an app domain broke more than once after changes that passed every local check. The problem could only be seen live. The lesson, to probe production after deploying, is now a step and not a habit.

**Storage diagnostics, October 2026.** The agent attributed a connection problem to an input error it could not verify. The cause lay elsewhere. The revised process has the agent identify testable questions and prepare a local check for formats and fingerprints. A storage token exposed in chat was rotated that day.

**Design review, December 2026.** The agent delivered four variations on the same sign-up button when the underlying layout was under review. That experience informed the design review in chapter 3.

## What the activity records cover
- The agent’s active time in the surviving records is about 33 hours. That is a floor for part of the period, not a total.
- One 250 MB session covered multiple topics and went through 19 rounds of summarization. A document per task keeps the reasoning available across those transitions.

## Since version 1.0 (as of 2026-12-20)
The numbers above were measured on 2026-12-11. What changed in the nine days after that, from the instruction file and the git history:

- 1,575 unit and integration tests, 105 end-to-end scenarios, and 1,524 interface strings in each of seven languages. December has 100 commits; the total is 431.
- The whole product was reviewed four more times (three full reviews and one usability review), and one more review came from an outside model. Of its 29 findings, 24 reproduced.
- The instructions reached 401 lines and about 156 KB as each review added rules to the progress section.

**Checking the target at startup, 17 December.** The May procedure governed schema changes. The development server and CI end-to-end tests had separate entry points, both configured to use production. Development and E2E now have separate databases. Startup checks block these development, test and schema commands when they target production.

## What transfers
The part that carries over is the order of work. The writer describes what a user should experience. The agent checks the current behavior and proposes a way to verify the change. After implementation they compare the result with the original criterion and keep any checks they can use again.

In the editor, the question was whether each choice still led to the same scene after renumbering. In the next chapter the writer brings a script into Unity and plays through two paths, one with a first-try success and one with a retry.
