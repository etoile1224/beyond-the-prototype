# 0. From prototype to first gate

© 2026 etoile1224 · Beyond the Prototype · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)

This chapter is for the moment right after the prototype works. You have something that runs — inside a hosted app builder, in a chat window, or on your own laptop — and nothing around it yet. There are no tests, there is no rules file for the agent, and you may not even have a copy of the code that you control. Chapters 1 to 5 assume a project that already has a static check, a test command and an instruction file. This chapter gets you to that point.

A *gate* is a check that has to pass before a piece of work counts as finished. Setting up the first gate is the goal of this chapter, and its main advice is the order in which the later gates should arrive.

**Templates used here**: `templates/CLAUDE.md` · `templates/docs/DEVLOG.md` · `templates/scripts/check-secret-shape.mjs` · `templates/docs/OWNER_CHECKLIST.md` · `templates/secret-shapes.example.json`

## How Branchy’s checks evolved
Each commit records a set of changes to the project. This timeline draws on Branchy’s commit history to show which checks accompanied each stage of development. Branchy uses TypeScript, so its static check is a type check. Its two-browser tests recreate a shared editing session from both users’ perspectives.

| When | What | State |
|---|---|---|
| 20 Apr 2026, 22:02 | First commit in a repository the writer controls: the code as it left the hosted platform, **with the instruction file already in it** — 267 lines, opening with what the product is. A devlog and five test files came along. | 5 test files |
| 20 Apr 2026, 23:01 | Local environment and sign-in routing configured. | Runs on the laptop |
| 21 Apr 2026 | Most of the day’s 41 commits applied the design to the interface. | 5 test files |
| 22–30 Apr 2026 | Plans, billing, payment provider. 106 commits in April in total. | 5 test files |
| 2 May 2026 | First production deploy on its own hosting. | 5 test files |
| 3 May 2026 | Added tests for script validation, plan limits and expression parsing, along with a translation key check. | More test files |
| 11 May 2026 | CI began running the type check and tests on every push. That day a script used the shell’s database connection and ran against production. | |
| 12 May 2026 | An in-memory database harness, so storage code can be tested for real. | 23 test files by 31 May |
| 24 Oct 2026 | Two-browser end-to-end tests for collaborative editing. | 80 test files by 31 Oct |
| 11 Dec 2026 | | 108 test files, 959 tests, 39 end-to-end scenarios |

The timeline suggests two choices for a new project.

**Start with a question the script alone can answer.** Branchy’s validation logic can run without opening the editor. For example, after renumbering a script, does each choice still lead to the same scene? The two versions of the script give a test everything it needs to compare the paths.

**Add a second browser when collaboration arrives.** Branchy’s first two-browser tests exposed defects that the unit tests had missed. To check whether a collaborator sees a saved edit, the test needs both sessions open.

## The order to do it in

**1. Get the code into a repository you own.** Export the code from the hosted builder, run `git init` in its folder, and make the first commit. Until that exists, nothing else can: there is no history, no way to roll back, no second agent and no CI. Before the first commit, check that no secret is sitting in the files. Hosted builders often keep keys inside the project.

**2. Write the instruction file before the second task.** Fill in section 1 of `templates/CLAUDE.md` — what the product is, where it runs, what it is not — and the commands in section 6 that already exist. Leave the rest thin. An agent that starts from a wrong idea of the product gets every later decision slightly wrong.

**3. Make it run on your machine.** You need an example environment file that lists every variable by name, and one command that starts the app. Ask the agent to write the steps into a short local-development document as it discovers them. You will need them again on the day you change laptops.

**4. Start a devlog with the first task.** Have the agent record why the change was made, what it verified and which checks remain. The next session can pick up from that entry.

**5. Make the static check your first gate.** Use the project’s type checker, compiler or linter to find issues before running the product. Have the agent address the initial findings as a separate task, then repeat the check on subsequent changes.

**6. Write the first tests where the product’s own logic is.** That means the part that is yours — the rules, the calculations, the parser, the validation — and not the screens. Use this prompt:
```
List the functions in this codebase that are pure logic — input in, output out, no screen, no network.
Rank them by how bad it would be if they were silently wrong.
Write tests for the top five. For each test, show me that it fails when I break the function.
```
In the last step the agent deliberately changes the result. A failure at that point shows that the test can detect this particular regression.

**7. Put the gates in CI before the first deploy.** One workflow with two jobs is enough: the static check and the tests. From then on, a push that breaks either one is visible without anyone having to remember to look.

**8. Separate development, test and production connections.** Have the agent check the target before starting a development server or test run and stop if it points to production. A `hostMustNotContain` rule in `check-secret-shape.mjs` can also flag a known production host in a connection string. Chapter 6 explains why the startup check matters.

