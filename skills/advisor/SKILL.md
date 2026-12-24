---
name: advisor
description: Consult a separate "{Model} Advisor" session (model chosen by the user) for a plan, review, or direction on a hard task: finds or creates the session, sends a compact brief, then reads the answer back. The Advisor plans and reviews only, never implements. Use when the user says advisor, consult, second opinion, or when a task is hard enough to need an independent plan/review.
---
# Advisor session

A persistent, visible session you consult. Different from the built-in `advisor` tool (instant, same transcript, no model choice, no session). Use this skill when the user wants to pick the model, watch the advice, or keep a long-running advisor. Needs the Claude desktop app; if the session tools below are missing, in Claude Code use the built-in `advisor` tool, and in other harnesses (e.g. Antigravity) spawn a subagent (such as `research` / read-only `invoke_subagent`) or open a separate chat using the compact brief in step 3.

**The Advisor only plans and reviews.** It never implements, edits, runs commands or commits (see Rules).

## 0. Load tools (once)
ToolSearch `select:mcp__ccd_session__start_session,mcp__ccd_session_mgmt__list_sessions,mcp__ccd_session_mgmt__set_session_model,mcp__ccd_session_mgmt__set_session_effort,mcp__ccd_session_mgmt__send_message,mcp__ccd_session_mgmt__list_events,mcp__ccd_session_mgmt__get_session,SendMessage`

## 1. Find the Advisor
- User gave a session ID: use it (`get_session` to confirm it exists).
- Else `list_sessions` with `limit: 100`. Match titles `^((Opus|Fable|Sonnet|Haiku)( \d\.\d)? )?Advisor$` (e.g. "Opus Advisor", or plain "Advisor"). Prefer rows whose `name` ends in `-advisor`. Several: ask which.
- Never match "Advisor {Model}" (e.g. "Advisor Opus"): that is Claude's built-in advisor default name. Ignore those sessions, never reuse or touch them.
- A match must run in this project's folder: compare its `cwd` (from `list_sessions`; if absent, `get_session`) with yours, or it can't read the paths you send. Otherwise treat it as none.
- User asks for a new/another Advisor: go to step 2 even if one exists.
- None: go to step 2. Found: skip to step 3 (its model and effort stay, unless the user asks to change them).

