# YYYY-MM-DD Response to <review name>

> **Source**: <who or which model reviewed, and which commit they read>
> **Principle**: a finding is a claim. We reproduce it in code before fixing it. What we fix leaves a test that fails on the old code.

## 0. Order of work
1. **Fix what reproduces** — data loss and broken features first.
2. **Sweep for the same kind** — a finding points at one place; the defect is a kind. Search for every instance.
3. **Decide what stays** — some findings are trade-offs. Those go to the owner, with options.
4. **Confirm in production** — read-only checks for damage already done.

## 1. Findings

| # | Finding (their words, short) | Reproduced? How | Fix | Test that fails on the old code | Status |
|---|---|---|---|---|---|
| 1 | | yes — <command or steps> | | `<test file>` | [ ] |
| 2 | | **no** — <what we ran and what we saw instead> | none | — | closed |

<!-- Keep the conditions and results for findings that did not reproduce so they can be revisited if the environment changes. -->

## 2. Same-kind sweep

| # | Kind of defect (from finding #) | How we searched | Result | Permanent guard |
|---|---|---|---|---|
| S-1 | | <text search / syntax-tree check / reading N files> | <N places checked, M fixed> | `<test>` or "none — review only" |

## 3. Left as is — owner decides

| # | Item | Options | Cost of each | Decision |
|---|---|---|---|---|
| | | | | |

## 4. Read-only production checks
```sql
-- <what this finds, and what "zero rows" means>
```

## 5. Gate results (written after they ran)
- static check: · unit: · e2e:
