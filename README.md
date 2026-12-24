# psd-code

A Claude Code plugin with the PSD coding workflow: a strict commit format, a semver release flow, project onboarding, engineering rules, C# rules, a separate "Advisor" session, a cheap "Haiku Runner" session for easy work, design and SEO skills, and hooks that enforce the rules instead of trusting the model to remember them.

- **19 skills**: `commit`, `deploy`, `deploy-monitor`, `graphify`, `onboard`, `engineer`, `rules-csharp`, `advisor`, `director`, `runner`, `handover`, `workflow`, `designer`, `designer-atelier`, `designer-composition`, `designer-rendering`, `seo`, `seo-checker`, `seo-ai`
- **4 hooks** (Claude Code only): commit/push guard, 5-subagent limit, graphify nudge + advisor reminder, `bash.exe.stackdump` cleanup
- Pure Node (>= 18) scripts, no dependencies, fail-open (a bug in a hook never blocks your work)

## Install

### Claude Code (skills + hooks)

```
/plugin marketplace add dentaps/psd-code
/plugin install psd-code@psd-code
```

Then restart Claude Code. Update later with `/plugin marketplace update psd-code`. Remove with `/plugin uninstall psd-code@psd-code`.

Skills appear as `psd-code:<name>` (for example `psd-code:commit`).

### Other harnesses (skills only)

Skills are plain `SKILL.md` files, so any harness that reads that format can use them: copy the folders under [`skills/`](skills) into your harness's skills directory. Hooks are Claude Code specific and do not carry over; each skill has a **Hook check** that asks you whether to create the equivalent hook, and gives the by-hand steps if you decline. See [docs/other-harnesses.md](docs/other-harnesses.md).

## Skills

| Skill | Use it for |
|---|---|
| [`commit`](skills/commit/SKILL.md) | Commits as `{gitmoji} {type} ({SCOPE}): {Message}`, one per logical change, no co-author trailer |
| [`deploy`](skills/deploy/SKILL.md) | Release: docs first, semver bump with a 4th iteration segment, bump commit last and alone, push |
| [`deploy-monitor`](skills/deploy-monitor/SKILL.md) | Deploy, then watch the CI pipeline in a browser until the artifact is verified |
| [`graphify`](skills/graphify/SKILL.md) | Build/refresh/query a project knowledge graph in a central store (optional personal setup) |
| [`onboard`](skills/onboard/SKILL.md) | Learn a project: docs, graph, doc gaps, run tests, benchmarks |
| [`engineer`](skills/engineer/SKILL.md) | Implementation rules: advisor, ponytail ultra, 100% coverage, benchmark-driven optimization, subagent limits |
| [`rules-csharp`](skills/rules-csharp/SKILL.md) | C# rules from SonarQube's default profile, with a performance-first LINQ/loop policy |
| [`advisor`](skills/advisor/SKILL.md) | Brainstorm and plan with you, then a separate "{Model} Advisor" session that plans and reviews; never implements |
| [`director`](skills/director/SKILL.md) | The reverse of advisor: this session plans and reviews, separate "{Model} Implementer" sessions write the code, in parallel when items are independent |
| [`runner`](skills/runner/SKILL.md) | A cheap "Haiku Runner" session that executes easy, long or batch work (deploys, pipeline watching, scanning) and reports; in Claude Code a push from it may still ask your permission in the Runner's own chat |
| [`handover`](skills/handover/SKILL.md) | A finished session writes what it did and what went wrong, then the session that started it removes it (your approval) |
| [`workflow`](skills/workflow/SKILL.md) | The whole coding flow in order, by calling the other skills by name |
| [`designer`](skills/designer/SKILL.md) | Entry point for broad design work; routes to the design skills below |
| [`designer-atelier`](skills/designer-atelier/SKILL.md) | One visual direction from a brief, built to the bar of `hallmark` / `impeccable` |
| [`designer-composition`](skills/designer-composition/SKILL.md) | How a hero, poster or picture is arranged, before it is drawn or coded |
| [`designer-rendering`](skills/designer-rendering/SKILL.md) | Realistic real-time 3D, three.js first, one effect at a time |
| [`seo`](skills/seo/SKILL.md) | How public pages are found in search, inside spam policies |
| [`seo-checker`](skills/seo-checker/SKILL.md) | Scan a live, local or unpublished site, export CSV, at most five fixes |
| [`seo-ai`](skills/seo-ai/SKILL.md) | Being found and quoted correctly in AI answers |

Details: [docs/skills.md](docs/skills.md).

## Hooks

| Hook | Event | What it does |
|---|---|---|
| `guard.mjs pre` | PreToolUse (Bash, PowerShell) | Blocks a `git commit` whose subject breaks the format or carries a co-author trailer; blocks a push when a bump commit exists but is not the last commit; blocks committing or pushing AI and plan files outside plugin repos |
| `guard.mjs clean` | PostToolUse (Bash), Stop | Deletes `bash.exe.stackdump` in the working folder |
| `subagent-gate.mjs` | PreToolUse (Agent/Task), UserPromptSubmit | Max 5 subagents per turn (nested included), Haiku only; you raise it by typing `+N subagents` |
| `graphify.mjs` | SessionStart, PreToolUse (Grep/Glob/Bash) | Prints the advisor reminder (and graph info if graphify is set up); redirects the first grep per session to `graphify query` |

Details and failure modes: [docs/hooks.md](docs/hooks.md).

## Conventions it enforces

Commit subject:

```
{gitmoji} {type} ({SCOPE_UPPER_CASE}): {Message}
:sparkles: feat (AUTH): Add magic link login
```

Version bump commit, always last and alone (the rocket triggers a pipeline):

```
:rocket: ci (DEPLOY): Bump version to 1.4.2.0
:rocket: ci (PUBLISH): Bump version to 2.0.0.0     (libraries)
```

Version = `MAJOR.MINOR.PATCH.ITERATION`; the 4th segment is for redeploys only and resets to 0 when another segment changes.

## Configuration

| Setting | Default | Effect |
|---|---|---|
| `PSD_SUBAGENT_LIMIT` | `5` | Base subagent cap per turn |
| `CLAUDE_CODE_SUBAGENT_MODEL` | unset | If set, subagents may use that model; if unset the gate requires `model: "haiku"` |
| `GRAPHIFY_HOME` | `D:/git/projects/graphify` | Folder of your graphify wrapper. Without the wrapper the graphify hook only prints the advisor line |
| `+N subagents` (typed in chat) | none | Raises this turn's subagent cap by N |

To disable everything: `/plugin disable psd-code@psd-code`.

## Requirements

- Claude Code (hooks; the `advisor`, `director` and `runner` skills need the desktop app's session tools)
- Node.js 18 or newer on `PATH` (hooks run `node`)
- Git (for the guard's push check)
- Optional: the central graphify wrapper (`graphify` skill and hook)
- Optional: the `hallmark` and `impeccable` skills (`designer-atelier` builds through them), Chrome or Edge (`seo-checker` rendering check)

## Develop

```
node tests/guard.test.mjs
node tests/subagent-gate.test.mjs
node tests/graphify.test.mjs
node tests/seo-checker.test.mjs
```

Layout:

```
.claude-plugin/   plugin.json, marketplace.json
skills/           one folder per skill, each a SKILL.md
hooks/            hooks.json + the .mjs scripts it runs
tests/            plain node assert tests
docs/             skills, hooks, other harnesses
```

See [CHANGELOG.md](CHANGELOG.md). Licensed under [MIT](LICENSE).
