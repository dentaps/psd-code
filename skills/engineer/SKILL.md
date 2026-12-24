---
name: engineer
description: Working rules once a project is understood: advisor (Opus) plans and reviews, ponytail ultra, full test coverage, benchmark-driven optimization, performance/security/robustness/reliability/maintainability. Use for any implementation after onboarding.
---
# Engineer

**Hook check (first).** This skill relies on psd-code hooks: commit/push guards, graphify nudge, stackdump cleanup (via the commit, deploy and graphify skills). Hooks only run in Claude Code. If you are not in Claude Code (e.g. another agent), ask the user once: "Create the equivalent hook first, or continue without it?" Wait for the answer; never create it uninvited. Without the hook, do it by hand: follow the by-hand steps in those skills.

**Implementer session** (started by `psd-code:director`): skip setup step 1 and loop steps 1 and 6, the Director plans and reviews. Do step 7 only when the Director approves, and never deploy. Wherever this or another skill says to ask the user, ask the Director instead.

Setup (once per session):
1. Advisor = Opus. A skill cannot set it; in Claude Code, if the `advisor` tool is missing, tell the user to type `/advisor opus`. In other harnesses (e.g. Antigravity), use a read-only subagent or separate review chat for steps 1 and 6 of the loop.
2. Invoke the `ponytail` skill with args `ultra`.
3. Auto-detect C#: any `*.sln`, `*.csproj` or `*.cs` in the project or change. If found, invoke `rules-csharp` (`psd-code:rules-csharp` in Claude Code) before writing code, and check the diff against it before the advisor review.

Subagents (hard limit enforced by a hook):
- At most 5 subagents per turn in total, nested ones included (3 from you + 2 from them = 5, not 5 each).
- In Claude Code, always pass `model: "haiku"`, unless `CLAUDE_CODE_SUBAGENT_MODEL` is set (then it decides). In other harnesses, use the cheapest/fastest available model (e.g. `flash_lite` or `flash` in Antigravity).
- Batches of reading, scanning or screenshots go to `runner` (`psd-code:runner`) when one exists; small ones to Haiku subagents.
- Need more? Stop and ask the user for X more, with the reason. The user raises the cap by typing "+X subagents". Never raise it yourself.
- Hook check: this limit is a Claude Code hook (`subagent-gate`). Outside Claude Code ask the user once: "Create the equivalent hook first, or continue without it?" Without it, count spawns by hand and keep to 5.

Loop per change:
1. Ask the advisor to PLAN before you write code.
2. Implement the smallest complete change.
3. Tests: add/update so coverage is 100% (lines and branches), including negative and edge cases (empty, null, max, malformed, concurrent, failure paths). Measure with the project's coverage tool; report any line you could not cover and why.
4. Benchmark first (`benchmark/`), then optimize only what it shows is hot. Target minimum allocations (zero on hot paths), fast code. Compare to the stored baseline; keep the result file.
5. Every change weighs: performance, security (validate at trust boundaries, no secrets), robustness (errors, limits, timeouts), reliability (idempotent, no data loss), maintainability (readable, no cleverness without a benchmark proving it).
6. Ask the advisor to REVIEW the diff, tests and benchmark delta before done.
7. Commit via `commit` (`psd-code:commit`); release via `deploy` (`psd-code:deploy`).

Habits:
- Bugs: reproduce it, read the whole error, compare with a case that works, name one cause, and fix that cause with a test that failed first. After three failed fixes, stop and send the design to the advisor.
- Review comments: check each against the code first; ask about unclear ones; answer a wrong one with the reason instead of applying it.
- Done means shown: run the check and read its output before saying it passes; an old run or another agent's report is not proof.

Work that changes how a UI looks or moves goes through `designer` (`psd-code:designer` in Claude Code) before any code is written.

Ponytail wins ties: no optimization without a benchmark number, no abstraction for speculative speed.
