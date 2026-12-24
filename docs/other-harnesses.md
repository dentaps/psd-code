# Using psd-code outside Claude Code

The skills are standard `SKILL.md` files (YAML front matter with `name` and `description`, then instructions). The hooks are Claude Code hooks.

## Skills

Copy the folders under `skills/` into the skills directory your harness documents, keeping one folder per skill:

```
skills/commit/SKILL.md
skills/deploy/SKILL.md
...
```

Harnesses that read `AGENTS.md` can use the one in the repo root as a short pointer to the skills and conventions.

## What does not carry over

| Piece | Why | Substitute |
|---|---|---|
| Hooks (`hooks/`) | Claude Code event system | Each skill's **Hook check** asks whether to create an equivalent, and lists the by-hand steps |
| `director` | Uses the Claude desktop app's session tools | Keep the plan file; use subagents (e.g. Antigravity's `invoke_subagent`) or separate chats of your harness |
| AI/plan file guard | Claude Code hook | Check staged files and unpushed commits by hand (`commit` skill), or call `hooks/guard.mjs` from your own hook |
| `advisor` | Uses the Claude desktop app's session tools | Use a read-only subagent (e.g. Antigravity's `invoke_subagent`) or your harness's own review mechanism |
| `deploy-monitor` | Uses Claude's browser MCP tools (`ToolSearch`) | In Antigravity, delegate browser steps to the `browser` subagent |
| `runner` | Uses the Claude desktop app's session tools | Use a cheap subagent for the same work |
| `/plugin` install | Claude Code only | Copy files as above |

## Equivalent by hand

- Commit subjects: check against `{gitmoji} {type} ({SCOPE}): {Message}` before committing; no co-author trailer.
- Push: run `git log -3 --oneline` and confirm any bump commit is HEAD.
- Subagents: keep to 5 per turn in total, cheapest model.
- Cleanup: delete `bash.exe.stackdump` after shell work on Windows.
