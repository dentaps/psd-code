# Changelog

Versions follow semver 2.0 (`MAJOR.MINOR.PATCH`). Plugin manifests take three segments, so the fourth "iteration" segment used by `psd-code:deploy` applies to your projects, not to this plugin.

## 1.6.0 - 2026-12-24
- New skill `runner`: a cheap "Haiku Runner" session (Haiku 5.5, medium) executes easy, long and batch work and reports. `director`, `engineer` and `workflow` point to it.
- `deploy` and `deploy-monitor` (Claude desktop app): the session keeps the judgement and the Runner executes. A push from the Runner may still ask for your permission in the Runner's own chat.
- `advisor`: the Opus Advisor's default effort goes from `low` to `medium`.
- Instructions for Antigravity and other harnesses in the skills and `docs/other-harnesses.md`.

## 1.5.0 - 2026-12-24
- `director` and `advisor`: the working session asks the Director/Advisor instead of you, reports after each piece of work and waits for review and the next step. Decisions only you can make still reach you.

## 1.4.0 - 2026-12-23
- Commit guard: AI and plan files cannot be committed or pushed outside plugin repos.
- `commit`: no AI attribution in commit messages or PR/MR descriptions.
- `director` no longer writes to `.git/info/exclude`.

## 1.3.0 - 2026-12-23
- New skill `director`: plan and review here, implement in a separate session.
- Commit guard also checks the PowerShell tool, its here-strings and `if ($?) { git ... }`.
- `+X subagents` inside a message from another session or the app no longer raises the limit.
- No Advisor inside an Implementer session.

## 1.2.1 - 2026-12-22
- `advisor`: default model is Opus 5.6; choices updated to Sonnet 5.6, Fable 5.2, Haiku 5.5.

## 1.2.0 - 2026-12-22
- New skill `deploy-monitor`: deploy, watch the pipeline, verify the artifact.
- `workflow` points to `deploy-monitor`.

## 1.1.2 - 2026-12-21
- SessionStart now also reminds the agent to use `psd-code:advisor` for hard tasks.
- Graphify hook works without the graphify wrapper (only prints the advisor line).

## 1.1.1 - 2026-12-21
- `advisor`: executor gate (plans and reviews only), effort defaults (Opus/Fable low, Sonnet high), subscribe-before-send, setup turn for pricier models, stricter session lookup.
- `workflow`: advisor is called from inside the engineer step.

## 1.1.0 - 2026-12-21
- New skills: `graphify`, `onboard`, `engineer`, `rules-csharp`, `advisor`, `workflow`.
- New hooks: graphify nudge, 5-subagent limit with Haiku-only gate.

## 1.0.0 - 2026-12-17
- Skills: `commit`, `deploy`.
- Hooks: commit-message and push guard, `bash.exe.stackdump` cleanup.
