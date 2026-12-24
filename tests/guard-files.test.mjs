import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { blockedPath, checkFiles } from '../hooks/guard.mjs';

for (const p of ['.claude/settings.json', 'a/.Hallmark/x', '.claude-plugin/plugin.json', 'x/.cursor/rules', '.aider.conf.yml', 'AGENTS.md', 'sub/CLAUDE.md',
  'CLAUDE.local.md', '.mcp.json', '.github/copilot-instructions.md', 'skills/a/SKILL.md', 'PLAN.md', 'login-plan.md', 'TODO', 'notes/todos.txt', 'docs/plans/x.cs', 'docs/superpowers/plans/2026-01-01-login.md', 'docs/superpowers/specs/a-design.md', 'docs/a/plans/x.md'])
  assert.ok(blockedPath(p), p);
for (const p of ['README.md', 'src/pages/Skill/index.tsx', 'Plan.cs', 'TodoList.tsx', 'planet.md', 'explanation.md', '.github/workflows/ci.yml', 'docs/claude.png'])
  assert.ok(!blockedPath(p), p);

// Git for Windows can enable fsmonitor system-wide: each temp repo would leave a daemon running. Env, so guard.mjs's own git calls inherit it.
Object.assign(process.env, { GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'core.fsmonitor', GIT_CONFIG_VALUE_0: 'false' });
const top = mkdtempSync(join(tmpdir(), 'psd-guard-'));
const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const write = (root, f, body = 'x\n') => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), body); };
function repo(name, { init = true } = {}) {
  const root = join(top, name);
  mkdirSync(root, { recursive: true });
  git(root, 'init', '-q', '-b', 'main');
  git(root, 'config', 'user.name', 't');
  git(root, 'config', 'user.email', 't@example.invalid');
  if (init) commit(root, 'README.md');
  return root;
}
function commit(root, f, body) { write(root, f, body); git(root, 'add', '-f', f); git(root, 'commit', '-q', '-m', f); }
const M = 'git commit -m ":sparkles: feat (A): b"';
const blocked = (cmd, cwd, re = /blocked/) => assert.match(checkFiles(cmd, cwd) ?? '', re, cmd);
const allowed = (cmd, cwd) => assert.equal(checkFiles(cmd, cwd), null, cmd);

