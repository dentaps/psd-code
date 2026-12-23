import { readFileSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve, isAbsolute, posix } from 'node:path';
import { homedir, tmpdir } from 'node:os';

const FORMAT = /^(:[a-z0-9_+-]+:|\p{Extended_Pictographic}️?) (feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert) \([A-Z0-9_]+\): \S/u;
const BUMP = /^:rocket: ci \((DEPLOY|PUBLISH)\): Bump version to \d+\.\d+\.\d+\.\d+$/;
// git statement at command start or after ; && || | { (not prose or script bodies)
const ARG = `(?:"[^"]*"|'[^']*'|[^\\s;&|"'])+`;
const gitCmd = (sub) => new RegExp(`(?:^|[;&|{]\\s*)(?:\\w+=\\S*\\s+)*(?:rtk\\s+(?:bypass\\s+)?)?git\\s+(?:(?:-C|-c)\\s+${ARG}\\s+|--\\S+\\s+)*${sub}(?![-\\w])`);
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

// --- AI and plan files stay out of git (plugin repos excepted) ---

const AI_DIR = /^\.(claude|hallmark|cursor|codex|gemini|windsurf|agents|continue|roo|cline|aider.*|.+-plugin)$/;
const AI_FILE = /^(agents\.md|claude\.md|claude\.local\.md|gemini\.md|\.cursorrules|\.windsurfrules|\.mcp\.json|\.aider.*)$/;
const MANIFEST = /^\.[^/]+-plugin\/(plugin|marketplace)\.json$/i;

