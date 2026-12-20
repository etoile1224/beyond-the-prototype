# Playbook observations

> Optional. Add this only if you want numbers on whether the method helps in your own project. It was written in the second project (chapter 7) on 2026-12-20 and is here as it stood after one day of use.
> To install: copy `scripts/playbook.mjs` and `scripts/playbook-report.mjs` into `scripts/` and `tests/playbook.test.mjs` into `tests/`, then run `node scripts/playbook.mjs install`. Add `PlaybookMetrics/` to `.gitignore`. Add one rule to the instruction file: "on each change request, before investigating, read this document and record the task." The report (`monthly.md`, `tasks.csv`) is printed in Korean; the labels are in `playbook-report.mjs`.

The agent working on the project keeps the record. The owner is never asked to enter anything. Raw events stay on this machine in `PlaybookMetrics/events.jsonl`. No conversation text, names, paths, secrets or media are entered. The reports are `monthly.md` and `tasks.csv` in the same folder. The raw file is not in git, so keep it separately when the project moves.

## Procedure

When a change request arrives, check the task list and the recent events before building. Follow-up feedback on the same work reuses its task ID. Plain questions and housekeeping commits do not start a new sample. The command is:

```
node scripts/playbook.mjs ACTION TASK AGENT KEY [DETAIL]
```

TASK is unique per piece of work: a date and a short topic. AGENT is `claude` or `codex` (the list is in `playbook.mjs`). KEY and DETAIL are short IDs of at most 96 characters that start with a lowercase letter or digit; dots, underscores and hyphens are allowed. Retrying the same event uses the same ID; a new event uses a new one. Every command updates the raw file and the reports at once.

| ACTION | KEY | DETAIL | When |
|---|---|---|---|
| start | feature, fix, content, tooling … | s, m, l | At the start. One area is s, several areas m, a milestone across systems l. Fixed once set |
| handoff | h1 … | omit | When a different agent takes over existing work, just before it starts reading context |
| ready | the same h1 | evidence ID | As soon as the earlier result and the next step are understood. This is elapsed time including waiting, not active time |
| reproduced | defect ID | test or case ID | Use the same ID across tasks only for the same cause and symptom. Reproducing several times before the fix is not a recurrence |
| fixed | defect ID | passing test and round ID | Once, when the fix is verified under the reproducing condition. A later fix uses a new round ID |
| feedback | criterion ID | f1 … | The owner's first correction |
| change | new criterion ID | f2 … | A change in design direction or requirements |
| reported | criterion ID | r1 … | Each time the owner is told a correction has been addressed |
| repeat | the same criterion ID | f3 … | The owner raises the same criterion again after a report. Once per report |
| pass, fail | gate round ID | evidence ID | The technical gate result. Evidence and numbers go in the DEVLOG |
| submit | r1, r2 … | evidence ID | When something the owner can actually inspect is delivered, or delivered again after a fix. Not progress notes, not commits |
| accept | acceptance ID | omit | Only when the owner explicitly accepts the submission. Approving a plan, changing the subject or silence does not count |

New fix work after acceptance starts a new TASK. A defect that comes back is reproduced in the new task under the same defect ID; a repeated correction is recorded on the TASK that made the report. If the evidence is unclear, do not guess. A missed handoff time is not entered afterwards.

## Reading it, and recovering

- Rows are grouped by the month a task started (KST), so past months change later. Handoff is the median per completed handoff. The denominators for recurrence and repeated corrections are the distinct defects and criteria per task. One defect can recur more than once, so do not read these as probabilities. The resubmission distribution covers accepted tasks only; pending ones are counted apart.
- Unrecorded work can be partly found from the hook's list of unlinked commits. The agent can miss events, so zero means zero within what was observed. Check the raw file and the commit before quoting a case. Compare like with like in kind and size, and do not claim a causal effect of the playbook from a trend.
- After the commit body and a blank line, put `Playbook-Task: TASK` on its own line. The local post-commit hook links the hash. A commit with no task ID is not assigned one. If the hook fails, retry at the same HEAD with `node scripts/playbook.mjs hook`.
- `node scripts/playbook.mjs report` recounts. If an interruption leaves a `.lock` folder, make sure no recording process is running, then remove only the empty lock folder. In a fresh checkout run `node scripts/playbook.mjs install`. `uninstall` removes only the hook this tool installed and keeps the raw file.
