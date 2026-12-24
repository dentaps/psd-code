# psd-code for non-Claude agents

This repo is a Claude Code plugin. Other agents can use its skills.

- Skills live in `skills/<name>/SKILL.md`. Read the one that matches the task: `commit` (any git commit), `deploy` (release), `deploy-monitor` (release + watch the pipeline), `onboard` (new project), `engineer` (implementing), `rules-csharp` (C#), `advisor`, `director` (plan here, implement in another session), `runner` (cheap session for easy and batch work), `graphify`, `workflow` (all of them in order).
- Commit format: `{gitmoji} {type} ({SCOPE_UPPER_CASE}): {Message}`. Never add `Co-Authored-By` or generated-by trailers.
- Never commit or push AI or plan files (list in the `commit` skill), and do not add them to ignore files. Plugin repos are exempt.
- Version bump commit: `:rocket: ci (DEPLOY|PUBLISH): Bump version to x.x.x.x`, always the last, separate commit.
- Hooks in `hooks/` only run in Claude Code. Do their checks by hand (each skill's "Hook check" says how). Max 5 subagents per turn in total.
- `advisor`, `director`, `runner` and the session tools they use exist only in the Claude desktop app.
