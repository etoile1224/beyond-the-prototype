# 3. Development workflow

© 2026 etoile1224 · Beyond the Prototype · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)

A writer wants to see more of the surrounding dialogue while editing a line. What should the agent measure first?

**Templates used here**: `templates/docs/ROADMAP_TEMPLATE.md` · `REVIEW_RESPONSE_TEMPLATE.md` · `OWNER_CHECKLIST.md` · `templates/prompts/kickoff-prompts.md` · `templates/scripts/check-secret-shape.mjs`

## The split
The useful measure here is the number of complete lines a writer can read at once. The agent counts visible rows at 1440×900 and prepares a test to repeat that measurement after the change.

Scope also depends on whose screen matters. In a collaborative editor like Branchy, a change to saving calls for a second view from the collaborator’s side.

## 1. Document first
Any piece of work with more than one item starts as a dated document that lists the items, their priority, a checkbox for each, and the steps only the owner can do. The code comes after that.

The delay is worth it for three reasons:
- You see the whole scope before any of it is built, when changing it is still free.
- The agent’s context will be compacted (summarised to make room), or the session will end. The document survives; the conversation does not.
- When you come back in three days, the checkboxes tell you where things stand.

## 2. Expected results, approved before work
Each item gets one row with three columns, filled in **before** implementation:

| Before (measured) | Expected result, from the user’s side | Pass criterion |
|---|---|---|
| 5 rows visible at 1440×900 | The writer sees about twice as much script without scrolling | ≥ 10 rows visible; no clipped text at four widths |

The owner approves the table. Creating the document is not permission to start.

After the work, the results table gets a row with the same number. It records the actual result, the evidence, and a verdict: **achieved / partly achieved / missed / not verified**.

Branchy’s review on 11 December 2026 recorded nine complete rows on the first attempt, one short of the goal. Adjusting row height brought the count to ten with the tools panel open and eleven with it closed. Clipping checks passed at four screen sizes with the panel both open and closed, eight combinations in all. The regression test is in `tests/e2e/editor-geometry.spec.ts`.

**Evidence for the agent to attach**
- The CI run for the same test.
- A comparison under identical conditions of the five-row baseline, nine-row revision and ten-row result.
- Before and after captures at the specified size, with outstanding checks listed. For video or sound, mark the segment to review.

For changes to types or logging, record “no visible change” and explain which problems the change helps prevent or trace.

## 3. Responding to a review
A review produces a list of claims. The response document (a template is included) works through them in a fixed order:

1. **Reproduce each finding.** Fix what reproduces. Keep the rows that did not reproduce, with a note of what you ran.
2. **Sweep for the same kind.** The finding names one place, but the defect is a kind.
3. **Send trade-offs to the owner**, with the options and their costs.
4. **Check production**, read-only, for damage already done.

Step 2 is where the value is. In Branchy, one external finding, an UPDATE without a WHERE, led to three things: a sweep of every write statement, a permanent guard that reads the code’s syntax tree, and a read-only query the owner could run to check whether production data had been touched.

## 4. Steps only the owner can do
Some steps require the owner’s access, such as entering credentials, applying production SQL or changing DNS. The agent first checks everything it can verify with its own access.

During a storage setup the agent diagnosed a typing error in a key it could not inspect. Four exchanges followed. The cause lay elsewhere. Two questions were testable locally. Did each key have the expected format? Did the local and CI copies agree? The included `templates/scripts/check-secret-shape.mjs` reads rules like those in `templates/secret-shapes.example.json` and prints the length, format and a fingerprint for comparison while keeping the value private.

A secret entered directly on a command line can remain in shell history. The script accepts a hidden prompt (`--ask`), an existing file (`--from-file .env`) or CI environment variables. The agent prepares the rules and CI step so the owner can compare fingerprints across environments.

These rules came out of it:

- Owner steps are written click by click: site → menu → field → what the value looks like → what success looks like.
- There is one checklist, in one document.
- The agent never asks for a secret in chat, and never asserts a cause it cannot observe.

## 5. Is there an approved design?
**When the direction is open**, ask for alternatives that change the structure. On Branchy’s sign-up button the agent restyled the same concept four times. To evaluate placement, compare where the action appears and which text accompanies it.

**When a reference exists**, the agent compares it with the rendered screen. The puzzle in chapter 7 illustrates why both measurements and an image matter. A review note for that case could read as follows.

> The elements line up with the mock-up. The outlines are still solid strokes. I’ll restore the hand-drawn texture and compare the two at the same scale.

## 6. Three end states
Every turn ends in one of three states, **done**, **blocked** or **waiting**, stated in one line that says on what. The owner should never have to ask “why did you stop?”

## A request you can adapt

> I’d like to see more of the surrounding dialogue while editing. Count the complete rows at 1440×900 and propose a way to show at least ten. Wait for my review of the scope before implementing. Include before and after captures at the same size, the row counts and the widths checked for clipping.