export function blockedPath(path) { // repo-relative, forward slashes; skill folders are checked separately
  const p = path.toLowerCase();
  const parts = p.split('/');
  const name = parts.pop();
  if (parts.some((d) => AI_DIR.test(d)) || AI_FILE.test(name) || name === 'skill.md') return true;
  if (p === '.github/copilot-instructions.md' || p.endsWith('/.github/copilot-instructions.md')) return true;
  if (/(^|\/)docs\/((.*\/)?plans|superpowers)\//.test(p)) return true;
  const plan = /^(.+?)(\.md|\.txt)?$/.exec(name);
  if (!plan[2] && name.includes('.')) return false; // code such as plan.cs
  return plan[1].split(/[^a-z0-9]+/).some((w) => /^(plans?|todos?)$/.test(w));
}

function blockedFiles(root, files) {
  const skills = new Set(files.filter((f) => /(^|\/)skill\.md$/i.test(f)).map((f) => posix.dirname(f)));
  skills.delete('.'); // a SKILL.md at the repo root blocks only itself
  const inSkill = (f) => {
    for (let d = posix.dirname(f); d !== '.'; d = posix.dirname(d))
      if (skills.has(d) || existsSync(join(root, d, 'SKILL.md'))) return true;
    return false;
  };
  return [...new Set(files)].filter((f) => blockedPath(f) || inSkill(f));
}

const gitRaw = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
const git = (cwd, ...a) => gitRaw(cwd, ...a).trim();
const tryGit = (cwd, ...a) => { try { return git(cwd, ...a); } catch { return null; } };
const nul = (s) => s.split('\0').map((x) => x.replace(/^\n+/, '')).filter(Boolean);
const hasHead = (root) => tryGit(root, 'rev-parse', '--verify', '-q', 'HEAD') !== null;

function isPluginRepo(root) { // judged by HEAD, so an untracked or merely staged manifest does not switch the guard off
  if (hasHead(root)) return nul(gitRaw(root, 'ls-tree', '-r', '--name-only', '-z', 'HEAD')).some((f) => MANIFEST.test(f));
  return readdirSync(root).filter((d) => /^\..+-plugin$/i.test(d))
    .some((d) => ['plugin.json', 'marketplace.json'].some((f) => existsSync(join(root, d, f))));
}

// Same length as the input, with the content of heredocs and quoted strings blanked out, so separators inside them do not count.
const mask = (cmd) => cmd.replace(
  /(<<-?[ \t]*(['"]?)(\w+)\2[^\n]*\n)([\s\S]*?)(?=\n[ \t]*\3\b)|@(['"])\r?\n[\s\S]*?\r?\n\5@|"(?:[^"\\]|\\.)*"|'[^']*'/g,
  (m, head, _q, _tag, body) => (head ? head + 'x'.repeat(body.length) : m[0] + 'x'.repeat(m.length - 2) + m.at(-1)),
).replace(/[\\`]\r?\n/g, (m) => ' '.repeat(m.length));

const unquote = (t) => t.replace(/"((?:[^"\\]|\\.)*)"|'([^']*)'/g, (_, a, b) => a ?? b);

function toDir(base, raw) { // null = cannot tell which folder that is
  let p = raw.replace(/^(~|\$HOME|\$\{HOME\}|\$env:USERPROFILE)(?=$|[\\/])/i, () => homedir());
  if (process.platform === 'win32') p = p.replace(/^\/tmp(?=\/|$)/, () => tmpdir()).replace(/^\/([a-z])(?=\/|$)/i, '$1:/');
  if (p === '-' || /[$`]|%\w+%/.test(p)) return null;
  if (isAbsolute(p)) return resolve(p);
  return base === null ? null : resolve(base, p);
}

export function gitActions(cmd, cwd) { // [{ sub, args, dir }] in command order
  const actions = [];
  let dir = cwd;
  for (const seg of mask(cmd).matchAll(/[^;&|\n{}()]+/g)) {
    const t = (cmd.slice(seg.index, seg.index + seg[0].length).match(/(?:"(?:[^"\\]|\\.)*"|'[^']*'|[^\s"'])+/g) ?? []).map(unquote);
    let i = 0;
    while (/^(\w+=.*|rtk|bypass|then|do|else|sudo|command|time)$/.test(t[i] ?? '')) i++;
    if (/^(cd|pushd|chdir|sl|set-location|push-location)$/i.test(t[i] ?? '')) {
      const to = t.slice(i + 1).find((a) => a === '-' || !/^(-|\/d$)/i.test(a));
      dir = toDir(dir, to ?? '~');
      continue;
    }
    if (!/(^|[\\/])git(\.exe)?$/i.test(t[i] ?? '')) continue;
    let at = dir;
    for (i++; t[i]?.startsWith('-'); i++) {
      if (t[i] === '-C') at = toDir(at, t[++i] ?? '.');
      else if (t[i] === '-c') i++;
    }
    if (t[i]) actions.push({ sub: t[i], args: t.slice(i + 1), dir: at });
  }
  return actions;
}

function commitForm(args) { // -a, or explicit paths
  let all = false, paths = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--') { paths ||= i + 1 < args.length; break; }
    if (/[<>]/.test(a)) { if (/[<>]$/.test(a)) i++; } // redirection
    else if (a.startsWith('--')) {
      if (a === '--all') all = true;
      else if (/^--(message|file|author|date|reuse-message|reedit-message|fixup|squash|template|trailer)$/.test(a)) i++;
    } else if (a.startsWith('-')) {
      for (let k = 1; k < a.length; k++) {
        if (a[k] === 'a') all = true;
        if ('mFcCt'.includes(a[k])) { if (k === a.length - 1) i++; break; }
      }
    } else paths = true;
  }
  return { all, paths };
}

function stagedFiles(root) {
  const against = (...rev) => nul(gitRaw(root, 'diff', '--cached', '--name-only', '-z', '--no-renames', '--diff-filter=d', ...rev));
  const files = against();
  if (tryGit(root, 'rev-parse', '--verify', '-q', 'MERGE_HEAD') === null) return files;
  const ours = new Set(against('MERGE_HEAD')); // what arrives unchanged from the other side is not ours to block
  return files.filter((f) => ours.has(f));
}

function changed(root, { untracked, ignored }) { // unstaged changes, deletions left out
  return nul(gitRaw(root, 'status', '--porcelain', '-z', '--no-renames', '--untracked-files=all', ...(ignored ? ['--ignored'] : [])))
    .filter((e) => e[1] !== ' ' && !e.slice(0, 2).includes('D') && (untracked || !e.startsWith('??')))
    .map((e) => e.slice(3));
}

function pushedFiles(root, args) { // files added or modified by any commit this push would send
  if (args.some((a) => a === '--delete' || a === '-d')) return [];
  const words = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '-o' || args[i] === '--push-option') i++;
    else if (/[<>]/.test(args[i])) { if (/[<>]$/.test(args[i])) i++; }
    else if (!args[i].startsWith('-')) words.push(args[i]);
  }
  const branch = tryGit(root, 'symbolic-ref', '--short', '-q', 'HEAD');
  const config = (key) => tryGit(root, 'config', key);
  const remote = words.shift() || config(`branch.${branch}.pushRemote`) || config('remote.pushDefault') || config(`branch.${branch}.remote`) || 'origin';
  let revs = words.filter((w) => w !== 'tag').map((w) => w.replace(/^\+/, '').split(':')[0]).filter(Boolean);
  if (args.includes('--all') || args.includes('--mirror')) revs = ['--branches'];
  else if (args.includes('--tags')) revs.push('--tags');
  else if (!words.length) revs = ['HEAD'];
  if (!revs.length) return []; // only branch deletions
  const log = (r) => nul(gitRaw(root, 'log', ...r, '--not', `--remotes=${remote}`, '-c', '--name-only', '--no-renames', '--diff-filter=AMTR', '--format=', '-z'));
  try { return log(revs); } catch { return log(['HEAD']); }
}

const PLUGIN_NOTE = 'These files stay untracked: do not add them to .gitignore or .git/info/exclude either. (Only plugin repos may commit them. To turn this repo into one, the user commits the manifest in their own terminal.)';

export function checkFiles(cmd, cwd) {
  let chained = false, force = false;
  for (const { sub, args, dir } of gitActions(cmd, cwd)) {
    if (/^(add|stage|mv)$/.test(sub)) { chained = true; force ||= args.some((a) => a === '--force' || /^-[a-z]*f/.test(a)); continue; }
    if (sub !== 'commit' && sub !== 'push') continue;
    if (dir === null) return `Cannot tell which repo this git ${sub} runs in. Use a literal path in cd / git -C.`;
    const root = existsSync(dir) ? tryGit(dir, 'rev-parse', '--show-toplevel') : null;
    if (!root || isPluginRepo(root)) continue;
    const list = (files) => files.map((f) => `"${f}"`).join(' ');
    if (sub === 'push') {
      const bad = blockedFiles(root, pushedFiles(root, args));
      if (bad.length) return `Push blocked: unpushed commits contain AI or plan files: ${list(bad)}\nThey are in history, so deleting them in a new commit is not enough. Ask the user before rewriting history.\n${PLUGIN_NOTE}`;
      continue;
    }
    const staged = blockedFiles(root, stagedFiles(root));
    if (staged.length) {
      const undo = hasHead(root) ? 'restore --staged' : 'rm --cached';
      return `Commit blocked: AI or plan files are staged. Unstage them:\ngit -C "${root}" ${undo} -- ${list(staged)}\n${PLUGIN_NOTE}`;
    }
    const { all, paths } = commitForm(args);
    if (chained || all || paths) {
      const bad = blockedFiles(root, changed(root, { untracked: chained, ignored: force }));
      if (bad.length) return `Commit blocked: this command could stage AI or plan files (${list(bad)}).\nRun \`git add <paths>\` (without them) and \`git commit -m ...\` (no -a, no paths) as separate commands.\n${PLUGIN_NOTE}`;
    }
  }
  return null;
}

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
  let err = checkCommit(cmd) ?? checkFiles(cmd, cwd);
  if (!err) {
    const push = gitActions(cmd, cwd).find((a) => a.sub === 'push' && a.dir);
    if (push) err = checkPush(pushedSubjects(push.dir));
  }
  if (err) { console.error(err); process.exit(2); }
}

if (['pre', 'clean'].includes(process.argv[2])) {
  try { main(); } catch (e) { if (e?.code !== 'EPIPE') process.exit(0); } // never block on guard bugs
}
