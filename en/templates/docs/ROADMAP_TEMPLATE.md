# YYYY-MM-DD <Topic>

> **Trigger**: <the owner's request, quoted, or the event that started this>
> **Tracker**: this document is the single source of truth for this track.
> **Status**: proposed — *not started until the owner approves the table in §1*

## 0. Scope
- **In**: <…>
- **Out (and why)**: <… — writing down what you will not do prevents doing it by accident>

## 1. Expected results — approve before any code

| # | Item | Before (measured) | Expected result, from the user's side | Pass criterion (a number, a test, or a reproducible step) | Priority |
|---|---|---|---|---|---|
| 1 | | | | | P0 |
| 2 | | | <"No visible change" is a valid answer for internal work — then state what it prevents or makes easier> | | P1 |

**Owner approval**: [ ] approved on <date> — "<their words>"

## 2. Steps
- [ ] 1. <…>
- [ ] 2. <…>
- [ ] Gates after each step: `<static check>` · `<unit>` · `<e2e if shared paths changed>`

## 3. Results — filled in after, matched to §1 by #

| # | Actual result | Evidence (measurement, test name, screenshot, commit) | Verdict |
|---|---|---|---|
| 1 | | | achieved / partly achieved / missed / **not verified** |

<!-- "Implemented" is not a verdict. If the criterion was not measured, the verdict is "not verified". If it was measured and fell short, it is "missed" — write the number. -->

## 4. What only the owner can do
> New owner steps this track creates. Copy each row into `docs/OWNER_CHECKLIST.md` — that file is the list the owner works from; this section records where the step came from.

| # | Step | Where | Done when |
|---|---|---|---|
| | | | |

## 5. Log
- YYYY-MM-DD: <what happened, commit hash>
