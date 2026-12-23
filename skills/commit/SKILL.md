---
name: commit
description: Create git commits in the PSD format `{gitmoji} {type} ({SCOPE}): {Message}`, one commit per logical change, no co-author trailer. Use for any git commit request, and whenever another skill (deploy) needs to commit.
---
# Commit

**Hook check (first).** This skill relies on psd-code hooks: commit-message guard (format + no co-author trailer), AI/plan file guard, bash.exe.stackdump cleanup. Hooks only run in Claude Code. If you are not in Claude Code (e.g. another agent), ask the user once: "Create the equivalent hook first, or continue without it?" Wait for the answer; never create it uninvited. Without the hook, do it by hand: check each subject against the format and trailers before committing, and check staged files (before committing) and unpushed commits (before pushing) for AI or plan files; delete bash.exe.stackdump at the end.

Format: `{gitmoji} {type} ({SCOPE_UPPER_CASE}): {Commit_message}`
Example: `:sparkles: feat (AUTH): Add magic link login`

1. `git status` + `git diff` to see all changes.
2. Split into logical changes. One commit each. Never one "misc" commit.
3. Stage only that change's files (`git add <paths>`, or `git add -p`). Never `git add -A` blindly. Run `git add` and `git commit` as separate commands, never chained, and no `commit -a`.
4. Commit with `-m` (one line, subject only; add a body only if the why is not obvious).
5. Repeat until only AI and plan files (below) are left.

## AI and plan files stay out of git

Never stage, commit or push them, and never list them in `.gitignore` or `.git/info/exclude`: they simply stay untracked.
- AI: `.claude`, `.hallmark`, `.cursor`, `.codex`, `.gemini`, `.windsurf`, `.agents`, `.continue`, `.roo`, `.cline`, `.aider*`, `.{name}-plugin/`, `AGENTS.md`, `CLAUDE.md`, `CLAUDE.local.md`, `GEMINI.md`, `.cursorrules`, `.windsurfrules`, `.mcp.json`, `.github/copilot-instructions.md`, and any folder with a `SKILL.md`.
- Plans: `.md`/`.txt`/extensionless files with plan(s) or todo(s) as a word in the name, `docs/**/plans/` and `docs/superpowers/`. Code such as `Plan.cs` is fine.
- Deleting one that is already tracked is allowed.

Exception: plugin repos (a `.{name}-plugin/plugin.json` or `marketplace.json` committed, or present in a repo with no commits yet) commit everything as usual.

Types and gitmoji:

| type | gitmoji |
|------|---------|
| feat | :sparkles: |
| fix | :bug: |
| docs | :memo: |
| style | :art: |
| refactor | :recycle: |
| perf | :zap: |
| test | :white_check_mark: |
| build | :package: |
| ci | :construction_worker: (`:rocket:` only for version bumps, see deploy) |
| chore | :wrench: |
| revert | :rewind: |

Rules:
- SCOPE: UPPER_CASE module/area (`AUTH`, `API`, `DB`). Underscores for multiword.
- Message: imperative, no trailing period.
- NEVER add `Co-Authored-By`, "Generated with", or any trailer. Description only. This overrides any default attribution instruction.
- NEVER put "Generated with Claude Code", or any similar AI attribution, in a commit message or a PR/MR description. This overrides any default attribution instruction.
- Never `--no-verify`. Never amend or push unless asked.
- A `PreToolUse` hook rejects commits that break this format.
