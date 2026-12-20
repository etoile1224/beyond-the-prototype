# Owner checklist

> The only list of things the owner has to do by hand. Other documents point here; they do not keep their own lists. None of these need code changes — dashboards, environment variables, decisions.

## A. Before <the next milestone>, in order

| # | Item | Where (site → menu → field) | What the value looks like | Done when | Status |
|---|---|---|---|---|---|
| 1 | <Set env var `X`> | <Host → Project → Variables → New> | <ISO date, ends in Z> | <`curl <url>` shows `…`> | ⏳ |
| 2 | <Rotate token> | <Provider → API Tokens → Create → scope "…"> | <40 chars, starts `abc_`> | <workflow run is green> | ⏳ |

## B. Soon after

| # | Item | Note |
|---|---|---|
| | | |

## C. Decisions waiting
| # | Question | Options | What it blocks |
|---|---|---|---|
| | | | |

<!--
RULES
- Every row has a "Done when" the owner can check without asking the agent.
- "What the value looks like" describes shape — length, prefix, format. Never the value.
- When a step fails, the agent does not guess which value is wrong. It gives the owner a local check that prints a fingerprint, not the secret (`scripts/check-secret-shape.mjs`).
- Mark ✅ with the date. Do not delete finished rows until the milestone is over.
-->
