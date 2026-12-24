---
name: workflow
description: Full project workflow in one command: onboard, engineer, advisor, commit, deploy, with the runner for general work. Only calls the other psd-code skills by name, so it never needs updating when they change. Use for "do the whole flow", "end to end", or a new task on a project.
---
# Workflow (suite)

This skill holds no rules of its own. For each phase, invoke the named skill (`psd-code:<name>` in Claude Code, `<name>` or `skills/<name>/SKILL.md` in other harnesses such as Antigravity) and follow it. Skip a phase only if it clearly does not apply; say which you skipped.

1. `onboard` – learn the project (docs, graph, tests, benchmarks).
2. `engineer` – implement (it applies `rules-csharp` for C#, ponytail ultra, tests, benchmarks, subagent limits).
   Run it through `director` instead when the user wants a separate Implementation session.
3. `advisor` – called from inside step 2, not after it: plan before implementing, review before done, when the user wants a separate Advisor session. Otherwise engineer's built-in advisor steps are enough.
4. `commit` – one commit per logical change.
5. `deploy` – only when the user asked to release.
   Add `deploy-monitor` when the user also wants the pipeline watched until the release is verified.
6. `handover` – when the task is finished, write up and remove the sessions this flow started.

In any phase, general work (reading, scanning, screenshots) goes to `runner` (Claude desktop app).
Work that changes how a UI looks or moves goes through `designer` (`psd-code:designer` in Claude Code) before `engineer`.

Rules:
- Do not copy or restate the other skills' content here. Update them, not this file.
- Deploy always needs the user's go-ahead; the rest follows the user's request.
