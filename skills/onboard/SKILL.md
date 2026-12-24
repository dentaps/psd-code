---
name: onboard
description: Get knowledge of a project before working on it: read docs, refresh the graph, fix doc gaps, run tests, update benchmarks. Use when reading, scanning or starting work on any codebase.
---
# Onboard a project

**Hook check (first).** This skill relies on psd-code hooks: graphify nudge, commit-message guard, stackdump cleanup (via the graphify and commit skills). Hooks only run in Claude Code. If you are not in Claude Code (e.g. another agent), ask the user once: "Create the equivalent hook first, or continue without it?" Wait for the answer; never create it uninvited. Without the hook, do it by hand: follow the by-hand steps in those skills.

Do in order. Stop and report if a step fails.
1. Read all docs: README, TODO, CHANGELOG, docs/, CLAUDE.md/AGENTS.md.
2. Invoke `graphify` (`psd-code:graphify` in Claude Code) to refresh and query the graph for structure, entry points, hot paths (skip if the graphify wrapper is not installed here).
3. Update docs where details are missing or code changed without docs. Commit via `commit` (`psd-code:commit`).
4. Run ALL tests. Record pass/fail and coverage. Failing before you touched anything = report it, don't hide it.
5. Add or update benchmarks. All benchmark artifacts (code, results, reports) live in the project's `benchmark/` folder. Keep one baseline result file so later runs can compare.
6. Finish with: `engineer` (`psd-code:engineer`) for any change work.

Output: 5-line summary: what it is, how to run, test status, benchmark baseline, known gaps.
