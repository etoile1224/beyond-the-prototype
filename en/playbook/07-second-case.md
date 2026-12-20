# 7. A second case — building a game with the method that built a web service

© 2026 etoile1224 · Beyond the Prototype · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)

The first episode runs for 24 lines if the player solves the puzzle on the first try and 26 after a retry. The two projects meet in a concrete question. Do both paths the writer created in Branchy Studio play through to the end in Unity?

> This account draws on Git history, the devlog and local measurements from 19–20 December 2026. The same writer led both projects. At the time, part of the first episode was playable and the game was still in development.

**Templates used here**: `templates/docs/DESIGN_BRIEF.md` · `ASSETS.md` · `PLAYBOOK_METRICS.md` · `templates/scripts/playbook.mjs` · `playbook-report.mjs` · `templates/tests/playbook.test.mjs`

## What is being built
*The Polar Fandom Summit* is a travel adventure built on conversation and collecting. A penguin from the South Pole and a fox from the North Pole, fans of the same idol group, meet in Seoul for its concert. It is a single-player paid game with no server and no accounts, made in Unity 6.

The Unity importer read all 26 nodes from Branchy’s JSON export unchanged. The package’s runner played both the success and retry branches to completion.

The two projects have little else in common.

| | Branchy Studio | The Polar Fandom Summit |
|---|---|---|
| Product | A web service several people use at once | A game one person plays |
| Technology | TypeScript, a SQL database, real-time collaboration | C#, Unity, video and audio |
| What a mistake costs | Lost manuscripts, edit conflicts, one user’s data shown to another | Missing staging, broken saves, damaged original art |
| How work is checked | Unit tests, end-to-end tests in two browsers | Compile, editor tests, Play mode, recorded playthroughs |
| What decides good or bad | Is it correct, does it lose anything | Does it look right, sound right, feel right in the hand |
| Roles | The writer designs the product and agents implement and test it. | The writer creates the script and visual material and agents integrate them into the game. |

## What was copied on day one, and what was left out
The first commit (2026-12-19 16:53) contained the instruction file filled in for a Unity project, the document templates in `docs/`, the AGENTS generator and its test, the secret-shape check, the guard notes and the `finish-task` skill.

Left out were the `db-migration` and `i18n-copy` skills, the two i18n check scripts and the full-stack table. There is no database and no translation yet, so those files would have pointed at nothing. That follows the first instruction in the template itself: a rule nobody follows teaches the agent that rules are optional.

The gates were carried over by renaming them.

| The playbook says | In the Unity project |
|---|---|
| Static check | Script recompile with no diagnostics, and zero errors in the Editor console |
| Unit tests | Editor tests (EditMode) |
| Generated-document check | Node tests (AGENTS sync) |
| End-to-end test | Playing through in Play mode and capturing the screen |

The game reused one procedure from Branchy, `finish-task`. Unity’s installer supplied 37 skills for working with the engine.

Five editor tests appeared about two hours after the first commit. By early the next morning there were 29 editor tests and seven Node tests. Checks ran locally. The project had no remote repository, CI or device build yet.

## Documents that had to be added
Of the five documents in chapter 2, the full-stack table was not used. Three others were needed that the templates did not have.

**A design brief.** The writer’s design document was a nine-page PDF made of images, so it could not be searched or copied. The agent transcribed it into a text document with two rules attached. Write only what the source says. Anything the source does not say goes into a table of questions at the bottom, and nothing is assumed until the writer decides. That table started with seven questions, such as screen orientation, supported languages and whether the puzzle belongs in the main game, and each got its answer and date as the writer decided. This shape is now the `DESIGN_BRIEF.md` template.

**An asset list.** For 28 images and 28 videos it records where the original is, what the file is called inside the project, what each one shows and what is missing. It also separates what the agent opened from what it could not check (“every image was opened; each video was checked from one middle frame; audio was not listened to”). A web service has no such document. In the game it was read about as often as the architecture document. It is now the `ASSETS.md` template.

**A note on the script.** A short document saying where the script file is and what its notations mean.

Chapter 2 was corrected in one place because of this. The five documents are not a fixed list. The test for keeping a document stays the same, and the set changes with the product.

## What carried over as it was

**The paragraph that says what the product is.** Section 1 of the instruction file says what the game is and what it is not: not a dating sim, not a gacha game, not a rhythm game. The writer’s hard limits are there too. Never modify or delete the original art, video or script files. No paid plugins. No heavy framework. And there is a rule called “do not invent content”: character names, personalities, places and dialogue come only from the design brief or from the writer. In a product with a story, this rule does the job that “this is a multi-user service” did in Branchy.

**The expected-results table and approval.** The work on music looping and controls began with a five-row expected-results table. Each row quoted the current state from the code (the Settings button was `Debug.Log("Settings screen is not built yet.")`), named a pass criterion, and the writer’s approval is recorded with its date. The measurement tooling for this chapter started with the same kind of table and the same approval. Chapter 3’s procedure was used without change.

**A focused review list.** Seeking from the command line answers a different question from dragging the playhead by hand. The agent used the devlog’s “Not done” field to identify remaining checks, including dragging, listening and trying other aspect ratios.

