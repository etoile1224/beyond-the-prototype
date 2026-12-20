# 2. Documentation system

© 2026 etoile1224 · Beyond the Prototype · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)

A new soundtrack plays on the title screen. Which track loads if a player skips the title and starts an episode directly? This chapter looks at the documents an agent can use to trace questions like this.

**Templates used here**: `templates/docs/ARCHITECTURE.md` · `FULLSTACK_TABLE.md` · `DEVLOG.md` · `SERVICES.md` · `DISASTER_RECOVERY.md` · `DESIGN_BRIEF.md` · `ASSETS.md`

## Why document for an agent at all
An agent can read the code. It does so slowly and expensively, and it starts from scratch in every session. Documents store what it worked out last time, so that it does not have to work it out again. Unlike code, they can also hold *why*.

Apply one test to every document below: **does it save the agent from re-deriving something, or stop it from “fixing” something that was intended?** If it does neither, do not keep it.

## The five documents

### ARCHITECTURE — the map
This document says what exists and where: data tables, the interfaces the outside world calls (routes, commands), message types, screens, and shared state. It is updated in the same change that adds or moves a piece.

Where possible, generate the inventory of tables and screens from code. Reserve review time for what the parts do and the decisions behind them.

The last section explains deliberate behavior that might look like a defect. It gives the next agent a place to check intent before proposing a change.

### FULLSTACK_TABLE — one row per feature
Each row puts one feature’s layers side by side: in a web product, its screen, endpoint, database table and real-time message. Use the layers your own product has. Before changing a feature, the agent finds its row and sees every layer the change must reach. This is the document that prevents “the button works but the other user never sees the change”.

### DEVLOG — append-only memory of why
The devlog gets one entry per finished task: why, what, **what was verified and with which numbers**, what was left out, and the commit hash. Git says what changed. The devlog says what was decided.

Two rules keep it honest. A number in an entry is a number that a command printed in that session. And “not done” is a required field.

In Branchy, the devlog runs to about 5,000 lines in each of two languages. Nobody reads it front to back. The agent searches it when it needs to know why something is the way it is.

### SERVICES — what you depend on
This document lists every external service: what it is for, which variables connect it, what stops when it is down, and which steps only the owner can do in its dashboard. It records variable *names* only, never values.

### DISASTER_RECOVERY — the runbook
This document holds copy-paste commands for the bad day, each with a way to confirm that it worked. The section that earns the rest is the incident log: what happened, the mechanism, and what was changed so that it cannot repeat.

## Documents that depend on the product
The five above came from a web service, and they are not a fixed list. The second project, a Unity game, did not use the full-stack table, because it has no feature that crosses a screen, a server and a database. It needed the two documents below. The test stays the one given earlier: does this stop the agent from working the same thing out again?

### DESIGN_BRIEF — the design, as text
The game’s design came in nine pages of images. The agent made a searchable transcription and collected open questions in a table. One was whether puzzles belonged in the main story. As the writer made each decision, the agent added the answer and date to that row.

### ASSETS — the list of what the owner made
Pair each source path with its name in the project and record how it was checked. In chapter 7 the agent inspected all 28 images and sampled one middle frame from each of 28 videos. That leaves motion for a playback check. Mark missing files and temporary substitutes separately.

## Three rules for all of them

**1. Specify what the agent checked.** For a description of a function, read its implementation. If the agent also ran it, include the input and observed result.

**2. Updated in the same commit.** “Update the docs later” produces documents that describe last month. The finishing checklist (chapter 4) lists which document changes for which kind of change, so it is not a judgment call.

**3. One source of truth per fact.** When two documents hold the same list — what the owner still has to do, for example — they diverge. Pick one, and make the other point to it. Branchy merged three owner checklists into one for this reason.

## When the record and the product diverge
They will. While this playbook was being prepared, these signs turned up in Branchy: mentions of a hosting provider that had been replaced months earlier, a payment provider listed as “planned” that was not the one actually integrated, and the same tutorial described two ways in two sections.

Three things help:
- **Generate what can be generated** (chapter 1).
- **Guard what can be guarded.** A test that compares the test database’s schema to the real one is documentation that cannot go stale.
- **Date everything.** A dated statement that has become false is easy to spot. An undated one looks current forever.

## Setting up
Begin with DEVLOG and ARCHITECTURE. The agent reads the code and drafts the map section by section. The owner reviews section 7 against the intended design.

Fill in the others when you first need them:
- FULLSTACK_TABLE when a feature first spans more than one layer, for example screen, server and database.
- SERVICES when you add the second external service.
- DISASTER_RECOVERY before anyone else starts using the product.
- DESIGN_BRIEF and ASSETS on the day the owner first hands over a design document or a folder of material. If you wait, the agent fills the gaps by guessing in the meantime.
