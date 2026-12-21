import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { isSearch, ADVISOR_LINE } from '../hooks/graphify.mjs';
assert.ok(isSearch('Grep'));
assert.ok(isSearch('Glob'));
assert.ok(isSearch('Bash', 'grep -rn foo src'));
assert.ok(isSearch('Bash', '  rg foo'));
assert.ok(!isSearch('Bash', 'git grep x'));
assert.ok(!isSearch('Bash', 'ls'));
assert.ok(!isSearch('Read'));
// SessionStart output carries the advisor reminder (even when no graph exists)
const r = spawnSync('node', ['hooks/graphify.mjs', 'start'], { input: JSON.stringify({ cwd: process.cwd() }), encoding: 'utf8', cwd: new URL('..', import.meta.url) });
assert.ok(JSON.parse(r.stdout).hookSpecificOutput.additionalContext.endsWith(ADVISOR_LINE));
console.log('ok');
