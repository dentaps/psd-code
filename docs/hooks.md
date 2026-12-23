# Hooks

Registered in [`hooks/hooks.json`](../hooks/hooks.json), run with `node ${CLAUDE_PLUGIN_ROOT}/hooks/<script>`. All of them fail open: an internal error exits 0 and never blocks you. Claude Code only.

## guard.mjs

The commit and push check runs on the `Bash` and `PowerShell` tools, including PowerShell here-string messages.

**`pre`** (PreToolUse, matcher `Bash|PowerShell`)
- Only looks at a `git commit` or `git push` that starts a command or follows `;`, `&&`, `||`, `|` or `{` (so prose and script bodies that merely mention git are ignored).
- Commit subject must match `{gitmoji|emoji} {type} ({SCOPE_UPPER}): {message}` with `type` in feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert.
- A subject containing "Bump version" must be exactly `:rocket: ci (DEPLOY|PUBLISH): Bump version to x.x.x.x`.
- Any `Co-Authored-By` or "Generated with Claude" text in the message is rejected.
- On `git push`: if any commit in `@{u}..HEAD` is a bump commit and it is not the newest, the push is blocked.
- Limits: a commit with no inline message (editor, `-F`, `--no-edit`) cannot be checked and is allowed; a `git commit` on a later line of a multi-line command is not seen.

**`clean`** (PostToolUse `Bash`, Stop): removes `bash.exe.stackdump` from the working folder.

## subagent-gate.mjs

**`pre`** (PreToolUse, matcher `Agent|Task`): counts spawns per session in a temp file `psd-subagents-<hash>.json` (`{n, t, extra}`), serialised with a lock folder so parallel spawns count correctly.
- Denies the spawn when `n >= 5 + extra` (base from `PSD_SUBAGENT_LIMIT`), with a message telling the model to ask you.
- Denies any spawn that is not `model: "haiku"`, unless `CLAUDE_CODE_SUBAGENT_MODEL` is set.
- Count also resets after 10 minutes idle (turns that start without a prompt).

**`prompt`** (UserPromptSubmit): resets the count each time you send a message and reads `+N subagents` (or `subagents +N`) from it as that turn's extra cap. Blocks the app or another session puts into a prompt (`<cross-session-message>`, `<system-reminder>`, side-session, task and CI events) are ignored, so only your own words raise the cap.

Assumption to verify on your setup: nested subagents report the parent's `session_id` to the hook, so they share one count. If they do not, only top-level spawns are capped.

## graphify.mjs

**`start`** (SessionStart): always prints the advisor reminder (`invoke psd-code:advisor` for hard tasks). If the graphify wrapper exists (`$GRAPHIFY_HOME/bin/graphify`) it also prints the project's graph path and status.

**`pre`** (PreToolUse, matcher `Grep|Glob|Bash`): with a wrapper and an existing graph, blocks the first grep/glob/`rg`/`findstr` of a session per project with a pointer to `graphify query`; repeating the same search then runs. No wrapper or no graph: does nothing.

## Disable or debug

- Disable all: `/plugin disable psd-code@psd-code`.
- Run one by hand: `echo '{"cwd":".","tool_input":{"command":"git commit -m \"bad\""}}' | node hooks/guard.mjs pre` (exit 2 = blocked, message on stderr).
- Tests: `node tests/*.test.mjs`.
