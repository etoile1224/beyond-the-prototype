# Architecture

> The map an agent reads before touching anything. Updated in the same change that adds, removes or moves a module, an interface, a data table, a message type or a piece of shared state. Bug fixes and copy changes that leave the structure alone do not touch this file.
> Rule: every line here was written after opening the code it describes.
> The lists in §1–§4 repeat what the code already says. If a script can print them, generate them and hand-write only the notes. §5–§7 are the part only a person can supply.
> The sections below fit a product with a user interface, a server and a database. Rename or delete the ones your product does not have (a command-line tool has no §4; a library has no §3).

## 0. System overview
<Ten lines at most: what the user touches → what processes the request → where data is kept → external services. A small ASCII diagram is enough.>

## 1. Data model (`<path to the schema or data definitions>`)
| Table / collection / file | Purpose | Key fields | Notes (constraints an agent would not guess) |
|---|---|---|---|
| | | | |

## 2. Interfaces (`<path>`)
<Whatever the outside world calls: HTTP routes, commands, public functions, queue consumers. One row each.>

| Interface (e.g. method + path, or command) | Who may call it | Handler file | Reads / writes |
|---|---|---|---|
| | | | |

## 3. Real-time / background (`<path>`)
<Message types, job names, schedules. One row each.>

## 4. User interface structure (`<path>`)
<Screens and the main parts of each, to two levels. Name the file that owns each piece of state.>

## 5. State and data flow
<Where the authoritative copy of each kind of data lives, where temporary screen state lives, and what causes what to refresh.>

## 6. Cross-cutting systems
<Sign-in, permissions, translation, feature gates, rate limits. For each: the single file that is the source of truth.>

## 7. Things that look wrong but are intended
| What | Why it stays |
|---|---|
| | |

<!-- Section 7 saves more time than any other. Every "fix" an agent proposes for something deliberate becomes a row here. -->
