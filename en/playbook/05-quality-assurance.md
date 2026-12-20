# 5. Quality assurance

© 2026 etoile1224 · Beyond the Prototype · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)

The flowchart library upgrade passed the static check and every test. A comparison of the rendered pages turned up 203 changes in position, size and padding.

**Templates used here**: `templates/guards/` · `templates/prompts/cross-model-review.md`

## What each check can tell us
An automated comparison can locate each change. Reviewing the rendered chart shows how those changes affect the experience of following a story. The six layers below bring those kinds of evidence together.

## Layer 1 — gates
Gates are three commands the agent runs before every commit: the static check (a type checker, compiler or linter), the unit tests, and, when shared paths change, the end-to-end tests.

Two rules make gates real:
- **The agent investigates and fixes failures in the same session.** Record whether the failure also occurred before the change.
- **Attach the run to the result.** Mark checks that could not run as unverified and give the reason.

End-to-end tests are slow to write and to run, and they earn that cost in one category: anything two users do at the same time. In Branchy, a two-browser suite found defects that hundreds of unit tests had not. One of them was a timestamp comparison that was only wrong when the developer’s machine was not set to UTC.

## Layer 2 — guards
A guard is a test for a *kind* of mistake across the whole codebase. You write one when four things are true: a defect got past the static check and the tests, it could recur anywhere, it can be detected mechanically, and no existing lint rule already covers it. (A lint rule is a ready-made automatic check for a known kind of mistake.) Look for one first. Branchy wrote its own detector for the example below, and a lint plugin for that query builder has rules for the same thing.

The incident behind the included guards was a database query whose `.where(...)` sat behind an end-of-line comment. It was valid code and valid SQL, and every test was green. It was also an UPDATE that touched every row, for six weeks.

Two guards for that kind of mistake are included. `guard-skeleton.mjs` works on a project in any language: it reads source files as text and fails on a SQL UPDATE or DELETE written without a WHERE. It is the one to start from, and you replace its rule with your own. `examples/typescript-drizzle/` holds the guard Branchy actually uses. It reads the code’s syntax tree, which is its structure as the compiler sees it, and so it also catches statements made with a query builder, which a text pattern cannot see. It belongs to that one stack and is there to show what a parser-based guard looks like.

A guard has five parts (see `templates/guards/README.md`): a pure detector; a self-test that feeds it the exact shape of the incident; a sweep over the real code; an allow-list with reasons; and a header that says what happened.

The self-test matters more than it looks. A guard that silently detects nothing is worse than no guard, because it reports safety.

`templates/guards/README.md` lists seven more guards from Branchy, each with its incident. Use them as a prompt for yourself: *which of my past defects could a machine have caught?*

## Layer 3 — the loop
Here is the method in one line:

**finding → reproduce → fix → test that fails on the old code → sweep for the same kind → guard, if mechanical → rule, if not.**

Each arrow is a place where the usual process stops early. Fixing without reproducing fixes the wrong thing. Fixing without a test that failed first leaves nothing to stop the defect from coming back. Fixing one instance leaves the other instances.

## Layer 4 — cross-model review
Give a different model the full source at a specific commit. Describe what a user might experience. For instance, when two writers save the same script at once, which edits survive? The reviewer can trace both writes through the code.

Branchy Studio went through seven reviews by other models. One uncovered the missing WHERE clause in an UPDATE. Of 29 findings from the review on 16 December 2026, 24 were reproduced by running the code and five were confirmed by inspection.

`templates/prompts/cross-model-review.md` includes a command to package the commit and two requests. Send the first to the reviewing model. The second asks the implementing agent to document reproduction results and look for the same defect elsewhere.

## Layer 5 — render checks for upgrades
The comparison that found those 203 changes used measurements taken before and after the upgrade. Marking the differences on a capture helps a reviewer decide which ones were intended. Repeat the comparison on a production build because it may render differently from the development server.

## Layer 6 — what only eyes and ears can check
The five layers above all deal with things a machine can mark right or wrong. For some products the quality that matters most is not among them. In the second project, a game, a recorded playthrough had lost all of its character motion while compile and tests were green. The owner found it by watching the video.

Branchy taught the same lesson in another form. Its collaboration defects, which unit tests never caught, appeared only when two browsers were opened. Stated generally: **every product needs at least one check that reproduces what the user actually experiences.** For a multi-user web service that was the end-to-end test with two users. For a game it is a person watching and listening to a recording played from start to finish.

Rule 3-13 records how the work was checked and who reviewed it.
- The agent runs the changed scene, saves a capture or recording and marks the relevant segment.
- The devlog distinguishes automated checks from playback or input reviewed by a person.
- For example, a test can verify when a lyric changes. Listening to the song while reading the lyrics is a separate review.
- A problem found once by eye is given to a machine where possible. After the recording problem was fixed, the original clips and the recording were compared at ten points, and a test was left on the code that produces the frames.
