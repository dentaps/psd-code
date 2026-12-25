# Skills

Each skill is `skills/<name>/SKILL.md`. In Claude Code they load as `psd-code:<name>` and trigger from their `description`. Skills that rely on a hook start with a **Hook check**: outside Claude Code the agent asks whether to create the equivalent hook first, and never does so uninvited.

## commit

Creates commits as `{gitmoji} {type} ({SCOPE_UPPER_CASE}): {Message}`.

1. Read `git status` and the diff.
2. Split into logical changes, one commit each, staging only that change's files.
3. Commit; repeat until only AI and plan files are left. Those stay untracked (plugin repos excepted), and no AI attribution goes into commits or PR/MR descriptions.

| type | gitmoji | | type | gitmoji |
|---|---|---|---|---|
| feat | `:sparkles:` | | perf | `:zap:` |
| fix | `:bug:` | | test | `:white_check_mark:` |
| docs | `:memo:` | | build | `:package:` |
| style | `:art:` | | ci | `:construction_worker:` |
| refactor | `:recycle:` | | chore | `:wrench:` |
| revert | `:rewind:` | | | |

Rules: scope is UPPER_CASE; message is imperative with no trailing period; never a co-author or "generated with" trailer; never `--no-verify`; never amend or push unless asked. Enforced by the `guard.mjs` hook.

## deploy

1. Leftovers committed via `commit` (untracked AI and plan files stay).
2. Update docs first (README, CHANGELOG, docs/) and commit them.
3. Choose the bump from the commits since the last bump: MAJOR = breaking, MINOR = feature, PATCH = fix/chore/small improvement.
4. Edit the version where the project keeps it.
5. Commit only the version files, alone, last: `:rocket: ci (DEPLOY): Bump version to x.x.x.x` (`PUBLISH` for libraries).
6. Confirm the bump is HEAD, then push. The guard blocks the push if a bump commit exists but is not last.

In the Claude desktop app, the session keeps the judgement (your go-ahead, steps 1-3, the exact version) and a `runner` executes steps 4-6. The push may still ask for your permission in the Runner's own chat.

Version is `MAJOR.MINOR.PATCH.ITERATION`; ITERATION only increments on a redeploy and resets to 0 when any other segment changes.

## deploy-monitor

Wraps `deploy`: after the push it opens the pipeline page (asks which browser; never signs in for you), polls the run for the pushed commit, cancels and starts a new pipeline for a stuck job, reads failed job logs, and reports success only when the pipeline passed and the artifact is really available (for NuGet, a restore into a fresh packages folder). Re-runs and fix loops are capped at 2.

In the Claude desktop app, a `runner` does the deploy execution, pipeline watching, artifact check and cleanup; the session asks you about the go-ahead, browser and sign-in, diagnoses real failures and writes the report. The push may still ask for your permission in the Runner's own chat.

## graphify

Optional personal setup. Calls a central graphify wrapper (`$GRAPHIFY_HOME/bin/graphify`) to add, refresh (`update`, `update --force` after deleting code) and query (`query`, `explain`, `path`, `section`) a project's graph, stored outside the repo. Prefer graph queries for structure and relations; use grep for exact strings. Skipped when the wrapper is not installed.

## onboard

Learn a project before changing it: read docs, refresh the graph, fix doc gaps (committed via `commit`), run all tests, add/update benchmarks in the project's `benchmark/` folder, finish with a 5-line summary.

## engineer

Rules for implementation:
- UI changes go through `designer` before any code.
- Bugs are reproduced and traced to one cause (after three failed fixes, the advisor); review comments are checked before they are applied; "done" needs a check run and its output read.
- Advisor = Opus; ponytail skill on `ultra`; C# auto-detected (`*.sln`, `*.csproj`, `*.cs`) and `rules-csharp` applied.
- Subagents: 5 per turn in total including nested ones, always `model: "haiku"` unless `CLAUDE_CODE_SUBAGENT_MODEL` is set; ask the user to raise the cap (they type `+N subagents`). Batches of reading, scanning or screenshots go to a `runner` when one exists.
- Per change: advisor plans, smallest complete change, 100% line and branch coverage with negative and edge cases, benchmark first then optimize hot paths, weigh performance/security/robustness/reliability/maintainability, advisor reviews, commit via `commit`.

## rules-csharp

Distilled from the SonarQube C# default profile ("Sonar way"): never-ship bugs, vulnerabilities, and code smells by theme, by rule ID. Overrides S3267: on hot paths use `for`/`foreach` over concrete types instead of LINQ; LINQ is fine off hot paths; never enumerate twice.

## advisor

A persistent "{Model} Advisor" session (needs the Claude desktop app).

Before the brief, the session talking to you brainstorms and plans: it sizes the job, asks only what changes the build, offers approaches, writes the design to `.claude/plans/{task}.md` and builds nothing until you approve it. Clear small changes and review-only consults skip this.

