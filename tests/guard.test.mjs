import assert from 'node:assert/strict';
import { checkCommit, checkPush } from '../hooks/guard.mjs';
const ok = (c) => assert.equal(checkCommit(c), null, c);
const bad = (c) => assert.ok(checkCommit(c), c);
ok('git commit -m ":sparkles: feat (AUTH): Add login"');
ok(`git commit -m ':rocket: ci (DEPLOY): Bump version to 1.2.3.0'`);
ok('git commit -m "✨ feat (API): Add x"');
ok('git commit --amend --no-edit');
ok("git commit -m \"$(cat <<'EOF'\n:bug: fix (DB): Fix join\nEOF\n)\"");
bad('git commit -m "add login"');
bad('cd x && git commit -m "add login"');
ok('node -e "git push and git log then a commit word"');
ok('echo "run git log, then bump commit"');
bad('git commit -m ":sparkles: feat (auth): lower scope"');
bad('git commit -m ":sparkles: feat (AUTH): x" -m "Co-Authored-By: Claude <noreply@anthropic.com>"');
bad('git commit -m ":rocket: ci (DEPLOY): Bump version to 1.2.3"');
const B = ':rocket: ci (DEPLOY): Bump version to 1.0.0.1';
assert.equal(checkPush([B, ':bug: fix (A): b']), null); // newest first: bump is HEAD
assert.ok(checkPush([':bug: fix (A): b', B]));
assert.equal(checkPush([':bug: fix (A): b']), null);
// PowerShell here-strings
ok("git add .; git commit -m @'\n:sparkles: feat (AUTH): Add login\n\nBody says \"git push\"\n'@");
ok('git commit -m @"\r\n:bug: fix (DB): Fix join\r\n"@');
ok("git add .; if ($?) { git commit -m ':bug: fix (A): b' }");
bad("git commit -m @'\nadd login\n'@");
bad('git commit -m @"\r\nadd login\r\n"@');
bad("git add .; if ($?) { git commit -m 'add login' }");
bad("git commit -m @'\n:bug: fix (A): b\n\nCo-Authored-By: Claude <noreply@anthropic.com>\n'@");
console.log('ok');
