import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Optional personal setup: a central graphify wrapper. Set GRAPHIFY_HOME to its folder; without the wrapper this hook only prints the advisor line.
const BIN = (process.env.GRAPHIFY_HOME || 'D:/git/projects/graphify') + '/bin/graphify';
const HAS_WRAPPER = existsSync(BIN + (process.platform === 'win32' ? '.cmd' : ''));
export const ADVISOR_LINE = 'For hard tasks (design choices, multi-file changes, repeated failures), invoke `psd-code:advisor` to plan before you start and to review before you finish (not in an Implementer or Runner session).';
const SEARCH =/^\s*(grep|egrep|fgrep|rg|ag|findstr|select-string)\b/i;

export function isSearch(tool, command = '') {
  return tool === 'Grep' || tool === 'Glob' || (tool === 'Bash' && SEARCH.test(command));
}

function graphDir(cwd) {
  try {
    const dir = execSync(`"${BIN}${process.platform === 'win32' ? '.cmd' : ''}" where`, { cwd, encoding: 'utf8', timeout: 10000, stdio: ['ignore', 'pipe', 'ignore'] }).trim().split('\n').pop();
    return { dir, has: existsSync(join(dir, 'graph.json')) };
  } catch { return null; }
}

function main() {
  const mode = process.argv[2];
  const inp = JSON.parse(readFileSync(0, 'utf8') || '{}');
  const cwd = inp.cwd || process.cwd();
  if (mode === 'start' && !HAS_WRAPPER) {
    console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: ADVISOR_LINE } }));
    return;
  }
  if (mode === 'start') {
    const g = graphDir(cwd);
    const msg = `graphify: use ${BIN} (never plain graphify). ` + (g ? (g.has ? `Graph for this project: ${g.dir}. Prefer 'graphify query/explain/path' over grep for structure; refresh with 'graphify update' after code edits.` : `No graph yet for this project (${g.dir}). Run 'graphify update' when you start work here.`) : 'Wrapper not runnable here.');
    console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: msg + ' ' + ADVISOR_LINE } }));
    return;
  }
  if (!HAS_WRAPPER || !isSearch(inp.tool_name, inp.tool_input?.command)) return;
  const mark = join(tmpdir(), 'psd-graphify-' + createHash('md5').update(`${inp.session_id}|${cwd}`).digest('hex'));
  if (existsSync(mark)) return; // nudge once per session+project, then allow
  const g = graphDir(cwd);
  if (!g?.has) return;
  writeFileSync(mark, '');
  console.error(`A graphify graph exists for this project (${g.dir}). Try first: ${BIN} query "<question>" (structure/relations). If you need an exact text match, repeat the same search and it will run.`);
  process.exit(2);
}

if (['start', 'pre'].includes(process.argv[2])) {
  try { main(); } catch (e) { if (e?.code !== 'EPIPE') process.exit(0); }
}
