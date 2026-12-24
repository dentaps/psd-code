// Small SEO crawler, Node only: node crawl.mjs <url> [--dir <folder>] [--max 500] [--out <folder>] [--render <n>] [--own-site] [--delay <ms>]
// Exit codes: 0 finished (even with issues), 1 bad input or start page unreachable, 2 partial.
// Known limits: the tokenizer is not a full HTML parser (only common named entities, no tag-nesting repair);
// charset comes from the response header only; gzipped sitemap files are not unpacked; words are counted
// per character for Chinese, Japanese and Thai.
// --render runs page scripts in a real browser: use it only on your own or trusted sites.
import { createServer } from 'node:http';
import { execFile, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const AGENT = 'psd-seo-checker';
const LIMIT = 5 * 1024 * 1024;
const PARALLEL = 4, HOPS = 10, QUERY_VARIANTS = 10, THIN_WORDS = 50, SAME = 0.9;
const SEVERITY = {
  high: ['unreachable', 'broken-link', 'redirect-loop', 'noindex', 'blocked-robots', 'canonical-broken', 'canonical-localhost', 'live-domain-link', 'js-only'],
  medium: ['soft-404', 'redirect-chain', 'canonical-other', 'sitemap-not-200', 'orphan', 'title-missing', 'title-duplicate', 'title-template', 'h1-missing', 'lang-conflict', 'hreflang-no-return', 'thin', 'near-duplicate'],
  low: ['deep', 'h1-multiple', 'description-duplicate', 'jsonld-broken', 'img-alt'],
};

// ---------- HTML ----------
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', copy: '©', reg: '®', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”' };
export const decode = (s) => s.replace(/&(#x?[0-9a-f]{1,8}|[a-z]{2,8});/gi, (all, e) => {
  if (e[0] !== '#') return NAMED[e.toLowerCase()] ?? all;
  const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1));
  return n <= 0x10ffff ? String.fromCodePoint(n) : all;
});
const clean = (s, max = 500) => decode(s).replace(/\s+/g, ' ').trim().slice(0, max);
export const words = (s) => s.toLowerCase().match(/[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Thai}]|[\p{L}\p{M}\p{N}]+/gu) ?? [];