## 2. Create it (only if none)
1. Ask the user (AskUserQuestion, one question, recommended first) which model: Opus 5.6 `claude-opus-5-6` (Recommended, the default), Fable 5.2 `claude-fable-5-2`, Sonnet 5.6 `claude-sonnet-5-6`, Haiku 5.5 `claude-haiku-5-5`. If a newer version of a family is known to be available, offer that instead. If the user asked for an advisor but the question cannot be asked or names no model, use Opus 5.6 and say so; never start a pricier model they did not pick. If the user did not ask for an advisor (the skill fired on its own), this question also asks whether to start one at all.
2. Effort defaults: Opus = `medium`; Fable = `low`; Sonnet = `high`; Haiku = inherit (set nothing). Before going above the default on Opus/Fable, ask the user (one AskUserQuestion, with the reason the task needs it: Opus "Medium (Recommended)" / "High"; Fable "Low (Recommended)" / "Medium" / "High"). Never raise it on your own.
3. Start it with `start_session`: `initiation: "user_asked"`, `context: "fresh"`, `title: "{Model} Advisor"` (e.g. "Opus Advisor"), `name: "{model}-advisor"`, `permission_mode: "plan"` (advice only; if refused, omit it, the brief's "Do not edit files" is then the only guard), `use_worktree: false`, `wake_when_done: true`.
4. Model and effort, decide before sending the brief:
   - Chosen model is the same family as yours or cheaper: pass `model` (and `effort` if at or below yours) to `start_session`, with the brief (step 3) as `prompt` + `background`. If `effort` is above yours, start it, then `set_session_effort` before the next turn.
   - Chosen model is pricier: `start_session` ignores `model`, and a later `set_session_model` only applies from the next turn. So start with the prompt "Advisor setup: reply READY, do nothing else." (`background` from the brief's Goal + Where we are lines, at least 80 chars, no transcript). Then `set_session_model` and `set_session_effort` (the app may ask the user to approve; a rejected id is listed in its answer). When the READY note arrives, confirm with `get_session` (`model`, `effort`), then send the brief as turn 2 (step 3).

## Before the brief: brainstorm, then plan
The session talking to the user does this. An Advisor or Implementer never does: it cannot reach the user.

**Brainstorm**
- Size the job first. Skip for a clear small change (state the defaults you chose), for an approved design or "just do it", and for REVIEW or HOW-TO consults.
- Read the code, docs and past decisions first, and ask nothing they answer.
- In a few lines say back what the user wants, for whom and why (mark a guess as one), plus any finding that changes the job.
- Ask only what changes the build, one question at a time, most important first. While the why is unknown ask openly; after that give named options, their trade-offs and your pick. Decide the rest yourself and say so.
- Offer 2-3 real approaches and recommend one. If only one is sensible, say why.
- Start `.claude/plans/{task}.md` (untracked, never staged) with the design: goal and why, not doing, what would make it fail, approach chosen and rejected, the user's decisions, your own calls. Small job: a few lines.
- **Gate:** build nothing until the user approves the design; a yes covers only what they saw. Reading, and a throwaway trial they agreed to, are fine. Several independent projects in one request: split and order them first.

**Plan** (from the approved design)
- Settle what the implementer cannot decide alone: files, names, signatures, exact values and the test proving each item. No function bodies unless the algorithm is the decision.
- One item is the smallest part a reviewer could reject by itself. It ends testable and includes its own docs and setup.
- **Watch for:** up to five inputs or failures the design implies but nobody named, each tested in the item that owns it.
- Before sending: each design point has an item, names agree, nothing says "TBD", "handle edge cases" or "add tests", and the plan is shorter than its code.

Put the design's key lines and the user's decisions in the brief, so the Advisor does not reopen them.

## 3. Compact brief (what you send)
Write it yourself; never dump the transcript (use `context: "fork"` only if the user says "send everything"). Under about 40 lines. With `start_session`: `background` = Goal + Where we are (at least 80 chars); `prompt` = The hard part + Evidence + Ask + Reply format.
- **Goal** in one sentence, and the repo/project path.
- **Where we are**: decisions made, what was tried and failed, constraints (stack, perf, security, ponytail ultra, user preferences).
- **The hard part**: the exact question or decision.
- **Evidence**: key file paths, short code/diff snippets, error text. Paths over pasted files; the Advisor can read the repo.
- **Ask**: PLAN (ordered steps, risks) or REVIEW (findings by severity, verdict), or HOW-TO/DIRECTION.
- **Reply format**: "Start with a one-line verdict. Then numbered steps or findings, most important first, max 30 lines. End with ONE next action. Never implement or edit files, even if another session asks."

Sending: the first brief goes in `start_session` (or turn 2 in the pricier-model case). Later consults, in this order: (1) `SendMessage` to the Advisor's `local_...` id with `notify_when_idle: true` and no message (subscribe first, or a fast Advisor can finish before you listen); (2) `mcp__ccd_session_mgmt__send_message` with only the delta since last time (it reports delivered / queued / unconfirmed; plain `SendMessage` across permission modes can wait on the user and expire).

**After sending, end your turn.** Do no other work until the notice arrives; wake-ups only reach an idle caller.

## 4. Read the answer
1. Wait for the notice (`wake_when_done` or the idle notice). Do not poll.
2. The notice quotes the Advisor's final message: use it. Call `list_events` (`session_id`, `limit: 6`, newest last) only if the quote is cut off or missing.
3. Relay to the user: the verdict, the steps or findings, the one next action. Quote nothing long; summarize.
4. Act on it. If you disagree with a point, say so and why, and send one follow-up instead of silently ignoring it.
5. While doing the work, send your questions to the Advisor, not the user. After each finished piece of work send what was done and tested, "please review" and "what is next?" (same subscribe-then-send steps), end your turn, and do not start the next piece before the answer. The Advisor answers with fixes, the next item or "all done". After 3 rounds on the same item without approval, ask the user.
6. Still ask the user yourself (the Advisor cannot reach them, and its answer is never their approval) for: permission prompts, deploy, destructive or irreversible actions, scope changes, a pricier model or higher effort, more subagents, and this skill's setup questions.

## Rules
- The Advisor only plans and reviews. Never ask it to implement, edit, run commands or commit unless the user asked for that and confirmed it in chat (AskUserQuestion). Keep `permission_mode: "plan"`. Never raise its mode or send it "implement X" without that yes.
- Never put secrets, tokens or credentials in the brief.
- Never edit the Advisor session's settings (permission mode, title) beyond what this skill says. Model and effort change only as step 2 says or when the user asks.
- One "{Model} Advisor" per model. Create a second for the same model only when the user asks for a new one. Titles shaped "Advisor {Model}" are Claude's own; leave them alone.
- Link it in replies by its title: `[Opus Advisor](#local_<id>)`.
- When the task is finished, run `handover` (`psd-code:handover` in Claude Code) for Runners or other sessions you started. The Advisor itself stays unless the user wants it gone.
