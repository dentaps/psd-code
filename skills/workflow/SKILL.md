---
name: workflow
description: Full project workflow in one command: onboard, engineer, advisor, commit, deploy. Only calls the other psd-code skills by name, so it never needs updating when they change. Use for "do the whole flow", "end to end", or a new task on a project.
---
# Workflow (suite)

This skill holds no rules of its own. For each phase, invoke the named skill with the Skill tool and follow it. Skip a phase only if it clearly does not apply; say which you skipped.

1. `psd-code:onboard` – learn the project (docs, graph, tests, benchmarks).
2. `psd-code:engineer` – implement (it applies `rules-csharp` for C#, ponytail ultra, tests, benchmarks, subagent limits).
   Run it through `psd-code:director` instead when the user wants a separate Implementation session.
3. `psd-code:advisor` – called from inside step 2, not after it: plan before implementing, review before done, when the user wants a separate Advisor session. Otherwise engineer's built-in advisor steps are enough.
4. `psd-code:commit` – one commit per logical change.
5. `psd-code:deploy` – only when the user asked to release.
   Add `psd-code:deploy-monitor` when the user also wants the pipeline watched until the release is verified.

Rules:
- Do not copy or restate the other skills' content here. Update them, not this file.
- Deploy always needs the user's go-ahead; the rest follows the user's request.
