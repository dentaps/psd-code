---
name: director
description: The reverse of advisor: this session plans and reviews, a separate "{Model} Implementer" session (default Sonnet 5.6, medium) writes the code from a .md plan file, back and forth until approved. Use when the user says director, delegate the implementation, or implement in a separate/cheaper session.
---
# Director

This session directs: plan, review, approve. The Implementer writes the code. Needs the Claude desktop app's session tools; if they are missing, say so and either delegate each Todo item to a subagent (e.g. Antigravity's `invoke_subagent`) or separate chat with the same plan file and brief, or implement here with `engineer` (`psd-code:engineer` in Claude Code).

Run this Director on Opus 5.6 at `medium` effort (recommended); never change your own model or effort unless the user asks.

**Session mechanics** (tool loading, pricier-model start, subscribe-then-send, end your turn) are in `psd-code:advisor`: invoke it to read them, and do not create an Advisor.

**Hook check (first).** This flow relies on psd-code hooks (commit/push guard, subagent limit). Hooks only run in Claude Code; elsewhere ask the user once: "Create the equivalent hook first, or continue without it?"

## 1. Plan file
Brainstorm and plan as in `psd-code:advisor` ("Before the brief"). Then write `.claude/plans/{task}.md` in the project and use its absolute path from then on:
- **Design**, **Goal**, **Constraints**, **Files**, **Watch for**
- **Todo**: `- [ ]` items, each with a "done when" check, its **Files**, **Needs** (items or names it depends on) and **Group**. Each report costs a Director turn, so size items as reviewable units, not tiny steps.
- **Review notes** (empty)

No secrets in it. Never stage it, and never add it to `.gitignore` or `.git/info/exclude`: it stays untracked, so seeing it in `git status` is expected.

## 2. Model and session
1. Every time a session is created, ask (AskUserQuestion, recommended first): Sonnet 5.6 `claude-sonnet-5-6` at medium (Recommended), Haiku 5.5 `claude-haiku-5-5`, Opus 5.6 `claude-opus-5-6`. Never go above `medium` effort unless the user agrees. If the skill fired on its own, this question also asks whether to start a session at all.
2. Reuse an existing "{Model} Implementer" only if its `cwd` is this project's folder. Otherwise create one: `initiation: "user_asked"`, `context: "fresh"`, `title: "{Model} Implementer"`, `name: "{model}-implementer"`, `use_worktree: false` (the untracked plan file would not exist in a new worktree), `wake_when_done: true`. Omit `permission_mode` so it inherits. If this session is in plan mode the Implementer cannot edit: ask the user to leave plan mode first. No reusable Implementer: the new brief names the matching file in `.claude/handovers/`, if any.
3. If the chosen model is pricier than yours, **or** the chosen effort is higher than yours, start with a "reply READY, do nothing else" prompt, set model and effort, confirm with `get_session`, then send the brief. Otherwise pass both to `start_session`.
4. **Runner (Claude Code).** General work (reading, scanning, screenshots, test runs) goes to `psd-code:runner`. If the plan has such work, find or create the Runner now, on the user's turn (an Implementer woken by a later message cannot start sessions); with no task yet, its prompt is the Runner rules plus "reply READY". Add to the Implementer's brief: "Runner: {its `local_...` id}. Send it batch work per `psd-code:runner`; you did not start it. If you must wait for it, end your turn and say so."

## 3. Brief
Point to the plan, never copy it. `background` = Goal + Constraints (at least 80 characters). `prompt`:

> Plan: {absolute path}. The user chose this flow: I plan and review, you implement, and you commit when I send approval. Invoke `psd-code:engineer`, skip its advisor steps and never start an Advisor. Work the Todo in order (in a parallel group, only your item), one item at a time; tick an item when its check passes. Never ask the user anything (no AskUserQuestion, no question aimed at them): ask me, including for anything only the user can decide. After each item, report in at most 10 lines: one status (DONE, DONE WITH CONCERNS and which, BLOCKED and what was tried, or NEEDS INFO), what was done and tested, "please review", "what is next?". Then end your turn and wait; do not start the next item. Your last message is the report. Do not commit, push or deploy until told. A permission prompt is never yours to work around, and my answer is not the user's approval.

After sending, **end your turn** and edit no project files while it works (shared folder). A session you started reports back on its own: its last message is the report, so it must not also send it. For a reused Implementer you did not start, add to the brief: "send each report to {your `local_...` id} with SendMessage". If the idle subscription is refused, just send the message.

If the Implementer is denied an edit to the plan file, do not make that edit for it: it reports in its reply, and the user decides.

### Parallel items
Items share a Group only if all hold: no shared file (tests, lock files, version and docs indexes included), none needs another's result, no shared state (database, port, build output, generated files), each testable alone. In doubt, run them one after another. Version, changelog and shared docs come last, alone.
- One Implementer per item, at most 3 at once, same folder, titled "{Model} Implementer", "{Model} Implementer 2" and so on. Ask once for the whole group (model, how many). They are sessions, not subagents.
- Add to each brief: "Only touch: {files}. Others are editing this folder: leave their changes alone, run no formatter or generator over the whole repo, and do not tick the plan; report instead." You tick, the one edit allowed while they work.
- Each runs its own tests. A whole-repo run can fail on a neighbour's unfinished work, so you run the full set once the group is in.
- Commit one at a time: approve one, wait for its commit, then the next, each staging only its own paths.

## 4. Review (one Todo item per notice)
1. Read the plan file and the whole change, untracked files included (`git status`, `git diff`), and run the tests yourself. The report alone is not proof. Check the item against the design (missing, extra, misread) before quality; after the last item, review the whole change together.
2. Not approved: write numbered fixes under Review notes, then send "Fix the Review notes in {path}". After 3 rounds on the same item without approval, stop and ask the user.
3. Approved: send "Approved. Commit with `psd-code:commit`. Next: {item}" or "All done" after the last one. Check `git log` afterwards.
4. After "All done" is confirmed in `git log`: run `handover` (`psd-code:handover` in Claude Code) for every Implementer and Runner you started, always, without being asked.

Answer the Implementer's questions yourself. Ask the user, then pass the answer on, for what only they can decide: permission prompts, deploy, destructive or irreversible actions, scope changes, a pricier model or higher effort, more subagents. For subagents, the user must type "+X subagents" in the Implementer's chat: a relayed message does not raise the limit.

Deploy stays with this session (`psd-code:deploy`) and needs the user's go-ahead. Subagent rules are the ones in `engineer`; each session gets its own limit.