try {
  // staged: new, then tracked; inline message not needed; deletion passes
  const a = repo('a');
  write(a, 'CLAUDE.md');
  git(a, 'add', 'CLAUDE.md');
  blocked(M, a, /restore --staged -- "CLAUDE\.md"/);
  blocked('git commit', a);
  blocked('git commit -F msg.txt', a);
  git(a, 'commit', '-q', '-m', 'seed');
  write(a, 'CLAUDE.md', 'changed\n');
  allowed(M, a); // unstaged, plain commit
  blocked(M.replace('commit', 'commit -a'), a);
  blocked(`${M} CLAUDE.md`, a);
  git(a, 'add', 'CLAUDE.md');
  blocked(M, a);
  git(a, 'rm', '-q', '-f', '--cached', 'CLAUDE.md');
  rmSync(join(a, 'CLAUDE.md'));
  allowed(M, a); // deletion
  git(a, 'commit', '-q', '-m', 'remove');

  // untracked, nested; chained add; other ways to point at the repo
  write(a, '.claude/plans/x.md');
  write(a, 'src/pages/Skill/index.tsx');
  git(a, 'add', 'src');
  allowed(M, a);
  allowed(M.replace('commit', 'commit -a'), a);
  blocked(`git add . && ${M}`, a, /separate commands/);
  blocked(`git add .\n${M}`, a);
  blocked(`git add .; if ($?) { ${M} }`, a);
  blocked(`cd a && git add . && ${M}`, top);
  blocked(`git -C "${a}" add . && git -C "${a}" ${M.slice(4)}`, top);
  blocked('cd "$REPO" && git commit -m x', top, /literal path/);
  blocked(`cd /tmp/${top.split(/[\\/]/).pop()}/a && git add . && ${M}`, top);
  allowed(`echo "git add . && git commit"`, a);
  git(a, 'commit', '-q', '-m', 'page');

  // a skill folder blocks everything in it; a root SKILL.md only itself
  write(a, 'tools/x/SKILL.md');
  write(a, 'tools/x/run.js');
  git(a, 'add', 'tools/x/run.js');
  blocked(M, a, /tools\/x\/run\.js/);
  git(a, 'reset', '-q');
  rmSync(join(a, 'tools'), { recursive: true });
  write(a, 'SKILL.md');
  write(a, 'app.js');
  git(a, 'add', 'app.js');
  allowed(M, a);

  // tracked file first in status -z output (leading space)
  const s = repo('s');
  commit(s, 'AGENTS.md');
  write(s, 'AGENTS.md', 'y\n');
  blocked('git commit -am "x"', s, /"AGENTS\.md"/);

  // no commits yet
  const n = repo('n', { init: false });
  write(n, 'PLAN.md');
  git(n, 'add', 'PLAN.md');
  blocked(M, n, /rm --cached -- "PLAN\.md"/);

  // a merge: the other side's files pass, our own do not
  const m = repo('m');
  git(m, 'checkout', '-q', '-b', 'mate');
  commit(m, 'AGENTS.md');
  git(m, 'checkout', '-q', 'main');
  commit(m, 'own.js');
  git(m, 'merge', '-q', '--no-commit', '--no-ff', 'mate');
  allowed('git commit --no-edit', m);
  write(m, 'own.js', 'y\n');
  allowed(`git add own.js && ${M}`, m);
  write(m, 'PLAN.md');
  git(m, 'add', 'PLAN.md');
  blocked('git commit --no-edit', m, /"PLAN\.md"/);

  // push: history counts, deleting later is not enough; merged remote work does not
  const remote = join(top, 'remote.git');
  git(top, 'init', '-q', '--bare', '-b', 'main', remote);
  const p = repo('p');
  git(p, 'remote', 'add', 'origin', remote);
  git(p, 'push', '-q', '-u', 'origin', 'main');
  const mate = join(top, 'mate');
  git(top, 'clone', '-q', remote, mate);
  git(mate, 'config', 'user.name', 't');
  git(mate, 'config', 'user.email', 't@example.invalid');
  commit(mate, 'AGENTS.md');
  git(mate, 'push', '-q');
  commit(p, 'mine.js');
  git(p, 'fetch', '-q');
  git(p, 'merge', '-q', '--no-edit', 'origin/main');
  allowed('git push', p);
  git(p, 'checkout', '-q', '-b', 'feature');
  commit(p, 'TODO.md');
  git(p, 'rm', '-q', 'TODO.md');
  git(p, 'commit', '-q', '-m', 'gone');
  blocked('git push -u origin feature', p, /"TODO\.md"/);
  blocked('git push', p);
  blocked('git push origin feature:other', p);
  blocked('git push --all', p);
  allowed('git push origin main 2>&1', p);
  allowed('git push origin --delete feature', p);
  blocked(`cd "${p}" && git push`, top);

  // plugin repos are exempt, but only once the manifest is committed
  const g = repo('g');
  commit(g, '.claude-plugin/plugin.json', '{}');
  write(g, 'CLAUDE.md');
  git(g, 'add', 'CLAUDE.md');
  allowed(M, g);
  const fresh = repo('fresh', { init: false });
  write(fresh, '.claude-plugin/plugin.json', '{}');
  write(fresh, 'skills/a/SKILL.md');
  git(fresh, 'add', '.');
  allowed(M, fresh);
  const u = repo('u');
  write(u, '.claude-plugin/plugin.json', '{}');
  git(u, 'add', '.');
  blocked(M, u);

  // the hook itself: exit codes
  const guard = join(dirname(fileURLToPath(import.meta.url)), '..', 'hooks', 'guard.mjs');
  const run = (command, cwd) => spawnSync(process.execPath, [guard, 'pre'], { input: JSON.stringify({ cwd, tool_input: { command } }), encoding: 'utf8' });
  assert.equal(run(M, u).status, 2);
  assert.equal(run('git commit', u).status, 2);
  assert.equal(run('git commit -m "bad"', g).status, 2); // format still applies in plugin repos
  assert.equal(run(M, g).status, 0);
  assert.equal(run('git status', u).status, 0);
  console.log('ok');
} finally {
  rmSync(top, { recursive: true, force: true });
}