**9. Add a throwaway database for tests when you first write storage code that matters.** It can be an in-memory one or a disposable local one, as long as each test run starts from a clean copy. That means transactions, permissions and deletes.

**10. Add an end-to-end test when one person’s work affects another’s.** Open the same script in two browsers, save an edit in one and check what the other writer sees.

## What changes when you start from the templates
The table above is the record of a project that started without templates. The second project (the Unity game of chapter 7) started by copying this playbook’s templates, and the order moved forward noticeably.

| When | What existed |
|---|---|
| 19 Dec 2026, 16:53 | First commit. It held the instruction file, the document skeletons, the AGENTS generator and its test, and the finishing skill. The skills and scripts for databases and translation were left out because nothing used them. |
| 19 Dec 2026, 18:48 | The first tests of game code (five editor tests). The two Node tests that check the generated document were there from the first commit. |
| 20 Dec 2026, 01:37 | 29 editor tests and 7 Node tests. The thirteenth commit. |

With the instructions, devlog and finishing procedure in the first commit, the first entry already distinguished completed checks from pending ones. The game had no remote repository yet. Once it has one, the agent can connect the local checks to CI.

## What you do not need yet
In its eighth month, Branchy moved procedures that had been in the instruction file for months into separate skills. The Unity game reused one of them, `finish-task`, on day one. An established procedure can give a new project a starting point. Chapters 4 and 5 cover when to add skills and guards.

## What to copy on day one — and what to cut from it
Copy `CLAUDE.md`, `docs/DEVLOG.md`, `docs/OWNER_CHECKLIST.md` and `scripts/check-secret-shape.mjs` from `templates/` into the project, preserving the paths. Copy `templates/secret-shapes.example.json` to `secret-shapes.json` at the project root. Adapt the names and format rules and keep secret values out of this file.

The instruction template is written for the full setup, so trim it before the agent reads it. Otherwise it points at files you do not have.
- Delete rules 3-7 and 3-8, which call skills, and all of section 5.
- Do not delete rule 3-5. It is what makes the agent write the devlog. Replace its body with one line: *At the end of every task: the gates pass, one DEVLOG entry, `git add <named files>`, commit.*
- In section 7, keep the DEVLOG and OWNER_CHECKLIST rows. Add the others back as each document appears.
- In the comment at the top, delete the line about regenerating AGENTS.md. Delete the last row of the commands table as well.
- Keep rules 3-1 through 3-4, 3-6, 3-9 through 3-11 and 3-13. In 3-4, list the checks that can run today and add others as they become available.
- For supplied designs or assets, keep rule 3-12 and both corresponding rows in section 7 and copy `templates/docs/ASSETS.md` and `templates/docs/DESIGN_BRIEF.md` (chapter 7). If you omit 3-12, remove the reference to it in 3-10.

## When to move on to the full setup
Once CI runs the static check and tests in step 7, use the README’s setup guide as a reference. The table below shows when to add each item and which instructions to restore with it.

| Add | When | Restore with it |
|---|---|---|
| `ARCHITECTURE.md` | Once the static check passes (day 5 in the prompts below) | Its row in section 7 |
| `finish-task` skill | The second time you explain how a task should end | The full rule 3-5 and its row in section 5 |
| The other documents | Chapter 2, “Setting up” | Their rows in section 7 |
| AGENTS generator | The day you start a second agent | The regeneration line and the last commands row |
| `db-migration` skill | Before the first schema change after production exists | Rule 3-7 and its row in section 5 |
| `i18n-copy` skill | When adding the first translated interface string | Rule 3-8 and its row in section 5 |
| Guards | After the first defect that passed every gate (chapter 5) | A row in section 4 |

## The first week, as prompts
```
Day 1.  This project just came out of <builder>. Before anything else: list every secret or key you can find in the files, without printing the values. Then tell me what is needed to run it locally.
Day 1.  Fill section 1 and section 6 of CLAUDE.md from what you find in the code. Mark anything you are guessing.
Day 2.  Make the static check (type check, compile or lint) pass. Do not change behaviour. List what you changed and why.
Day 3.  (the pure-logic prompt above)
Day 4.  Add a CI workflow that runs the static check and the tests on every push.
Day 5.  Write docs/ARCHITECTURE.md by reading the code, one section at a time. I will review section 7 myself.
```

## A note on the visual work
On day two, most of the 41 Branchy commits dealt with the interface. One commit title describes a literal transcription of the design file. When a design is available, it can anchor the first review.

> Show the reference and the implementation side by side at the same size. Compare positions and spacing numerically. Mark visual differences, such as the texture of a line, on the screen itself.