**The defect loop, and a handoff between agents.** Lyric sync for the music screen was started by one agent (Claude), interrupted, and picked up by another (Codex). The second agent began by checking the current state with tests. Neither song had lyrics connected, and when playback was paused and moved to the start of a lyric line, 82 of 153 lines stayed on the previous line. It unified how times are compared, left a regression test, and checked all 153 lines again. The arrows of chapter 5 were followed: reproduce, fix, a test that fails on the old code, a sweep for the same kind. Both agents could read the same rules because of the generator in chapter 1. How long the handoff took was not measured. It happened before measurement began.

## What playback and visual review revealed

**Tests pass and the screen is still wrong.** A recorded playthrough came out with the characters’ motion gone. The video players had frozen on their first frame during recording. Compile and tests were green, and it was the writer, watching the video, who noticed. Afterwards the original clips and the recording were compared at ten points, and frames are now advanced by game time. In Branchy, two browsers revealed collaboration defects that unit tests had missed. It went into chapter 5 as a principle. Every product needs at least one check that reproduces what the user actually experiences, and in a game that check is a person watching and listening.

**The scene videos were missing.** The writer had prepared a video for each scene. The agent used one airplane illustration throughout the episode and took audio and cover art for the music screen from an unapproved video. Rule 3-12 now directs the agent to match scenes to source files before implementation and label any temporary material used while a source is missing.

**The coordinates matched, but the drawing looked different.** The agent built the puzzle screen without following the mock-up in the reference folder. Over four revisions it relied on position and size to judge completion. The writer identified a difference in the strokes themselves. A solid line in the right place still lacks the texture of the hand-drawn original. The review now calls for a side-by-side comparison and a list of remaining differences.

**Historical entries and current instructions serve different purposes.** The first devlog entry correctly recorded that there were no tests that day. The next agent can get the current count from the latest run. The conditional wording in the finishing procedure and web-service examples in the checklist still need adapting to the game.

**Checks still open.** Readability on a small phone and physical mouse and touch input remain unverified. The project has no game-specific guards yet.

## What is now being measured
Tracking began on 20 December 2026 with four measures of handoff and revision.

| Metric | What is counted |
|---|---|
| Handoff time | Minutes from a change of agent until the new agent knows the current state and the next step |
| Recurrence of a defect | Times a defect verified as fixed was reproduced again |
| Repeat feedback after a reported fix | Times the same criterion came up again in review after the agent reported a fix |
| Resubmissions before acceptance | Times work was fixed and submitted again between the first submission and the writer’s acceptance |

Three things were kept in the design. The writer writes no log. A git hook links commits, and events git cannot know, such as a correction or a handoff, are recorded by the agent with one command while it works. No conversation text is collected. And a missing record is shown as “unknown”, never as zero. The agent’s technical pass and the writer’s acceptance are counted separately: until the writer says a piece of work is accepted, it is “pending”.

All four tasks passed technical checks on day one and awaited review. No handoff time was recorded. The single resolved defect had no recorded recurrence, and the single reported fix received no recorded repeat feedback. Each measure has just one observation.

The limits are plain. If the agent forgets to record an event, the event does not exist. There is no control group, so even if the numbers improve, they cannot be credited to the playbook. The tool is in the templates, but it has had one day of use, and its report is printed in Korean only.

## What can and cannot be said now

| Question | Evidence so far |
|---|---|
| Does it work on a different stack? | The instruction file, documents, finishing procedure and generator written for a web service were used in a Unity project with the names changed. |
| Does it work for a different kind of product? | The order of work carried over. The set of documents and the way work is checked had to change. |
| Can work be handed to a different agent? | It was handed over once, and the receiving agent started from reproduction and finished the task. The time was not measured. |
| How does this work for other teams? | The same writer led both projects. A comparison needs another team. |
| Does the cost fall over time? | The first day provides a starting point for monthly comparisons. |

### What the agent that took over said
Codex, which picked up the lyric-sync work, compared the project files, work log and tests and described how it used each document.

| From the playbook | Where that agent used it |
|---|---|
| The instruction file and its generated copy (AGENTS) | Taking over work another agent had started |
| The design brief | Not changing character settings or design intent on its own judgement |
| The architecture document | Seeing how scenes, audio, saving and the script connect |
| The devlog | Knowing why earlier work was done and what had not been checked |
| The expected-results table | Fixing the acceptance criteria before building |
| Regression tests | Keeping a defect that was found once from coming back |
| The finishing procedure | Agreeing on what “done” means |
| The writer’s checklist (`OWNER_CHECKLIST.md`) | Still in template form. Its usefulness is unverified. |

It also named three cases. Two are described above, the lyric sync and the recorded playthrough. The third was replacing the background music. Swapping the one audio file would have left the old track playing, because separate code loaded that track first. So the title scene’s reference, the path that starts the episode directly, the audio service, the code that rebuilds scenes, the existing tests and an actual looped playback were all checked together. That is chapter 5’s “sweep for the same kind”, used as written.

The devlog and tests corroborate the lyric counts and the recording history. The table reflects the incoming agent’s account of document use. Time saved during handoff remains unmeasured.

## To be filled in by the next version
- The first build on a phone, and what it turned up
- The measurement table after several months of records
- The defect behind the first game-specific guard, if one is written
- Which parts another team keeps or adapts when starting from these templates
