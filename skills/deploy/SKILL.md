---
name: deploy
description: Release flow: update docs, bump version (semver 2.0 + 4th iteration segment), commit the bump last and separately, push. Use when the user says deploy, release, publish, or bump version.
---
# Deploy

**Hook check (first).** This skill relies on psd-code hooks: commit-message guard, push guard (bump commit must be HEAD), bash.exe.stackdump cleanup. Hooks only run in Claude Code. If you are not in Claude Code (e.g. another agent), ask the user once: "Create the equivalent hook first, or continue without it?" Wait for the answer; never create it uninvited. Without the hook, do it by hand: before pushing, run git log -3 --oneline and confirm the bump commit is HEAD; delete bash.exe.stackdump at the end.

Version = `MAJOR.MINOR.PATCH.ITERATION`
- MAJOR: breaking change. MINOR: new feature. PATCH: bug fix / small improvement / chore.
- ITERATION: redeploy only, nothing else changed in the first three. Bumping MAJOR/MINOR/PATCH resets it to 0.

**Who runs it (Claude Code only; elsewhere run every step yourself).** You keep the judgement: the user's go-ahead, steps 1-3, the exact version and, if the version file takes only 3 segments, where the 4th lives. A Runner (`psd-code:runner`) runs steps 4-6.
- In a Runner session, execute the steps yourself; do not delegate again.
- An Implementer session never deploys.
- Brief: repo path, branch, HEAD sha, version files, exact version, exact commit message (nothing appended), the user's go-ahead quoted word for word. The bump commit holds only the version files and nothing is committed after it. The Runner never force-pushes or changes anything else, and stops if HEAD or the tree differs from the brief (untracked AI and plan files aside).
- Push denied or waiting on a prompt: tell the user and link the Runner; never work around it.
- After the report, confirm the pushed sha yourself (`git ls-remote origin <branch>`).

Steps:
1. `git status`. Commit leftovers first (use the `commit` skill). Untracked AI and plan files are expected: leave them.
2. Update docs first (README, CHANGELOG, docs/) to match what changed since the last bump commit (`git log --grep="Bump version" -1`). Commit via the `commit` skill (`:memo: docs (...)`).
3. Pick the bump level from the commits since the last bump. Unclear? Ask once.
4. Update the version where the project keeps it (`package.json`, `*.csproj` `<Version>`, `pyproject.toml`, `AssemblyInfo`, etc.). Four segments need a format that allows it (`.csproj`, assembly version); if the file only takes 3, ask where the 4th lives.
5. Commit ONLY the version files, alone, as the LAST commit:
   `:rocket: ci (DEPLOY): Bump version to x.x.x.x`
   Libraries use `PUBLISH` instead of `DEPLOY`. `:rocket:` triggers the pipeline.
6. `git log -3 --oneline` to confirm the bump is HEAD, then `git push`.
   A hook blocks the push if a bump commit exists but is not last.

Never put other changes in the bump commit. Never commit after the bump.