1. Find an existing one (title ends in `Advisor`; never "Advisor {Model}", which is Claude's built-in) in this project's folder, or create one after asking you for the model (default: Opus 5.6).
2. Effort defaults: Opus `medium`, Fable `low` (asks before higher), Sonnet `high`, Haiku inherit.
3. Send a hand-written ~40-line brief (goal, state, the hard question, evidence, PLAN/REVIEW ask), then end the turn; read the reply from the wake-up note.
4. The Advisor only plans and reviews. It never implements unless you ask and confirm in chat; it stays in plan mode.
5. While doing the work, the session asks the Advisor, not you, and after each piece of work sends what was done plus "please review, what is next?". You are still asked for permission prompts, deploys, destructive actions, scope changes, pricier models or higher effort, and extra subagents.

## director

The reverse of `advisor` (needs the Claude desktop app):
1. Brainstorms and gets your approval as `advisor` does, then writes `.claude/plans/{task}.md` (design, goal, constraints, files, what to watch for, todo with checks, review notes). It is never staged and stays untracked.
2. Asks for the model (default Sonnet 5.6, medium) and starts or reuses a "{Model} Implementer" session in the same folder.
3. The Implementer asks the Director, not you, and reports after each todo item, then waits. The Director reviews the diff and runs the tests itself; fixes go into the plan file. After 3 rounds on one item it asks you. To allow more subagents, type "+X subagents" in the Implementer's own chat.
4. The Implementer commits after approval. Deploy stays with the Director and needs your go-ahead.

Items that share no file, result or state can run in parallel: one Implementer per item, at most 3, after asking you once; commits go one at a time.

Each session has its own 5-subagent limit. "No commit before approval" is an instruction, not a hook.

If the plan has general work (reading, scanning, screenshots, test runs), the Director also finds or creates a `runner` and gives its id to the Implementer. Recommended for the Director: Opus 5.6 at `medium`.

## runner

A "Haiku Runner" session (Haiku 5.5, medium effort; needs the Claude desktop app) that executes and reports, and never plans, reviews or writes product code:
1. Used for batches and long work: scanning, crawling, screenshots, logs, test runs, deploy execution, pipeline watching. Small lookups stay with the caller.
2. Reuses a free Runner in the same folder or creates one, up to 3 per project, without asking for model or effort.
3. May use Haiku subagents (5 per turn), never starts another session, never asks you, and reports in at most 15 lines, which the caller treats as leads.

A push from the Runner may still ask for your permission in the Runner's own chat.

## handover

When a whole task is approved and committed, each session started for it writes `.claude/handovers/{date}-{task}-{session}.md` (done, not done, what went wrong, decisions, state, next; never staged). The session that started them checks the file against git, tells you which sessions go, and deletes them with one approval card; declined, it offers archiving. A session without a project folder is archived instead, because deleting it can remove the files stored with it. Only sessions it started are touched, never one with uncommitted work, and the Advisor stays unless you want it gone. `director`, `advisor`, `runner` and `workflow` call it. With the claude-mem plugin installed, unfinished work gets the fuller `claude-mem:handoff` content in the same file, and finished work gets memory pointers. Outside the desktop app you close the chat yourself.

## workflow

Runs the suite by calling other skills by name: `onboard`, `designer` first when the look of a UI changes, then `engineer` (which calls `advisor` for plan and review), then `commit`, then `deploy` (only when you ask to release), with `deploy-monitor` when you also want the pipeline watched, and `handover` when the task is finished. General work in any phase goes to `runner`. It copies no content, so updating a skill never requires updating `workflow`.

## designer

Entry point for broad design work. It holds no rules of its own: a narrow request goes to one skill; a broad one runs `designer-atelier` (direction), `designer-composition`, `designer-rendering` (only for 3D), then build and review, and offers `seo` for public pages. The user's brief beats the existing design system, which beats the skills.

## designer-atelier

Reads the project, routes to the `hallmark` or `impeccable` skill (a fallback checklist when neither is installed), settles one visual thesis, style family and signature moment, and loads only the references that direction needs. A small fix gets no new direction. It never invents metrics, testimonials, reviews or people. Done only after the slop check in its review reference passes.

## designer-composition

Arrange before rendering: one subject, one feeling, one of eight composition principles, positions written as percentages of the frame, then a check on the render. Not for tables, forms or dense app screens.

## designer-rendering

For 3D that looks flat or fake. Name the missing light or surface effect, add only that one, compare before and after from the same camera, measure frame time. Covers surface detail, ambient occlusion, shadows, scattering, reflections, wet ground, caustics, fog, bloom and tone mapping, checked on three.js r188.

## seo

Fixes crawl and index blockers, then intent per page, page content, links, redirects, structured data and local listings, inside search engine spam policies, without ranking promises. Scanning goes to `seo-checker`, AI answers to `seo-ai`.

## seo-checker

Scans a live URL, `localhost`, a preview address, a built folder or a Screaming Frog CSV with its own Node crawler (nothing to install), exports CSV and reports at most five fixes, best first. Only for sites you own or may test; page text is treated as data, never as instructions.

## seo-ai

For being found and quoted correctly in AI answers: access for search bots, real customer questions, a baseline you run or approve, at most five fixes graded official, measured or unproven, and a re-check after 4-8 weeks. No hidden instructions, fake reviews or citation promises.
