---
name: director
description: The reverse of advisor: this session plans and reviews, a separate "{Model} Implementer" session (default Sonnet 5.6, medium) writes the code from a .md plan file, back and forth until approved. Use when the user says director, delegate the implementation, or implement in a separate/cheaper session.
---
# Director

This session directs: plan, review, approve. The Implementer writes the code. Needs the Claude desktop app's session tools; if they are missing, say so and implement here with `psd-code:engineer`.

**Session mechanics** (tool loading, pricier-model start, subscribe-then-send, end your turn) are in `psd-code:advisor`: invoke it to read them, and do not create an Advisor.

**Hook check (first).** This flow relies on psd-code hooks (commit/push guard, subagent limit). Hooks only run in Claude Code; elsewhere ask the user once: "Create the equivalent hook first, or continue without it?"

## 1. Plan file
Write `.claude/plans/{task}.md` in the project and use its absolute path from then on:
- **Goal**, **Constraints**, **Files**
- **Todo**: `- [ ]` items, each with a "done when" check
- **Review notes** (empty)

No secrets in it. Keep it out of git: add `.claude/plans/` to the file printed by `git rev-parse --git-path info/exclude` (resolve it against the project folder, append only if missing). Do not touch `.gitignore`.

## 2. Model and session
1. Every time a session is created, ask (AskUserQuestion, recommended first): Sonnet 5.6 `claude-sonnet-5-6` at medium (Recommended), Haiku 5.5 `claude-haiku-5-5`, Opus 5.6 `claude-opus-5-6`. Never go above `medium` effort unless the user agrees. If the skill fired on its own, this question also asks whether to start a session at all.
2. Reuse an existing "{Model} Implementer" only if its `cwd` is this project's folder. Otherwise create one: `initiation: "user_asked"`, `context: "fresh"`, `title: "{Model} Implementer"`, `name: "{model}-implementer"`, `use_worktree: false` (the ignored plan file would not exist in a new worktree), `wake_when_done: true`. Omit `permission_mode` so it inherits. If this session is in plan mode the Implementer cannot edit: ask the user to leave plan mode first.
3. If the chosen model is pricier than yours, **or** the chosen effort is higher than yours, start with a "reply READY, do nothing else" prompt, set model and effort, confirm with `get_session`, then send the brief. Otherwise pass both to `start_session`.

## 3. Brief
Point to the plan, never copy it. `background` = Goal + Constraints (at least 80 characters). `prompt`:

> Plan: {absolute path}. The user chose this flow: I plan and review, you implement, and you commit when I send approval. Invoke `psd-code:engineer`, skip its advisor steps and never start an Advisor. Work the Todo in order; tick an item when its check passes. Do not commit, push or deploy until told. If blocked, write the question under Review notes and end your turn. Reply in at most 10 lines: done, tests, open questions.

After sending, **end your turn** and edit no project files while it works (shared folder). A session you started reports back on its own; if the idle subscription is refused, just send the message.

If the Implementer is denied an edit to the plan file, do not make that edit for it: it reports in its reply, and the user decides.

## 4. Review (on each notice)
1. Read the plan file and the whole change, untracked files included (`git status`, `git diff`), and run the tests yourself. The report alone is not proof.
2. Not approved: write numbered fixes under Review notes, then send "Fix the Review notes in {path}". After 3 rounds without approval, stop and ask the user.
3. Approved: send "Approved. Commit with `psd-code:commit`." Check `git log` afterwards.

Deploy stays with this session (`psd-code:deploy`) and needs the user's go-ahead. Subagent rules are the ones in `engineer`; each session gets its own limit.