export function parse(html) {
  const d = { title: '', description: '', h1: [], canonical: null, robots: '', lang: '', hreflang: [], links: [], noAlt: 0, jsonld: [], jsonldErrors: 0, base: null, words: [] };
  const attr = /[\s/]*([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/y;
  const text = [];
  let h1 = null, svg = 0, titled = false, i = 0;
  const addText = (t) => { if (svg) return; text.push(t); if (h1 !== null && h1.length < 2000) h1 += t; };
  const endH1 = () => { if (h1 !== null) d.h1.push(clean(h1, 300)); h1 = null; };
  while (i < html.length) {
    let lt = html.indexOf('<', i);
    if (lt < 0) lt = html.length;
    if (lt > i) addText(html.slice(i, lt));
    if (lt >= html.length) break;
    if (html.startsWith('<!--', lt)) { const e = html.indexOf('-->', lt + 4); i = e < 0 ? html.length : e + 3; continue; }
    const tag = /<(\/?)([a-z][^\s/>]*)|<[!?/]/iy;
    tag.lastIndex = lt;
    const m = tag.exec(html);
    if (!m) { addText('<'); i = lt + 1; continue; }
    if (!m[2]) { const e = html.indexOf('>', lt); i = e < 0 ? html.length : e + 1; continue; }
    const name = m[2].toLowerCase();
    const a = {};
    let at = tag.lastIndex;
    for (attr.lastIndex = at; ;) {
      const x = attr.exec(html);
      if (!x) break;
      at = attr.lastIndex;
      a[x[1].toLowerCase()] ??= decode(x[2] ?? x[3] ?? x[4] ?? '');
    }
    const gt = html.indexOf('>', at);
    i = gt < 0 ? html.length : gt + 1;
    addText(' ');
    if (m[1]) {
      if (name === 'svg' && svg) svg--;
      if (/^h[1-6]$/.test(name)) endH1();
      continue;
    }
    if (name === 'svg' && html[gt - 1] !== '/') svg++;
    if (/^(script|style|title|textarea|noscript|template)$/.test(name)) {
      const close = new RegExp(`</${name}[\\s/>]`, 'ig');
      close.lastIndex = i;
      const end = close.exec(html)?.index ?? html.length;
      const body = html.slice(i, end);
      if (name === 'title' && !svg && !titled) { d.title = clean(body); titled = true; }
      if (name === 'script' && /ld\+json/i.test(a.type ?? '')) {
        try {
          for (const node of [JSON.parse(body)].flat().flatMap((n) => n?.['@graph'] ?? n)) d.jsonld.push(...[node?.['@type'] ?? []].flat().map(String));
        } catch { d.jsonldErrors++; }
      }
      const after = html.indexOf('>', end);
      i = after < 0 ? html.length : after + 1;
      continue;
    }
    if (/^h[1-6]$/.test(name)) { endH1(); if (name === 'h1') h1 = ''; }
    else if (name === 'html') d.lang ||= (a.lang ?? '').trim();
    else if (name === 'base') d.base ??= a.href ?? null;
    else if ((name === 'a' || name === 'area') && a.href !== undefined) d.links.push(a.href);
    else if (name === 'img') { if (a.alt === undefined) d.noAlt++; else if (h1 !== null) h1 += ` ${a.alt} `; }
    else if (name === 'meta' && /^description$/i.test(a.name)) d.description ||= clean(a.content ?? '', 1000);
    else if (name === 'meta' && /^(robots|googlebot)$/i.test(a.name)) d.robots = [d.robots, a.content].filter(Boolean).join(', ').toLowerCase();
    else if (name === 'link' && a.href !== undefined) {
      const rel = (a.rel ?? '').toLowerCase().split(/\s+/);
      if (rel.includes('canonical')) d.canonical ??= a.href;
      if (rel.includes('alternate') && a.hreflang) d.hreflang.push([a.hreflang.toLowerCase(), a.href]);
    }
  }
  endH1();
  d.words = words(decode(text.join('')));
  return d;
}

// ---------- robots.txt ----------
export function robotsRules(text, agent) {
  const groups = [], sitemaps = [];
  let group = null, open = false;
  for (const line of text.split(/\r?\n|\r/)) {
    const m = /^\s*([a-z-]+)\s*:\s*([^#]*)/i.exec(line);
    if (!m) continue;
    const key = m[1].toLowerCase(), value = m[2].trim();
    if (key === 'sitemap') sitemaps.push(value);
    else if (key === 'user-agent') {
      if (!open) groups.push(group = { agents: [], rules: [] });
      group.agents.push(value.toLowerCase());
      open = true;
    } else if (key === 'allow' || key === 'disallow') {
      open = false;
      if (value && group) group.rules.push([key === 'allow', value.replace(/[^\x00-\x7f]+/g, encodeURIComponent)]);
    }
  }
  const named = groups.some((g) => g.agents.includes(agent));
  return { rules: groups.filter((g) => g.agents.includes(named ? agent : '*')).flatMap((g) => g.rules), sitemaps };
}
// Wildcards are matched by hand: a robots file must not be able to make a regex backtrack.
function matches(pattern, path) {
  const end = pattern.endsWith('$');
  const parts = (end ? pattern.slice(0, -1) : pattern).split('*');
  if (!path.startsWith(parts[0])) return false;
  let pos = parts[0].length;
  for (let i = 1; i < parts.length; i++) {
    if (end && i === parts.length - 1) return path.length - parts[i].length >= pos && path.endsWith(parts[i]);
    const at = path.indexOf(parts[i], pos);
    if (at < 0) return false;
    pos = at + parts[i].length;
  }
  return !end || pos === path.length;
}
export function disallowed(rules, url) {
  const u = new URL(url);
  let best = [true, ''];
  for (const [allow, pattern] of rules) {
    if ((pattern.length > best[1].length || (pattern.length === best[1].length && allow)) && matches(pattern, u.pathname + u.search)) best = [allow, pattern];
  }
  return !best[0];
}

// ---------- static folder ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.htm': 'text/html; charset=utf-8', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };
export async function serve(folder) {
  const root = realpathSync(folder);
  const isFile = (f) => existsSync(f) && statSync(f).isFile();
  const server = createServer((req, res) => {
    const send = (status, body = '', headers = {}) => { res.writeHead(status, headers); res.end(body); };
    try {
      const [raw, query] = req.url.split(/\?(.*)/s);
      const path = decodeURIComponent(raw);
      // no dot files or folders (.env, .git), which also rules out ".."
      if (path.includes('\0') || path.split(/[/\\]/).some((s) => s.startsWith('.') && s !== '.well-known')) return send(403);
      let file = join(root, path);
      if (existsSync(file) && statSync(file).isDirectory()) {
        if (!path.endsWith('/') && isFile(join(file, 'index.html'))) return send(301, '', { location: `${raw.replace(/^\/+/, '/')}/${query ? `?${query}` : ''}` });
        file = join(file, 'index.html');
      } else if (!isFile(file) && isFile(`${file}.html`)) file += '.html';
      if (!isFile(file)) return send(404);
      const inside = relative(root, realpathSync(file)); // after realpath, so links out of the folder are refused
      if (inside === '..' || inside.startsWith(`..${sep}`) || isAbsolute(inside)) return send(403);
      send(200, readFileSync(file), { 'content-type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream' });
    } catch { send(400); }
  });
  await new Promise((done, fail) => server.once('error', fail).listen(0, '127.0.0.1', done));
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => { server.closeAllConnections(); server.close(); } };
}

// ---------- browser ----------
export function findBrowser(platform = process.platform, env = process.env, exists = existsSync) {
  const paths = platform === 'win32'
    ? [env.ProgramFiles, env['ProgramFiles(x86)'], env.LOCALAPPDATA].filter(Boolean)
      .flatMap((r) => [join(r, 'Google/Chrome/Application/chrome.exe'), join(r, 'Microsoft/Edge/Application/msedge.exe')])
    : platform === 'darwin'
      ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge']
      : ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'].map((n) => `/usr/bin/${n}`).concat('/snap/bin/chromium');
  return paths.find((p) => exists(p)) ?? null;
}
async function dumpDom(browser, url, timeout) {
  const profile = mkdtempSync(join(tmpdir(), 'psd-seo-browser-'));
  try {
    return await new Promise((done) => {
      const child = spawn(browser, ['--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
        '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-extensions', `--user-data-dir=${profile}`,
        `--user-agent=${AGENT}`, '--virtual-time-budget=5000', '--dump-dom', url], { stdio: ['ignore', 'pipe', 'ignore'], detached: process.platform !== 'win32' });
      const chunks = [];
      let size = 0;
      const kill = () => {
        if (process.platform === 'win32') execFile('taskkill', ['/pid', String(child.pid), '/T', '/F'], () => {});
        else try { process.kill(-child.pid, 'SIGKILL'); } catch { /* already gone */ }
      };
      const timer = setTimeout(kill, timeout);
      const finish = (html) => { clearTimeout(timer); done(html); };
      child.stdout.on('data', (c) => { if ((size += c.length) > 2 * LIMIT) kill(); else chunks.push(c); });
      child.on('error', () => finish(''));
      child.on('close', (code) => finish(code === 0 ? Buffer.concat(chunks).toString() : ''));
    });
  } finally {
    try { await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { /* the OS clears its temp folder */ }
  }
}

// ---------- crawl ----------
class Stop extends Error {}
const isLocal = (host) => /^(localhost|.+\.localhost|127(\.\d+){3}|\[::1\])$/.test(host);
const toUrl = (href, base) => { try { const u = new URL(href, base); u.hash = ''; return /^https?:$/.test(u.protocol) && !u.username && !u.password && u.href.length <= 2000 ? u : null; } catch { return null; } };
const bare = (u) => `${u.hostname.replace(/^www\./, '')}:${u.port}`;
const upgrade = (from, to) => bare(from) === bare(to) && (from.protocol === to.protocol || to.protocol === 'https:');
const ACTION = 'log-?out|sign-?out|delete|remove|unsubscribe|add[-_]?to[-_]?cart';
const SEGMENT = new RegExp(`^(${ACTION})(\\.\\w+)?$`, 'i'), KEY = new RegExp(`^(${ACTION})([-_].*)?$`, 'i');
const isAction = (u) => u.pathname.split('/').some((s) => SEGMENT.test(s)) || [...u.searchParams].some(([k, v]) => KEY.test(k) || SEGMENT.test(v));

async function crawl(o) {
  const pages = new Map(), queue = [], variants = new Map(), aliases = new Set(), sitemap = new Set(), foreign = [], partial = new Set(), notes = [], robotsCache = new Map(), actions = new Set();
  let origin = o.start.origin, nextAt = 0, streak = 0, skipped = 0;
  const local = isLocal(o.start.hostname);
  const delay = o.delay ?? (local ? 0 : 100);
  const obey = !local && !o.ownSite;

  async function request(url) {
    const now = Date.now(), at = Math.max(now, nextAt); // one delay shared by all parallel requests
    nextAt = at + delay;
    if (at > now) await new Promise((done) => setTimeout(done, at - now));
    const t0 = performance.now();
    const ms = () => Math.round(performance.now() - t0);
    try {
      const res = await o.fetch(url, { redirect: 'manual', headers: { 'user-agent': AGENT }, signal: AbortSignal.timeout(o.timeout) });
      const type = (res.headers.get('content-type') ?? '').toLowerCase();
      const out = { status: res.status, type: type.split(';')[0], location: res.headers.get('location'), xRobots: (res.headers.get('x-robots-tag') ?? '').toLowerCase(), bytes: Number(res.headers.get('content-length')) || 0, body: '' };
      if ((res.status < 300 || res.status >= 400) && /html|xml|^text\/plain/.test(type) && res.body) {
        const chunks = [];
        let size = 0;
        for await (const chunk of res.body) {
          chunks.push(chunk);
          if ((size += chunk.length) > LIMIT) { out.cut = true; break; }
        }
        const buf = Buffer.concat(chunks).subarray(0, LIMIT);
        let decoder;
        try { decoder = new TextDecoder(/charset=["']?([\w-]+)/.exec(type)?.[1] ?? 'utf-8'); } catch { decoder = new TextDecoder(); }
        out.body = decoder.decode(buf);
        out.bytes = buf.length;
      } else await res.body?.cancel();
      out.ms = ms();
      return out;
    } catch (e) {
      return { error: e.name === 'TimeoutError' ? 'timeout' : String(e.cause?.code ?? e.cause?.message ?? e.message), ms: ms() };
    }
  }
  // Follows redirects for robots.txt, sitemaps and the probe; never leaves the origin it was given.
  async function follow(url, checkRobots = true) {
    for (let hop = 0; hop <= HOPS; hop++) {
      if (checkRobots && obey && disallowed((await robots(new URL(url).origin)).crawl, url)) return { blocked: true };
      const res = await request(url);
      const next = res.location && toUrl(res.location, url);
      if (!(res.status >= 300 && res.status < 400 && next && next.origin === new URL(url).origin)) return res;
      url = next.href;
    }
    return { error: 'redirect loop' };
  }
  async function robots(at) {
    if (!robotsCache.has(at)) {
      const res = await follow(`${at}/robots.txt`, false);
      // A server error on robots.txt means "do not crawl" to search engines, so we do not either.
      if (obey && (res.status >= 500 || res.status === 429)) throw new Stop(`robots.txt answers ${res.status}: not crawling. Use --own-site if this is your site.`);
      const text = res.status === 200 ? res.body : '';
      const ours = robotsRules(text, AGENT);
      robotsCache.set(at, { crawl: ours.rules, search: robotsRules(text, 'googlebot').rules, sitemaps: ours.sitemaps, found: res.status === 200 });
    }
    return robotsCache.get(at);
  }
  // Same site under another origin (old http, the live domain of a local build) counts as this origin.
  const map = (u) => (aliases.has(u.origin) ? new URL(origin + u.pathname + u.search) : u);
  function enqueue(u) {
    if (u.origin !== origin || pages.has(u.href)) return;
    if (isAction(u)) { actions.add(u.href); return; }
    if (u.search) {
      const n = variants.get(u.pathname) ?? 0;
      if (n >= QUERY_VARIANTS) { skipped++; return; }
      variants.set(u.pathname, n + 1);
    }
    pages.set(u.href, { url: u.href, links: [] });
    queue.push(u.href);
  }

  // start page: may move from http to https or to www, never to another site
  let url = o.start.href, first;
  const passed = [];
  for (let hop = 0; ; hop++) {
    const here = new URL(url);
    if (obey && disallowed((await robots(here.origin)).crawl, url)) throw new Stop('robots.txt blocks the start page. Use --own-site if this is your site.');
    first = await request(url);
    if (!(first.status >= 300 && first.status < 400)) break;
    const next = first.location && toUrl(first.location, url);
    if (!next || hop >= HOPS) throw new Stop('the start page redirects in a loop or to an unusable address.');
    if (!upgrade(here, next)) throw new Stop(`the start page redirects to another site (${next.origin}). Scan that address if it is yours.`);
    passed.push([here, next.href, first.status]);
    url = next.href;
  }
  if (first.error || first.status >= 400) throw new Stop(`start page unreachable (${first.error ?? `HTTP ${first.status}`}).`);
  origin = new URL(url).origin;
  for (const [from, to, status] of passed) {
    if (from.origin !== origin) aliases.add(from.origin);
    else pages.set(from.href, { url: from.href, links: [], status, redirect: to });
  }
  if (origin !== o.start.origin) notes.push(`start page redirects to ${origin}; scanned that origin`);
  const home = url;
  pages.set(home, { url: home, links: [] });
  queue.push(home);

  const rules = await robots(origin);
  // A local build usually names its future domain in the canonical or the sitemap.
  let live = null;
  const learnLive = (u) => {
    if (local && !live && u && u.origin !== origin && !isLocal(u.hostname)) { live = u.origin; aliases.add(live); }
  };
  learnLive(toUrl(parse(first.body).canonical || home, home));
  const maps = (rules.sitemaps.length ? rules.sitemaps : [`${origin}/sitemap.xml`]).map((m) => toUrl(m, home)).filter(Boolean);
  const locs = [];
  for (let i = 0; i < maps.length && i < 50; i++) {
    learnLive(maps[i]);
    const at = map(maps[i]);
    if (at.origin !== origin) continue;
    const res = await follow(at.href);
    if (res.status !== 200) continue;
    if (res.cut) notes.push('a sitemap is over 5 MB and only its start was read');
    const found = res.body.split(/<loc>/i).slice(1)
      .map((s) => toUrl(decode(s.slice(0, s.indexOf('</loc')).replace('<![CDATA[', '').replace(']]>', '').trim()) || 'x:', home)).filter(Boolean);
    if (/<sitemapindex/i.test(res.body)) maps.push(...found);
    else for (const loc of found) if (locs.length < 50_000) locs.push(loc);
  }
  for (const loc of locs) {
    learnLive(loc);
    const at = map(loc);
    if (at.origin === origin) sitemap.add(at.href); else foreign.push(at.href);
  }
  if (live) notes.push(`canonical and sitemap use ${live}; checked against the local copy, the live site was not requested`);

  async function visit(address) {
    const p = pages.get(address);
    if (obey && disallowed(rules.crawl, address)) { p.blocked = true; return; }
    const res = address === home ? first : await request(address);
    streak = res.status === 429 || res.status === 503 ? streak + 1 : 0;
    if (streak >= 3) partial.add('the server keeps answering 429 or 503');
    Object.assign(p, { status: res.status, error: res.error, type: res.type, xRobots: res.xRobots, bytes: res.bytes, ms: res.ms });
    if (res.cut) notes.push(`a page is over 5 MB and only its start was read: ${address}`);
    if (res.status >= 300 && res.status < 400) {
      const next = res.location && toUrl(res.location, address);
      if (!next) p.error = 'redirect without a usable Location';
      else { p.redirect = map(next).href; enqueue(map(next)); }
      return;
    }
    if (res.status !== 200 || !res.type.includes('html')) return;
    const d = parse(res.body);
    const base = toUrl(d.base ?? address, address) ?? new URL(address);
    const at = (href) => toUrl(href, base);
    for (const href of d.links) {
      const to = at(href);
      if (!to) continue;
      if (live && to.origin === live) p.liveLink ??= to.href;
      const here = map(to);
      if (here.origin === origin) { p.links.push(here.href); enqueue(here); }
    }
    if (d.canonical !== null) {
      const written = d.canonical.trim();
      const to = written ? at(written) : null;
      p.canonical = to ? map(to).href : written;
      p.canonicalBroken = !to;
      p.canonicalLocal = !!to && /^(https?:)?\/\//i.test(written) && isLocal(to.hostname) ? written : null;
      if (to) enqueue(map(to));
    }
    p.hreflang = d.hreflang.map(([lang, href]) => [lang, at(href)]).filter(([, to]) => to).map(([lang, to]) => [lang, map(to).href]);
    for (const [, to] of p.hreflang) enqueue(new URL(to));
    Object.assign(p, { html: true, title: d.title, description: d.description, h1: d.h1, robots: d.robots, lang: d.lang.toLowerCase(), words: d.words.length, set: new Set(d.words), noAlt: d.noAlt, jsonld: d.jsonld, jsonldErrors: d.jsonldErrors });
  }

  const active = new Set();
  let head = 0;
  let seeded = false;
  for (;;) {
    // links are followed first, so a big sitemap cannot use up --max before the important pages
    if (!seeded && !active.size && head === queue.length && !partial.size) {
      seeded = true;
      for (const address of sitemap) enqueue(new URL(address));
    }
    while (!partial.size && active.size < PARALLEL && head < queue.length && head < o.max) {
      const job = visit(queue[head++]).finally(() => active.delete(job));
      active.add(job);
    }
    if (!active.size) break;
    await Promise.race(active);
  }
  const throttled = partial.size > 0;
  const unseen = !seeded && [...sitemap].some((address) => !pages.has(address));
  if (!throttled && (head < queue.length || unseen)) partial.add(`stopped at --max ${o.max}`);
  for (const address of queue.slice(head)) pages.delete(address);
  if (actions.size) notes.push(`${actions.size} links that look like actions (logout, delete, add to cart) were not requested`);
  if (skipped) notes.push(`${skipped} links with extra query variants were not crawled`);

  let soft404 = false;
  if (!throttled) {
    soft404 = (await follow(`${origin}/psd-check-${Math.random().toString(36).slice(2, 12)}`)).status === 200;
    if (soft404) notes.push('missing pages answer 200, so broken links cannot all be detected');
  }
  return { pages, sitemap, foreign, home, origin, live, map, rules, soft404, partial: [...partial], notes };
}

// ---------- analysis ----------
const LANGS = new Set('ar bg ca cs da de el en es et fa fi fr he hi hr hu id it ja ko lt lv ms nl no pl pt ro ru sk sl sr sv th tl tr uk vi zh'.split(' '));
const COUNTRIES = new Set('ae at au br ch cn gb hk ie in jp kr mx my nz ph sg tw us za'.split(' '));
const PLACEHOLDER = /^(home|homepage|untitled( document| page)?|document|new page|page|index|title|vite( \+ .+)?|vite app|react app|create next app|my (site|website|app)|welcome to nginx!?|lorem ipsum.*)$|\{\{|\}\}|\bundefined\b|\[object /i;

// Whole directives only; "otherbot: noindex" speaks to someone else.
function noindex(value = '') {
  let agent = null;
  return value.split(',').some((part) => {
    const m = /^\s*(?!max-|unavailable_after)([\w-]+)\s*:(.*)$/.exec(part);
    if (m) agent = m[1];
    return (!agent || agent === 'googlebot') && /^(noindex|none)$/.test((m ? m[2] : part).trim());
  });
}

function langConflict(p) {
  if (!p.lang) return null;
  const [lang, region] = p.lang.split('-');
  const otherRegion = (code) => region?.length === 2 && code?.length === 2 && region !== code;
  const self = p.hreflang.filter(([code, to]) => to === p.url && code !== 'x-default').map(([code]) => code);
  if (self.length && !self.some((code) => code.split('-')[0] === lang && !otherRegion(code.split('-')[1]))) return `lang="${p.lang}" but hreflang says ${self.join(', ')}`;
  const m = /^\/(([a-z]{2})(?:-([a-z]{2}))?)\//.exec(`${new URL(p.url).pathname.toLowerCase()}/`);
  if (!m) return null;
  const [, segment, a, b] = m;
  const wrong = b ? LANGS.has(a) && (a !== lang || otherRegion(b)) : COUNTRIES.has(a) ? otherRegion(a) : LANGS.has(a) && a !== lang;
  return wrong ? `lang="${p.lang}" under /${segment}/` : null;
}

// URLs of one template share a pattern: ids and the pages of a crowded folder become "*".
export function patterns(urls) {
  const folders = new Map();
  const split = (url) => {
    const u = new URL(url);
    const parts = u.pathname.split('/');
    const last = parts.length - (parts.at(-1) ? 1 : 2);
    return { u, parts, last, folder: parts.slice(0, last).join('/') };
  };
  for (const url of urls) {
    const { parts, last, folder } = split(url);
    if (folder) folders.set(folder, (folders.get(folder) ?? new Set()).add(parts[last]));
  }
  return new Map(urls.map((url) => {
    const { u, parts, last, folder } = split(url);
    const path = parts.map((s, i) => ((i === last && folders.get(folder)?.size >= 3) || /^\d+$|\d{3,}|^[0-9a-f-]{16,}$/i.test(s) ? '*' : s)).join('/');
    const keys = [...new Set(u.searchParams.keys())].sort();
    return [url, path + (keys.length ? `?${keys.map((k) => `${k}=*`).join('&')}` : '')];
  }));
}

export function analyse(c) {
  const { pages, sitemap } = c;
  const found = [];
  const add = (id, url, evidence = '') => found.push({ id, url, evidence });
  const finalOf = (url) => {
    const seen = new Set([url]);
    for (let p = pages.get(url); p?.redirect; p = pages.get(url)) {
      url = p.redirect;
      if (seen.has(url)) return { url, hops: seen.size, loop: true };
      seen.add(url);
    }
    return { url, hops: seen.size - 1, loop: false };
  };

  // depth and incoming links come from the finished link graph, not from crawl order
  const linkers = new Map();
  for (const p of pages.values()) {
    for (const to of p.links) {
      const end = finalOf(to).url;
      if (end !== p.url) linkers.set(end, (linkers.get(end) ?? new Set()).add(p.url));
    }
  }
  const start = finalOf(c.home).url;
  const depth = new Map([[start, 0]]);
  for (const url of depth.keys()) {
    for (const to of pages.get(url)?.links ?? []) {
      const end = finalOf(to).url;
      if (!depth.has(end)) depth.set(end, depth.get(url) + 1);
    }
  }

  const redirectTargets = new Set([...pages.values()].map((p) => p.redirect));
  for (const p of pages.values()) {
    p.inlinks = linkers.get(p.url)?.size ?? 0;
    p.depth = depth.get(p.url);
    const from = linkers.get(p.url)?.values().next().value;
    const wanted = p.inlinks > 0 || sitemap.has(p.url) || p.url === start;
    if (wanted && disallowed(c.rules.search, p.url)) add('blocked-robots', p.url, 'disallowed in robots.txt');
    if (p.error || p.status >= 500 || p.status === 429) add('unreachable', p.url, p.error ?? `HTTP ${p.status}`);
    else if (p.status >= 400 && from) add('broken-link', p.url, `HTTP ${p.status}, linked from ${from}`);
    if (p.redirect) {
      const end = finalOf(p.url);
      if (end.loop || end.hops > HOPS) add('redirect-loop', p.url, 'never reaches a page');
      else if (end.hops > 1 && !redirectTargets.has(p.url)) add('redirect-chain', p.url, `${end.hops} hops to ${end.url}`);
    }
    if (sitemap.has(p.url) && !p.blocked && p.status !== 200) add('sitemap-not-200', p.url, p.error ?? `HTTP ${p.status}`);
    const header = noindex(p.xRobots);
    if (p.status === 200 && wanted && (header || noindex(p.robots))) add('noindex', p.url, header ? 'X-Robots-Tag' : 'robots meta');
  }
  for (const url of c.foreign) add('sitemap-not-200', url, 'the sitemap lists another origin');
  if (c.soft404) add('soft-404', `${c.origin}/`, 'a made-up address answers 200');

  const titles = new Map(), descriptions = new Map(), texts = new Map();
  const group = (into, key, url) => key && into.set(key, [...(into.get(key) ?? []), url]);
  for (const p of pages.values()) {
    if (!p.html) continue;
    const elsewhere = p.canonical !== undefined && !p.canonicalBroken && p.canonical !== p.url;
    if (p.canonicalBroken) add('canonical-broken', p.url, 'the canonical is empty or not a web address');
    if (p.canonicalLocal) add('canonical-localhost', p.url, p.canonicalLocal);
    if (elsewhere) {
      const to = pages.get(p.canonical);
      if (to && (to.error || to.status >= 400)) add('canonical-broken', p.url, `${p.canonical} answers ${to.error ?? to.status}`);
      else add('canonical-other', p.url, p.canonical);
    }
    if (p.liveLink) add('live-domain-link', p.url, p.liveLink);
    if (sitemap.has(p.url) && !p.inlinks && p.url !== start && !c.partial.length) add('orphan', p.url, 'in the sitemap, no internal link');
    if (p.depth > 3) add('deep', p.url, `${p.depth} clicks from home`);
    if (!p.title) add('title-missing', p.url);
    else if (PLACEHOLDER.test(p.title)) add('title-template', p.url, p.title);
    if (!p.h1.some(Boolean)) add('h1-missing', p.url);
    if (p.h1.length > 1) add('h1-multiple', p.url, p.h1.join(' | '));
    if (p.jsonldErrors) add('jsonld-broken', p.url, `${p.jsonldErrors} block(s) do not parse`);
    if (p.noAlt) add('img-alt', p.url, `${p.noAlt} image(s) without alt`);
    const conflict = langConflict(p);
    if (conflict) add('lang-conflict', p.url, conflict);
    for (const [code, to] of p.hreflang) {
      const other = pages.get(finalOf(to).url);
      if (to !== p.url && other?.html && !other.hreflang.some(([, back]) => back === p.url)) add('hreflang-no-return', p.url, `${code} ${to} does not link back`);
    }
    if (p.words < THIN_WORDS) add('thin', p.url, `${p.words} words`);
    if (elsewhere) continue; // a declared copy is not a duplicate problem
    group(titles, p.title, p.url);
    group(descriptions, p.description, p.url);
    if (p.words >= THIN_WORDS) group(texts, [...p.set].sort().join(' '), p.url);
  }
  for (const [id, map] of [['title-duplicate', titles], ['description-duplicate', descriptions]]) {
    for (const [value, urls] of map) if (urls.length > 1) for (const url of urls) add(id, url, value);
  }
  // identical word sets are grouped above; beyond that only sets of similar size are compared
  const sets = [...texts.values()].map((urls) => ({ urls, set: pages.get(urls[0]).set })).sort((a, b) => a.set.size - b.set.size);
  const near = new Map();
  for (let i = 0; i < sets.length; i++) {
    const { urls, set } = sets[i];
    if (urls.length > 1) for (const url of urls) near.set(url, urls.find((u) => u !== url));
    for (let j = i + 1; j < sets.length && sets[j].set.size * SAME <= set.size; j++) {
      let both = 0;
      for (const w of set) if (sets[j].set.has(w)) both++;
      if (both / (set.size + sets[j].set.size - both) < SAME) continue;
      for (const url of urls) near.set(url, sets[j].urls[0]);
      for (const url of sets[j].urls) near.set(url, urls[0]);
    }
  }
  for (const [url, other] of near) add('near-duplicate', url, `almost the same words as ${other}`);
  return found;
}

async function render(c, o, browser) {
  const found = [];
  const html = [...c.pages.values()].filter((p) => p.html).sort((a, b) => (a.depth ?? 99) - (b.depth ?? 99));
  const pattern = patterns(html.map((p) => p.url));
  const sample = new Map();
  for (const p of html) if (!sample.has(pattern.get(p.url))) sample.set(pattern.get(p.url), p);
  const chosen = [...sample.values()].slice(0, o.render), doms = [];
  for (let i = 0; i < chosen.length; i += PARALLEL) doms.push(...await Promise.all(chosen.slice(i, i + PARALLEL).map((p) => dumpDom(browser, p.url, 2 * o.timeout))));
  for (const [i, p] of chosen.entries()) {
    const dom = doms[i];
    if (!dom) { c.notes.push(`the browser could not render a page: ${p.url}`); continue; }
    const d = parse(dom);
    const raw = new Set(p.links);
    const base = toUrl(d.base ?? p.url, p.url) ?? p.url;
    const links = new Set(d.links.map((h) => toUrl(h, base)).filter(Boolean).map(c.map).filter((u) => u.origin === c.origin && u.href !== p.url && !raw.has(u.href)).map((u) => u.href)).size;
    const diff = [
      d.title !== p.title && 'title',
      d.h1.join('|') !== p.h1.join('|') && 'H1',
      links && `${links} link(s)`,
      d.words.length > p.words * 1.5 && d.words.length - p.words > 30 && `text (${p.words} words raw, ${d.words.length} rendered)`,
    ].filter(Boolean);
    if (diff.length) found.push({ id: 'js-only', url: p.url, evidence: `only after JavaScript: ${diff.join(', ')}` });
  }
  return found;
}

// ---------- export ----------
// Page text is untrusted: a cell that a spreadsheet would run as a formula gets a leading apostrophe.
export function cell(value) {
  let s = String(value ?? '');
  if (/^[\t\r]|^\s*[=+\-@]/.test(s)) s = `'${s}`;
  return `"${s.replaceAll('"', '""')}"`;
}
const csv = (head, rows) => `${[head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`;

function report(c, found, out) {
  const severity = new Map(Object.entries(SEVERITY).flatMap(([level, ids]) => ids.map((id) => [id, level])));
  const rank = [...severity.keys()];
  const pattern = patterns([...new Set(found.map((f) => f.url))]);
  const groups = new Map();
  for (const f of found) {
    const key = `${f.id} ${pattern.get(f.url)}`;
    if (!groups.has(key)) groups.set(key, { id: f.id, pattern: pattern.get(f.url), urls: new Set(), evidence: new Set() });
    const group = groups.get(key);
    group.urls.add(f.url);
    if (group.evidence.size < 5) group.evidence.add(f.evidence ? `${f.url}: ${f.evidence}` : f.url);
  }
  const issues = [...groups.values()].sort((a, b) => rank.indexOf(a.id) - rank.indexOf(b.id) || b.urls.size - a.urls.size);
  const counts = {};
  for (const i of issues) counts[i.id] = (counts[i.id] ?? 0) + i.urls.size;
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'issues.csv'), csv(['id', 'severity', 'pattern', 'count', 'urls', 'evidence'],
    issues.map((i) => [i.id, severity.get(i.id), i.pattern, i.urls.size, [...i.urls].slice(0, 20).join(' '), [...i.evidence].join(' | ')])));
  writeFileSync(join(out, 'pages.csv'), csv(
    ['url', 'status', 'redirect', 'type', 'depth', 'inlinks', 'title', 'description', 'h1', 'canonical', 'robots', 'x_robots', 'lang', 'hreflang', 'words', 'img_no_alt', 'jsonld', 'jsonld_errors', 'bytes', 'ms'],
    [...c.pages.values()].map((p) => [p.url, p.status, p.redirect, p.type, p.depth, p.inlinks, p.title, p.description, p.h1?.join(' | '), p.canonical, p.robots, p.xRobots, p.lang,
      p.hreflang?.map((h) => h.join(' ')).join(' | '), p.words, p.noAlt, p.jsonld?.join(' '), p.jsonldErrors, p.bytes, p.ms])));
  const summary = { start: c.home, origin: c.origin, liveOrigin: c.live, pages: c.pages.size, partial: c.partial, robotsTxt: c.rules.found, issues: counts, notes: c.notes };
  writeFileSync(join(out, 'summary.json'), JSON.stringify(summary, null, 2));
  return summary;
}

export async function main(argv, deps = {}) {
  const log = deps.log ?? console.log;
  let server;
  try {
    const { values: v, positionals } = parseArgs({ args: argv, allowPositionals: true, options: {
      dir: { type: 'string' }, max: { type: 'string', default: '500' }, out: { type: 'string' }, render: { type: 'string', default: '0' }, 'own-site': { type: 'boolean' }, delay: { type: 'string' },
    } });
    const number = (name, min) => { const n = Number(v[name]); if (!Number.isInteger(n) || n < min) throw new Stop(`--${name} needs a whole number from ${min}.`); return n; };
    const o = { max: number('max', 1), render: number('render', 0), delay: v.delay === undefined ? undefined : number('delay', 0), ownSite: v['own-site'], timeout: deps.timeout ?? 15_000, fetch: deps.fetch ?? fetch };
    if (positionals.length !== (v.dir === undefined ? 1 : 0)) throw new Stop('give one URL, or --dir <folder>.');
    if (v.dir !== undefined) {
      if (!existsSync(v.dir) || !statSync(v.dir).isDirectory()) throw new Stop('--dir is not a folder.');
      server = await serve(v.dir);
    }
    o.start = toUrl(server ? `${server.origin}/` : positionals[0]);
    if (!o.start) throw new Stop('the URL must start with http:// or https:// and hold no password.');

    const c = await crawl(o);
    const found = analyse(c);
    if (o.render) {
      const browser = deps.browser === undefined ? findBrowser() : deps.browser;
      if (browser) found.push(...await render(c, o, browser));
      else c.notes.push('no Chrome or Edge found, --render skipped');
    }
    const name = (server ? basename(resolve(v.dir)) : o.start.host).replace(/[^\w.-]+/g, '_');
    const out = v.out ?? join('.claude', 'seo', `${name}-${new Date().toISOString().replace(/\..*/, '').replace(/:/g, '')}`);
    const summary = report(c, found, out);
    log(`Scanned ${summary.pages} URLs on ${c.origin}${c.partial.length ? ` (PARTIAL: ${c.partial.join('; ')})` : ''}`);
    log(Object.entries(summary.issues).map(([id, n]) => `${id} ${n}`).join(', ') || 'no issues found');
    for (const note of summary.notes) log(`note: ${note.replace(/: https?:.*$/, '')}`); // page addresses stay in the files
    log(`Results: ${resolve(out)}`);
    return c.partial.length ? 2 : 0;
  } catch (e) {
    log(`Error: ${e.message}`);
    return 1;
  } finally {
    server?.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) process.exitCode = await main(process.argv.slice(2));
