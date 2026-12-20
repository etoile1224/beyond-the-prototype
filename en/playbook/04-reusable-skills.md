# 4. Reusable skills

© 2026 etoile1224 · Beyond the Prototype · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)

A completion report needs a test run to draw its numbers from. Code that reads a new column needs that column in production before deployment. A skill gives the agent a repeatable sequence for work where order matters.

**Templates used here**: `templates/skills/finish-task/` · `db-migration/` · `i18n-copy/` · `templates/scripts/check-i18n-parity.mjs` · `check-i18n-usage.mjs`

## What a skill is
A skill is a procedure in a file, with a one-line description that tells the agent when to load it. Unlike the instruction file, it is read only when it is needed. That is the whole point: **principles are always in context; procedures arrive on demand.**

If the agent does not load skills automatically, give it the file path. For example, ask it to read `.claude/skills/finish-task/SKILL.md` before wrapping up a task.

## When something becomes a skill
A procedure becomes a skill when any of these is true:
- You have explained the same sequence twice.
- The order matters, and a skipped step is costly.
- It contains exact formats — a commit message, a file header, a command — that drift when they are retyped from memory.

It does **not** become a skill if it is a principle (“reproduce before fixing”), or a checklist for a human.

## The three in this playbook

### finish-task
This skill spells out what “done” means, as steps: gates → documents → regenerate → stage by name → commit → push → report. In Branchy, it replaced six separate rules scattered through the instruction file, each of which described part of the ending.

Two of its lines prevent the most damage. *Stage by name* means never adding everything, because other sessions’ work, env files and uploads are in that directory too. *Record the numbers that were printed* means not writing the numbers you expect.

### db-migration
Consider adding a column. The agent verifies the change in development and prepares the production SQL. In this workflow the owner applies it and confirms the result before the agent merges code that reads the column. The skill identifies the target and the condition for proceeding at each step.

Use the project-specific restrictions to name stop conditions. For instance, a development command must stop before connecting if its target is production.

### i18n-copy
In Branchy, 178 interface strings appeared in English across all seven languages. The code supplied English defaults but the translation keys were missing. Even perfect agreement between locale files misses a key absent from every file. That is why the procedure also checks the keys used in code.

The skill calls for three checks, and two of them are included as dependency-free scripts for projects that keep one JSON file per locale. One checks that every locale has the same keys. The other checks that every key the code uses exists; you tell it the name of your translation function and which file types to read, so it works on a project in any language. The third check, finding visible text that never goes through the translation function, needs a parser for your UI templates and is not included.

Skip this skill for a single-language product. The pattern still travels well. Pair an incident with the check that would catch it.

## Writing your own
```
---
name: <verb-noun>
description: <what it is for and exactly when to use it — this line is how the agent decides to load it>
---
# <name> — <the one-sentence rule the steps implement>

<Why the order is what it is. Two sentences.>

## Steps
1. …

## Never
- <shortcut> — <what happened, or would>

## Cases to check
- <date> — <what>
```

Keep a skill under a page or two. If it needs reference material, put that in a sibling file and point to it.

## Adoption in the two projects
Branchy’s skills were written on 2026-12-08, three days before this playbook. The procedures in them are older, and were followed for months as prose rules. The skill *form* is new there, though, and there are no before-and-after numbers for it yet. What can be said is that it removed about a page of procedure from a file read in every session, and gave each procedure one place to be corrected.

Of the three skills, the second project took only `finish-task`. `db-migration` and `i18n-copy` were left out because it has no database and no translation. The `finish-task` it took had its gate commands replaced with Unity’s and the full-stack row removed from its document table; the order of steps is unchanged. Procedures for driving the engine were not written by hand: the skills the engine’s maker provides were installed. Write the procedures that only your product has, and take the ones that are the same for everybody, such as how to use a tool.
