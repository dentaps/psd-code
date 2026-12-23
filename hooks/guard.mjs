import { readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const FORMAT = /^(:[a-z0-9_+-]+:|\p{Extended_Pictographic}️?) (feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert) \([A-Z0-9_]+\): \S/u;
const BUMP = /^:rocket: ci \((DEPLOY|PUBLISH)\): Bump version to \d+\.\d+\.\d+\.\d+$/;
// git statement at command start or after ; && || | (not prose or script bodies)
const gitCmd = (sub) => new RegExp(`(?:^|[;&|{]\\s*)git\\s+(?:(?:-C|-c)\\s+\\S+\\s+|--\\S+\\s+)*${sub}\\b`);
const TRAILER = /co-authored-by|generated with \[?claude/i;

export function commitSubjects(cmd) {
  if (!gitCmd('commit').test(cmd.trimStart())) return null;
  const msgs = [];
  const heredoc = cmd.match(/<<-?\s*['"]?(\w+)['"]?\n([\s\S]*?)\n\s*\1/);
  if (heredoc) msgs.push(heredoc[2]);
  // PowerShell here-string (@'...'@ or @"..."@) first in the alternation, so its body is not scanned again.
  for (const m of cmd.matchAll(/(?:-m\s*|--message[= ])\s*(?:@(['"])\r?\n([\s\S]*?)\r?\n\1@|"((?:[^"\\]|\\.)*)"|'([^']*)')/g)) msgs.push(m[2] ?? m[3] ?? m[4]);
  return msgs;
}

export function checkCommit(cmd) {
  const msgs = commitSubjects(cmd);
  if (!msgs?.length) return null; // no inline message (editor/-F/--no-edit): cannot check
  if (msgs.some((m) => TRAILER.test(m))) return 'Commit message has a co-author/generated trailer. Remove it.';
  const subject = msgs[0].trim().split('\n')[0];
  if (!FORMAT.test(subject))
    return `Bad commit subject: "${subject}"\nUse: {gitmoji} {type} ({SCOPE_UPPER}): {Message}  e.g. ":sparkles: feat (AUTH): Add login"`;
  if (/Bump version/i.test(subject) && !BUMP.test(subject))
    return `Bad bump commit. Use exactly: ":rocket: ci (DEPLOY|PUBLISH): Bump version to x.x.x.x"`;
  return null;
}

export function checkPush(subjects) { // subjects: newest first
  const i = subjects.findIndex((s) => BUMP.test(s));
  return i > 0 ? `Bump commit "${subjects[i]}" is not the last commit (${i} commit(s) after it). Re-order so it is HEAD, then push.` : null;
}

const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

function pushedSubjects(cwd) {
  try { return git(cwd, 'log', '--format=%s', '@{u}..HEAD').split('\n').filter(Boolean); }
  catch { try { return git(cwd, 'log', '-20', '--format=%s').split('\n').filter(Boolean); } catch { return []; } }
}

function main() {
  const mode = process.argv[2];
  const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
  const cwd = input.cwd || process.cwd();
  if (mode === 'clean') { rmSync(join(cwd, 'bash.exe.stackdump'), { force: true }); return; }
  const cmd = input.tool_input?.command ?? '';
  let err = checkCommit(cmd);
  if (!err && gitCmd('push').test(cmd.trimStart())) err = checkPush(pushedSubjects(cwd));
  if (err) { console.error(err); process.exit(2); }
}

if (['pre', 'clean'].includes(process.argv[2])) {
  try { main(); } catch (e) { if (e?.code !== 'EPIPE') process.exit(0); } // never block on guard bugs
}
