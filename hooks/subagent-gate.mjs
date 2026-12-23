import { readFileSync, writeFileSync, mkdirSync, rmdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = Number(process.env.PSD_SUBAGENT_LIMIT) || 5;
// shortcut: turns that start without a user prompt (side-session wakes) never reset the count, so reset after 10 min idle.
const STALE_MS = 10 * 60 * 1000;

// Text that other sessions or the app can put into a prompt. Greedy, so a fake closing tag inside a block cannot escape it.
const INJECTED = /<(cross-session-message|system-reminder|side-sessions-event|task-notification|ci-monitor-event)\b[\s\S]*<\/\1>/gi;

// "+3 subagents" or "subagents +3" typed by the USER raises this turn's cap.
export function grant(text = '') {
  const prompt = text.replace(INJECTED, '');
  const m = /\+\s*(\d{1,2})\s+subagents?|subagents?\s*\+\s*(\d{1,2})/i.exec(prompt);
  return m ? Number(m[1] ?? m[2]) : 0;
}

export function decide(state, toolInput = {}, env = process.env) {
  const cap = BASE + state.extra;
  if (state.n >= cap)
    return `Subagent limit reached: ${state.n} of ${cap} this turn (nested subagents count too). Do NOT spawn more. Ask the user whether to allow X more subagents and give the reason; the user raises the cap by typing "+X subagents" in chat. Never change the limit yourself.`;
  if (!env.CLAUDE_CODE_SUBAGENT_MODEL && !/haiku/i.test(toolInput.model ?? ''))
    return 'Subagents must use Haiku (or the model set in CLAUDE_CODE_SUBAGENT_MODEL). Retry with model: "haiku".';
  return null;
}

const file = (inp) => join(tmpdir(), 'psd-subagents-' + createHash('md5').update(inp.session_id || inp.cwd || 'x').digest('hex') + '.json');
const load = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return { n: 0, t: 0, extra: 0 }; } };

function locked(f, fn) { // parallel spawns run their hooks concurrently: serialize the read-modify-write
  const lock = f + '.lock';
  for (let i = 0; i < 100; i++) {
    try { mkdirSync(lock); break; } catch { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20); }
  }
  try { return fn(); } finally { try { rmdirSync(lock); } catch { /* lock already gone */ } }
}

function main() {
  const mode = process.argv[2];
  const inp = JSON.parse(readFileSync(0, 'utf8') || '{}');
  const f = file(inp);
  if (mode === 'prompt') { writeFileSync(f, JSON.stringify({ n: 0, t: Date.now(), extra: grant(inp.prompt) })); return; }
  const reason = locked(f, () => {
    let s = load(f);
    if (Date.now() - s.t > STALE_MS) s = { n: 0, t: 0, extra: 0 };
    const r = decide(s, inp.tool_input);
    if (!r) writeFileSync(f, JSON.stringify({ ...s, n: s.n + 1, t: Date.now() }));
    return r;
  });
  if (reason) { console.error(reason); process.exit(2); }
}

if (['pre', 'prompt'].includes(process.argv[2])) {
  try { main(); } catch (e) { if (e?.code !== 'EPIPE') process.exit(0); } // never block on gate bugs
}
