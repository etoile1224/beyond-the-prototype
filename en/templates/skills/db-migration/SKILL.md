---
name: db-migration
description: Procedure for database schema changes. Use whenever a table or column is added or changed — branch, a migration that is safe to run twice, apply to dev, owner applies to production, then merge and deploy. Never let a tool change the production schema automatically.
---

# db-migration — branch → owner applies the migration → merge

> The **order** below is the rule and holds for any database and any language. The commands are examples. Where a step says "migration", use whatever your project uses: a hand-written SQL file, or your framework's migration tool (Django, Rails, Prisma, Alembic, Flyway and the like).

Production must have the new column **before** the code that reads it is deployed. Most data-access layers name every column they know about in every query, so new code running against the old schema means every request to that table fails. The order below is fixed for that reason.

## Steps
1. **Branch** `feat/<name>`. Not the deploy branch — if pushes deploy automatically, a push is a release.
2. Change the schema definition (`<schema or model file>`).
3. Write the migration (`<migrations dir>/YYYY-MM-DD_<name>`, or the file your migration tool generates):
   - Safe to run twice. In plain SQL that means `ADD COLUMN IF NOT EXISTS`, `CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`. A migration tool that records what it has applied gives you the same guarantee.
   - A header comment: purpose, date, "run on PRODUCTION before deploying", and the command for dev.
   - **Additive only — and additive in a way old code survives.** The schema lands while the previous version of the app is still running. A new column must be nullable or have a default; a required column without a default breaks every insert the old code makes. Add it as optional, deploy, backfill, tighten later. Dropping or retyping a column means a rollback needs a database restore too — that is a separate decision for the owner.
4. **Apply to dev** with a dry run first. Whatever runs the migration must print the target host before it runs (if yours does not, print the host from the connection string yourself first); confirm it is the dev database before running for real. Never run this in a shell whose connection string points at production.
5. Update the **test schema** (the test database's setup or fixtures) with the same columns. A drift test that compares it to the real schema should fail if you forget — if you do not have one, add it now.
6. Gates: static check, unit tests, end-to-end tests on the affected paths. Commit to the branch.
7. **Owner step** — only the owner applies to production. Hand over, in one message: the file path or command, where to run it, and "tell me when it is applied". Do not merge before that.
8. Owner confirms → merge → deploy → **one live probe** (a request that reads the new column succeeds) → record the commit hash in the track's roadmap document.
9. Documents: the table in ARCHITECTURE §1, the FULLSTACK_TABLE row, the roadmap. Then `finish-task`.

## Never
- A tool that makes the production schema match the code automatically (`<auto-sync command>`; many data-access libraries have a "push" or "sync" mode). It may propose drops.
- A large migration without a fresh backup. Trigger the backup job by hand first.
- A destructive change with writes still flowing. Put the app in read-only mode first.

## If your database has no fixed schema
There is no column to add first, but the rule holds in another form: the stored data must already be in the shape the new code expects before that code is deployed, and the old code must keep working with the new shape.

## Project-specific prohibitions
<!-- One line each, with the reason. Example from Branchy: "Do not add a foreign key from locks.sheet_id — lock keys are composite strings and the key would reject them." -->
-
