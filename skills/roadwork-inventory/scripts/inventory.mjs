#!/usr/bin/env node
// roadwork-inventory — prints the inventory page (the skill's §4 form) from the register's files.
// Usage: node inventory.mjs [--root <register>] [--date <YYYY-MM-DD>] [--filtered-by "<words>" --kept "<reading>" --removed "<reading>" --only <token> [<token> …]]
//        node inventory.mjs --selftest
// Reads the register only; writes nothing; fetches nothing; never opens config.json (the config skill's externality.mjs
// reads `status-url` for each item whose `external` is set, the page's one network call; its config.mjs reads `task-ratings`
// once per page, for the judgement levels).
// Every box carries its judgement level: a work item's on the line `  next step: <level> judgement` above its box, a
// destination's offer in its sentence, `**O<k>** · <level> judgement — Typing this …`. The levels are the rule's ratings
// table, in the rule's file three folders above this script, with the setting's re-ratings applied. Under the counts line,
// one line counts the boxes by level, a filtered page's as the bare page's; where either reading fails, no level is
// printed and that line says which: `judgement levels unreadable: <what>`.
// A line in process at a gate the Operator approves (its GATES.md block's APPROVER: line naming the Operator, no CHECK: line)
// carries `G<n> accepted and <next step>`: from a ledger only gate ids and titles are printed.
// An intent or a spec is accepted in either of two forms: the line `Status: accepted` anywhere in the file, or the key
// `status` with the value `accepted` in the header, the block between the two `---` lines that opens the file.
// Under a done destination's state line it prints the telling, and under one not yet navigated its navigation offer, each
// box under the next id of the page's one sequence; it runs no offer. A destination whose sanity todo carries the Waypoints part, a route, ends its line with
// ` · <r> of <m> waypoints reached`; any other prints its line as before.
// --selftest builds a made-up register under the system's temporary folder, prints its page with this same script and
// checks it; it prints "OK selftest" and exits 0, or one "FAIL selftest: <what>" line per failure and exits 1.
// Exit 0 with the page on stdout; exit 1 with the first fault on stderr.
import { existsSync, readFileSync, readdirSync, statSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const fail = (m) => { process.stderr.write(`inventory: ${m}\n`); process.exit(1); };

// --- options ---------------------------------------------------------------
const argv = process.argv.slice(2);
if (argv.length === 1 && argv[0] === '--selftest') selftest();
const opt = { only: null };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--root' || a === '--filtered-by' || a === '--kept' || a === '--removed' || a === '--date') {
    if (i + 1 >= argv.length) fail(`${a} needs a value`);
    opt[a.slice(2)] = argv[++i];
  } else if (a === '--only') {
    opt.only = [];
    while (i + 1 < argv.length && !argv[i + 1].startsWith('--')) opt.only.push(argv[++i]);
  } else fail(`unknown option ${a}`);
}

// --- the register ------------------------------------------------------------
function findRoot() {
  if (opt.root) {
    const r = resolve(opt.root);
    if (!existsSync(join(r, 'ordering.md'))) fail(`no register at ${r} (no ordering.md)`);
    return r;
  }
  for (let d = process.cwd(); ; d = dirname(d)) {
    if (existsSync(join(d, 'ordering.md'))) return d;
    if (dirname(d) === d) fail('no register found above the working directory (no ordering.md)');
  }
}
const root = findRoot();
const read = (p) => { try { return readFileSync(p, 'utf8'); } catch (e) { fail(`cannot read ${p}: ${e.message}`); } };
const isDir = (p) => { try { return statSync(p).isDirectory(); } catch { return false; } };
const dirs = (p) => (isDir(p) ? readdirSync(p).filter((n) => n !== 'archive' && !n.startsWith('.') && isDir(join(p, n))).sort() : []);

function frontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---/);
  const fm = {};
  if (!m) return fm;
  for (const line of m[1].split('\n')) {
    const k = line.match(/^([a-z-]+):\s*(.*)$/);
    if (!k) continue;
    let v = k[2].trim();
    if (v.startsWith('[')) fm[k[1]] = v.slice(1, v.lastIndexOf(']')).split(',').map((s) => s.trim()).filter(Boolean);
    else fm[k[1]] = v.replace(/^"(.*)"$/, '$1');
  }
  return fm;
}
const heading = (text) => { const m = text.match(/^# (.*)$/m); return m ? m[1].trim() : ''; };
const firstLine = (text) => (text.split('\n').find((l) => l.trim() !== '') || '').trim();
// The header's value is taken with one pair of quotes, double or single, or with none; anything after it is not accepted.
const headerAccepted = (text) => String(frontmatter(text).status ?? '').replace(/^'(.*)'$/, '$1') === 'accepted';
const isAccepted = (text) => /Status:\s*accepted/.test(text) || headerAccepted(text);
const intentPlaceholder = (text) => firstLine(text).startsWith('_Not yet interviewed');
const specPlaceholder = (text) => /^_Not yet specified/m.test(text);

// --- atlases -----------------------------------------------------------------
function firstSentence(text) {
  const lines = text.split('\n');
  let i = lines.findIndex((l) => l.startsWith('_Description derived'));
  let para = '';
  if (i >= 0) {
    i++;
    while (i < lines.length && lines[i].trim() === '') i++;
    while (i < lines.length && lines[i].trim() !== '') para += (para ? ' ' : '') + lines[i].trim(), i++;
  } else {
    const paras = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    para = paras.find((p) => !p.startsWith('#') && !p.startsWith('_') && !p.startsWith('**')) || '';
    para = para.replace(/\s*\n\s*/g, ' ');
  }
  const m = para.match(/^(.*?\.)(?:\s|$)/);
  return m ? m[1] : para;
}
// The kind: the record's line opening `**Kind:** `, the text up to its last ` (the Operator,`; empty where no such line.
// A hand-edited line without that tail is read whole.
function kindOf(text) {
  const line = text.split('\n').find((l) => l.startsWith('**Kind:** '));
  if (!line) return '';
  const rest = line.slice('**Kind:** '.length);
  const i = rest.lastIndexOf(' (the Operator,');
  return (i >= 0 ? rest.slice(0, i) : rest).trim();
}
// The status: the record's first line opening `**Status:** `, the text up to its first ` (`, trimmed, the whole rest where
// no ` (` stands; `active`, `pending` or `suspended` in lower case only. No such line (an earlier atlas) reads active; any
// other value reads pending, printed with the tail ` (status line unreadable)`.
function statusOf(text) {
  const line = text.split('\n').find((l) => l.startsWith('**Status:** '));
  if (!line) return 'active';
  const rest = line.slice('**Status:** '.length);
  const i = rest.indexOf(' (');
  const v = (i >= 0 ? rest.slice(0, i) : rest).trim();
  return ['active', 'pending', 'suspended'].includes(v) ? v : 'pending (status line unreadable)';
}
const atlases = dirs(join(root, 'atlases')).filter((s) => existsSync(join(root, 'atlases', s, 'atlas.md'))).map((slug) => { const t = read(join(root, 'atlases', slug, 'atlas.md')); return { slug, description: firstSentence(t), kind: kindOf(t), status: statusOf(t) }; });
const atlasSlugs = new Set(atlases.map((a) => a.slug));

// --- ordering.md ---------------------------------------------------------------
const blocks = []; // { name, slug, struck, date, items: [ref], pos }
const topItems = []; // unnavigated positions: refs in order
{
  const lines = read(join(root, 'ordering.md')).split('\n');
  let cur = null;
  for (const line of lines) {
    if (/^- /.test(line)) {
      cur = null;
      const struck = /^- ~~/.test(line);
      const dm = line.match(/destination: ([a-z0-9-]+)/);
      if (dm) {
        const name = line.replace(/^- /, '').replace(/~~/g, '').split(' — ')[0].trim();
        const date = (name.match(/(\d{4}-\d{2}-\d{2})$/) || [])[1] || '';
        cur = { name, slug: dm[1], struck, date, items: [], pos: blocks.length };
        blocks.push(cur);
      } else if (!struck) {
        const rm = line.match(/^- ((?:todo|feature)\/[a-z0-9-]+)/);
        if (rm) topItems.push(rm[1]);
      }
    } else if (cur && /^\s+- /.test(line)) {
      if (/^\s+- ~~/.test(line)) continue;
      const rm = line.match(/^\s+- ((?:todo|feature)\/[a-z0-9-]+)/);
      if (rm) cur.items.push(rm[1]);
    }
  }
}

// --- destinations -------------------------------------------------------------
// A pre-mapped destination: its requirements file's header carries `pre-mapped-state`. Its line, in place of the
// navigation state and with no item counts: `pre-mapped · <state>[, version <n>]`, the version where `pre-mapped-current`
// holds one; a state none of the three reads as not approved, said by the tail ` (state unreadable)`.
const PM_STATES = ['not approved', 'approved', 'withdrawn'];
function premappedLine(fm) {
  if (!('pre-mapped-state' in fm)) return null;
  const s = String(fm['pre-mapped-state']);
  const version = fm['pre-mapped-current'] ? `, version ${fm['pre-mapped-current']}` : '';
  return PM_STATES.includes(s) ? `pre-mapped · ${s}${version}` : `pre-mapped · not approved${version} (state unreadable)`;
}
// A job: its requirements file's header carries both `job-of` and `job-of-version`. Its line adds
// ` · job of <pre-mapped-slug>, version <n>` after its navigation state; one key without the other reads as ordinary.
// Each value is taken with one pair of single quotes stripped, as the header's status is.
const jobSuffix = (fm) => {
  const of = String(fm['job-of'] ?? '').replace(/^'(.*)'$/, '$1');
  const version = String(fm['job-of-version'] ?? '').replace(/^'(.*)'$/, '$1');
  return of && version ? ` · job of ${of}, version ${version}` : '';
};
// The state (the rule's Destinations bullet), read from the work items under the destination alone: the folders directly
// under todo/<slug>/ and feature/<slug>/ and under each one's archive/, a work item read as the items below are; open:
// outside archive/, its disposition empty. The date: the earliest among the groups named <slug>-<YYYY-MM-DD> on its work
// items, open and archived. The order file decides no state.
function navOf(slug) {
  let any = false, open = false;
  const dates = [];
  for (const kind of ['todo', 'feature']) {
    for (const sub of ['', 'archive']) {
      const base = join(root, kind, slug, sub);
      for (const name of dirs(base)) {
        const file = join(base, name, `${kind}.md`);
        if (!existsSync(file)) continue;
        const fm = frontmatter(read(file));
        any = true;
        if (!sub && !fm.disposition) open = true;
        for (const g of [].concat(fm.group || [])) {
          const rest = String(g).startsWith(`${slug}-`) ? String(g).slice(slug.length + 1) : '';
          if (/^\d{4}-\d{2}-\d{2}$/.test(rest)) dates.push(rest);
        }
      }
    }
  }
  return open ? (dates.length ? `navigated ${dates.sort()[0]}` : 'navigated') : any ? 'built, every item archived' : 'not yet navigated';
}
const destinations = [];
if (isDir(join(root, 'destinations'))) {
  for (const f of readdirSync(join(root, 'destinations')).filter((n) => n.endsWith('.prd.md')).sort()) {
    const text = read(join(root, 'destinations', f));
    const fm = frontmatter(text);
    const slug = f.slice(0, -'.prd.md'.length);
    const pr = fm['bucket-list-priority'];
    const priority = pr !== undefined && pr !== '' && !Number.isNaN(Number(pr)) ? Number(pr) : null;
    const atlas = fm.atlas && atlasSlugs.has(fm.atlas) ? fm.atlas : '';
    const title = heading(text).replace(/^(Goal|Destination): /, '');
    const unstruck = blocks.filter((b) => b.slug === slug && !b.struck);
    const struck = blocks.filter((b) => b.slug === slug && b.struck);
    const nav = navOf(slug);
    const pos = (unstruck[0] || struck[0] || { pos: Infinity }).pos + (unstruck.length ? 0 : 0.5);
    destinations.push({ slug, priority, atlas, title, nav, block: unstruck[0] || null, pos, premapped: premappedLine(fm), job: jobSuffix(fm) });
  }
}
function destOrder(a, b) {
  if (a.priority !== b.priority) {
    if (a.priority === null) return 1;
    if (b.priority === null) return -1;
    return b.priority - a.priority;
  }
  if (a.priority === null) return a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0;
  if (a.pos !== b.pos) return a.pos - b.pos;
  return a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0;
}
destinations.sort(destOrder);

// --- items --------------------------------------------------------------------
const items = []; // { ref, kind, name, folder, dir, fm, title, level }
const byName = { todo: new Map(), feature: new Map() };
for (const kind of ['todo', 'feature']) {
  for (const folder of dirs(join(root, kind))) {
    for (const name of dirs(join(root, kind, folder))) {
      const dir = join(root, kind, folder, name);
      const file = join(dir, `${kind}.md`);
      if (!existsSync(file)) continue;
      const text = read(file);
      const fm = frontmatter(text);
      if (fm.disposition) continue;
      const it = { ref: `${kind}/${name}`, kind, name, folder, dir, fm, title: heading(text), level: fm['road-level'] || '' };
      items.push(it);
      byName[kind].set(name, it);
    }
  }
}

const unlazy = join(dirname(here), '..', 'unlazy', 'scripts', 'gate-check.mjs');
function ledger(it) {
  const g = join(it.dir, 'GATES.md');
  if (!existsSync(g)) return null;
  const r = spawnSync(process.execPath, [unlazy, '--status', g], { encoding: 'utf8' });
  const out = (r.stdout || '') + (r.stdout && r.stderr ? '\n' : '') + (r.stderr || '');
  if (/^ALL MET/m.test(out)) return { met: true };
  const m = out.match(/UNMET GATES:G(\d+) \([^)]*\): (.*)/);
  if (m) {
    let title = m[2].split(':')[0].replace(/^[A-Z]+ \([^)]*\) — /, '').trim();
    // Every unmet id, in the status output's order; each gate block's APPROVER: and CHECK: lines, read from the file (the
    // status output prints neither): a block runs from its `- [ ] G<n>:` or `- [x] G<n>:` line to the next such line, the
    // next `## ` heading or the end; a key counts at the start of a line after any indentation.
    const unmet = [...out.matchAll(/UNMET GATES:G(\d+) \(/g)].map((x) => x[1]);
    const gates = [];
    let cur = null;
    for (const line of read(g).split('\n')) {
      const h = line.match(/^- \[[ xX]\] G(\d+):/);
      if (h) { cur = { id: h[1], operator: false, check: false }; gates.push(cur); }
      else if (line.startsWith('## ')) cur = null;
      else if (cur) {
        const k = line.match(/^\s*(APPROVER|CHECK):(.*)$/);
        if (k && k[1] === 'CHECK') cur.check = true;
        else if (k && /operator/i.test(k[2])) cur.operator = true;
      }
    }
    return { met: false, gate: m[1], title, unmet, gates };
  }
  fail(`gate-check failed on ${g}${r.status ? ` (exit ${r.status})` : ''}`);
}
const ledgers = new Map();
const ledgerOf = (it) => { if (!ledgers.has(it.ref)) ledgers.set(it.ref, ledger(it)); return ledgers.get(it.ref); };

// The Operator's word at an unmet gate, the make hand-back's reading reused. The run: the first unmet gate and the gates
// directly after it in ledger order, while each is unmet and the Operator's (an APPROVER: line naming the Operator, no
// CHECK: line). The next step: `/roadwork-verify-and-archive <ref>` where no unmet gate follows the run; else none, and
// the line carries no block.
function acceptance(it) {
  if (!it.state.startsWith('in process at G') || it.state.includes(', gated since')) return null;
  const l = ledgerOf(it);
  const run = [];
  for (let k = l.gates.findIndex((x) => x.id === l.gate); k >= 0 && k < l.gates.length; k++) {
    const x = l.gates[k];
    if (!l.unmet.includes(x.id) || !x.operator || x.check) break;
    run.push(x.id);
  }
  if (!run.length) return null;
  const rest = l.unmet.filter((x) => !run.includes(x));
  const next = !rest.length ? `/roadwork-verify-and-archive ${it.ref}` : null;
  return { run, next };
}

// A reference with any prefix: everything before the last `todo/` or `feature/` segment is the prefix, whatever its
// characters or depth, or absent; the item is the register's of that kind and name.
const PARTY = /^`?(?:\S*\/)?(?:todo|feature)\//;
function resolveRef(ref) {
  const m = ref.match(/^(?:.*\/)?(todo|feature)\/([a-z0-9-]+)$/);
  if (!m) return null;
  return byName[m[1]].get(m[2]) || null;
}
function blocksUs(entry) {
  const it = resolveRef(entry);
  if (!it) return null; // archived or absent: past
  const l = ledgerOf(it);
  if (l && l.met) return null; // built: cleared
  return it;
}
// The status read (the rule's externality standard), once per item whose `external` is set, through the config skill's
// calling script, which alone reads `status-url`. The answer is matched to the spec's Dependencies entries another party
// acts on by `what`, exact after trimming; an entry no element matches is open, an element no entry matches ignored.
// The answer is newest first and may carry several elements for one `what`: the first line seen for a `what` decides,
// whatever its kind; an `unmatched` first line is not cleared.
// The item's state is the worst of its entries: unknown over all, then open, cleared only when every entry is.
const externality = join(here, '..', '..', 'roadwork-config', 'scripts', 'externality.mjs');
const externalStates = new Map();
function dependencyWhats(it) {
  const p = join(it.dir, 'spec.md');
  const lines = existsSync(p) ? read(p).split('\n') : [];
  const start = lines.findIndex((l) => l.trim() === '## Dependencies');
  if (start < 0) return [];
  const whats = [];
  for (const l of lines.slice(start + 1)) {
    if (l.startsWith('## ')) break;
    const m = l.match(/^D\d+\. (.*?) — who acts: (.*?) — observed by:/);
    if (m && !PARTY.test(m[2].trim())) whats.push(m[1].trim());
  }
  return whats;
}
function externalState(it) {
  if (externalStates.has(it.ref)) return externalStates.get(it.ref);
  const r = spawnSync(process.execPath, [externality, '--config-file', join(root, 'config.json'), 'status', '--item', it.ref, '--wait-ms', '3000'], { encoding: 'utf8' });
  const lines = (r.stdout || '').split('\n').filter((l) => l.trim() !== '');
  let s;
  if (lines.some((l) => l.startsWith('no status URL'))) s = 'no status URL';
  else if (!lines.length || lines.some((l) => l.startsWith('unknown:'))) s = 'unknown';
  else {
    const got = new Map();
    for (const l of lines) { const m = l.match(/^(open|cleared|unmatched): (.*)$/); if (m && !got.has(m[2].trim())) got.set(m[2].trim(), m[1]); }
    const whats = dependencyWhats(it);
    s = whats.length && whats.every((w) => got.get(w) === 'cleared') ? 'cleared' : 'open';
  }
  externalStates.set(it.ref, s);
  return s;
}
function lifecycle(it) {
  const intent = read(join(it.dir, 'intent.md'));
  if (intentPlaceholder(intent)) return 'awaits interview';
  if (!isAccepted(intent)) return 'intent drafted, not accepted';
  const spec = read(join(it.dir, 'spec.md'));
  if (specPlaceholder(spec)) return 'intent accepted';
  if (!isAccepted(spec)) return 'spec drafted, not accepted';
  return 'awaits the go';
}
// The `gated` key, a build the make stopped from outside: `"<date>: G<n> — <what it waits on>"`, read only on an item in
// process and printed as the tail `, gated since <date>: <what it waits on>` — the date the text before its first `: `, the
// rest after it with a leading `G<n> — ` stripped; a text without `: ` printed whole after `gated since `; absent or empty, nothing.
function gatedTail(it) {
  const g = typeof it.fm.gated === 'string' ? it.fm.gated.trim() : '';
  if (!g) return '';
  const i = g.indexOf(': ');
  return i < 0 ? `, gated since ${g}` : `, gated since ${g.slice(0, i)}: ${g.slice(i + 2).replace(/^G\d+ — /, '')}`;
}
function state(it, depth = 0) {
  if (it.fm['in-process']) {
    const l = ledgerOf(it);
    const clause = !l ? 'in process, no ledger' : l.met ? 'in process, all gates met' : `in process at G${l.gate} (${l.title})`;
    return clause + gatedTail(it);
  }
  if (it.fm.external) return `external: ${it.fm.external} — ${externalState(it)}`;
  for (const entry of it.fm['blocked-by'] || []) {
    const b = blocksUs(entry);
    if (b) return depth === 0 ? `${lifecycle(it)} · blocked by ${b.ref} (${state(b, 1)})` : `blocked by ${b.ref}`;
  }
  return lifecycle(it);
}
const NEXT = {
  'awaits interview': 'roadwork-intentify',
  'intent drafted, not accepted': 'roadwork-intentify',
  'intent accepted': 'roadwork-specplan',
  'awaits the go': 'roadwork-make',
  'in process, all gates met': 'roadwork-verify-and-archive',
};
// A blocked line: `<lifecycle state> · blocked by …`; lifeOf gives that prefix, any other state itself.
const lifeOf = (t) => (t.match(/^(awaits interview|intent drafted, not accepted|intent accepted|spec drafted, not accepted|awaits the go) · blocked by /) || [, t])[1];
const nextOf = (t) => { if (t.includes(', gated since')) return undefined; const s = lifeOf(t); return s !== t && s === 'awaits the go' ? undefined : NEXT[s]; };
const BUCKET = (t) => { const s = lifeOf(t); return s !== t && s === 'awaits the go' ? 'blocked'
  : (s === 'awaits interview' || s === 'intent drafted, not accepted') ? 'interview'
  : (s === 'intent accepted' || s === 'spec drafted, not accepted') ? 'accepted'
  : s === 'awaits the go' ? 'go' : s.startsWith('in process') ? 'process' : s.startsWith('external') ? 'external' : null; };

for (const it of items) it.state = state(it);
const counts = { interview: 0, accepted: 0, go: 0, process: 0, blocked: 0, external: 0, gated: 0 };
for (const it of items) { const b = BUCKET(it.state); if (b) counts[b]++; if (b === 'process' && it.state.includes(', gated since')) counts.gated++; }

function orderedItems(folder, order) {
  const mine = items.filter((it) => it.folder === folder);
  const inOrder = order.map((ref) => mine.find((it) => it.ref === ref)).filter(Boolean);
  const rest = mine.filter((it) => !inOrder.includes(it)).sort((a, b) => (a.ref < b.ref ? -1 : 1));
  return [...inOrder.map((it) => ({ it, placed: true })), ...rest.map((it) => ({ it, placed: false }))];
}

// --- sparks ---------------------------------------------------------------------
const sparks = dirs(join(root, 'spark')).filter((n) => existsSync(join(root, 'spark', n, 'idea.md'))).map((name) => {
  const text = read(join(root, 'spark', name, 'idea.md'));
  const dl = text.split('\n').filter((l) => l.startsWith('**Destination')).pop();
  let assignment = 'pending assignment';
  if (dl) { const m = dl.match(/:\*\*\s*([^\s,.;]+)/); if (m) assignment = `assigned to ${m[1]}`; }
  return { ref: `spark/${name}`, title: heading(text), assignment };
});

// --- the telling: a done destination (the rule's Destinations bullet) ----------------------------------------------
// Done: not pre-mapped, at least one work item, none open — its state built. Its pointers, read live: the open ideas whose
// last Destination line names it (as above), its map, the guidebooks written for it; each kind by slug.
const isDone = (d) => !d.premapped && d.nav.startsWith('built');
// shortcut: mirrors guidebooks.mjs `list`'s reading of a guidebook's header (its `parse`, its "written for the destination"
// case) instead of importing it, as that script runs on load; change both together if that reading changes.
let writtenFor = null;
function guidebooksFor(slug) {
  if (!writtenFor) {
    writtenFor = new Map();
    const gb = join(root, 'guidebooks');
    const names = isDir(gb) ? readdirSync(gb).filter((n) => n.endsWith('.md') && n !== 'CLAUDE.md' && !n.endsWith('.source.md') && !isDir(join(gb, n))) : [];
    for (const n of names) {
      const lines = read(join(gb, n)).split(/\r?\n/);
      const end = lines[0] === '---' ? lines.indexOf('---', 1) : -1;
      const keys = new Map();
      for (const l of end > 0 ? lines.slice(1, end) : []) { const m = l.match(/^([A-Za-z0-9_-]+):[ \t]*(.*?)[ \t]*$/); if (m) keys.set(m[1], (m[2].match(/^"(.*)"$/) || [, m[2]])[1]); }
      const dest = keys.get('destination') || '';
      if (keys.get('kind') === 'destination' && dest && !keys.get('atlas')) writtenFor.set(dest, [...(writtenFor.get(dest) || []), n.slice(0, -3)].sort());
    }
  }
  return writtenFor.get(slug) || [];
}
const pointersOf = (slug) => [
  ...sparks.filter((s) => s.assignment === `assigned to ${slug}`).map((s) => `the idea \`${s.ref}\``),
  ...(existsSync(join(root, 'maps', `${slug}.md`)) ? [`its map \`maps/${slug}.md\``] : []),
  ...guidebooksFor(slug).map((g) => `the guidebook \`${g}\``),
];

// --- the route: waypoints reached (the rule's Waypoints bullet) ------------------------------------------------------
// A route: the destination's sanity todo, todo/<slug>/<slug>-sanity/todo.md or the same under archive/, carries the line
// `- **Waypoints:**` followed by numbered lines `<n>. <name> — <references>`. A waypoint's work items: every work item under
// todo/<slug>/ and feature/<slug>/, archive/ included, whose `**Waypoint:** <name>` line names it, exact after trimming.
// Reached: at least one such work item, and every one archived: its folder under archive/, whatever its disposition key.
// Returns { r, m }, or null for a plain breakdown (no sanity todo, no part, or a part with no line).
function waypointsOf(slug) {
  const check = [join(root, 'todo', slug, `${slug}-sanity`, 'todo.md'), join(root, 'todo', slug, 'archive', `${slug}-sanity`, 'todo.md')].find((p) => existsSync(p));
  if (!check) return null;
  const lines = read(check).split('\n');
  const at = lines.findIndex((l) => l.trim() === '- **Waypoints:**');
  if (at < 0) return null;
  const names = [];
  for (let i = at + 1; i < lines.length; i++) {
    const m = lines[i].match(/^\s*\d+\. (.*)$/);
    if (!m) break;
    const k = m[1].indexOf(' — ');
    names.push((k < 0 ? m[1] : m[1].slice(0, k)).trim());
  }
  if (!names.length) return null;
  const under = new Map(names.map((n) => [n, []])); // name -> [archived?]
  for (const kind of ['todo', 'feature']) {
    for (const [sub, archived] of [['', false], ['archive', true]]) {
      const base = join(root, kind, slug, sub);
      for (const name of dirs(base)) {
        const file = join(base, name, `${kind}.md`);
        if (!existsSync(file)) continue;
        const text = read(file);
        const wl = text.split('\n').find((l) => l.startsWith('**Waypoint:**'));
        if (!wl) continue;
        const w = wl.slice('**Waypoint:**'.length).trim();
        if (under.has(w)) under.get(w).push(archived);
      }
    }
  }
  const r = names.filter((n) => under.get(n).length > 0 && under.get(n).every(Boolean)).length;
  return { r, m: names.length };
}
const routeTail = (slug) => { const w = waypointsOf(slug); return w ? ` · ${w.r} of ${w.m} waypoints reached` : ''; };

// --- the judgement levels (the rule's parts "The model cue" and "The judgement level") ------------------------------
// Starting ratings: the rows "| `<skill>` | <level> |" of the rule's part "The model cue", up to the next heading, as
// bin/check.mjs's ratings mode reads them. Re-ratings: the setting `task-ratings`, read by one run of the config skill's
// script. A skill with no row reads heavy; an entry naming no skill re-rates nothing. Returns { levelOf } or { fault }.
const ruleFile = join(here, '..', '..', '..', 'rules', 'roadwork-constitution.md');
const configScript = join(here, '..', '..', 'roadwork-config', 'scripts', 'config.mjs');
const LEVELS = ['heavy', 'some', 'routine']; // high to low
function readLevels() {
  const unreadableRule = { fault: "the rule's ratings table" }, unreadableSetting = { fault: 'the setting task-ratings' };
  let text;
  try { text = readFileSync(ruleFile, 'utf8'); } catch { return unreadableRule; }
  const L = text.split('\n');
  const at = L.findIndex((l) => /^#### The model cue\s*$/.test(l));
  const starting = new Map();
  for (let k = at + 1; at >= 0 && k < L.length && !/^#/.test(L[k]); k++) {
    const m = L[k].trim().match(/^\|\s*`([a-z0-9-]+)`\s*\|\s*(heavy|some|routine)\s*\|$/);
    if (m) starting.set(m[1], m[2]);
  }
  if (!starting.size) return unreadableRule;
  if (!existsSync(configScript)) return unreadableSetting;
  const rerated = new Map();
  const settings = join(root, 'config.json');
  // The script is run whether or not the settings file exists: its read writes no file, and a missing one reads as holding
  // nothing, so the re-ratings come from the environment key ROADWORK_CONFIG alone or are none.
  const r = spawnSync(process.execPath, [configScript, '--config-file', settings, 'get', 'task-ratings'], { encoding: 'utf8' });
  if (r.status !== 0) return unreadableSetting;
  for (const l of (r.stdout || '').split('\n')) { const m = l.trim().match(/^([a-z0-9-]+)=(heavy|some|routine)$/); if (m) rerated.set(m[1], m[2]); }
  return { levelOf: (skill) => rerated.get(skill) ?? starting.get(skill) ?? 'heavy' };
}
const levels = readLevels();
// An offer's level: the highest among the skills its box invokes; heavy where it names none.
const levelOfBox = (box) => [...box.matchAll(/(?:^|\s)\/(roadwork-[a-z-]+)/g)].map((m) => levels.levelOf(m[1])).sort((a, b) => LEVELS.indexOf(a) - LEVELS.indexOf(b))[0] || 'heavy';
// Every box the bare page prints, counted by level as it is met, filtered out or not.
const offered = { all: 0, heavy: 0, some: 0, routine: 0 };
const tally = (box) => { offered.all++; if (levels.levelOf) offered[levelOfBox(box)]++; };

// --- the filter --------------------------------------------------------------------
const only = opt.only ? new Set(opt.only) : null;
const keepItem = (it) => !only || only.has(it.ref);
const keepSpark = (s) => !only || only.has(s.ref);

// --- render ------------------------------------------------------------------------
// The skill's §4 form. One option serves the item checkers' byte comparisons only: --date prints that date in the
// title in place of the machine's.
const pad = (v) => String(v).padStart(2, '0');
const clock = new Date();
const date = opt.date ?? `${clock.getFullYear()}-${pad(clock.getMonth() + 1)}-${pad(clock.getDate())}`;
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail(`--date needs YYYY-MM-DD, got ${JSON.stringify(date)}`);

const out = [];
let id = 0;
const count = (k, one, many) => `${k} ${k === 1 ? one : many}`;
const ready = (rows) => rows.filter(({ it }) => nextOf(it.state) || (acceptance(it) || {}).next).length;
const coded = (state) => (lifeOf(state) === state ? state : state.replace(/blocked by ((?:todo|feature)\/[a-z0-9-]+)/g, 'blocked by `$1`'));
// A work item's box: its next step's invocation, or the Operator's word at a gate with the step after it; null where none.
function blockOf(it) {
  const next = nextOf(it.state);
  const a = next ? null : acceptance(it);
  const ids = a && a.next ? a.run.map((n) => `G${n}`) : [];
  const words = ids.length > 1 ? `${ids.slice(0, -1).join(', ')} and ${ids[ids.length - 1]}` : ids[0];
  return next ? `/${next} ${it.ref}` : ids.length ? `${words} accepted and ${a.next}` : null;
}
function bullets(rows) {
  for (const { it } of rows) { const b = blockOf(it); if (b) tally(b); }
  const kept = rows.filter(({ it }) => keepItem(it));
  if (!rows.length) { out.push('- no open items'); return; }
  if (!kept.length) { out.push('- no keyword-filtered items found'); return; }
  for (const { it, placed } of kept) {
    const block = blockOf(it);
    const idTag = block ? `**O${++id}** ` : '';
    const level = it.level ? ` · ${it.level}` : '';
    const life = lifeOf(it.state);
    const state = block ? `**${life}**${coded(it.state).slice(life.length)}` : coded(it.state);
    const placement = placed ? '' : ' · not in the ordering';
    out.push(`- ${idTag}\`${it.ref}\`${level} · ${state}${placement}`, `  ${it.title}`);
    if (block && levels.levelOf) out.push(`  next step: ${levelOfBox(block)} judgement`);
    if (block) out.push('  ```', `  ${block}`, '  ```');
  }
}
const emptied = (rows) => rows.length > 0 && !rows.some(({ it }) => keepItem(it));
const destinationRows = (d) => (d.premapped || d.nav === 'not yet navigated' ? [] : orderedItems(d.slug, d.block ? d.block.items : []));
// The telling under a done destination's state line, on the bare page and the filtered page alike: its line, the pointer
// line where a pointer exists, then the offer's sentence under the next id of the page's one sequence, and its box. Under
// one not yet navigated, not pre-mapped: the navigation offer alone, no telling.
function tellingLines(d) {
  const offer = (sentence, box) => {
    tally(box);
    out.push(`**O${++id}** ${levels.levelOf ? `· ${levelOfBox(box)} judgement — ` : ''}${sentence}`, '```', box, '```', '');
  };
  if (!d.premapped && d.nav === 'not yet navigated') { offer(`Typing this turns \`${d.slug}\` into a group of items with its sanity todo:`, `/roadwork-nav-to-destination ${d.slug}`); return; }
  if (!isDone(d)) return;
  out.push(`${d.slug}: every work item of it is archived.`);
  const ptrs = pointersOf(d.slug);
  if (ptrs.length) out.push(`Still pointing at it: ${ptrs.join(', ')}.`);
  out.push('');
  offer(`Typing this archives ${d.slug} (to move its intent, requirements document and source to the archive):`, `/roadwork-destination ${d.slug} archive`);
}
function destinationLines(d) {
  if (d.premapped) { out.push(`### ${d.slug} — ${d.title}`, d.premapped, ''); return; }
  const rows = destinationRows(d);
  out.push(`### ${d.slug} — ${d.title}`, `${d.nav}${d.job} · ${count(rows.length, 'open item', 'open items')} · ${ready(rows)} ready${routeTail(d.slug)}`, '');
  tellingLines(d);
  if (d.nav === 'not yet navigated') return;
  bullets(rows);
  out.push('');
}

out.push(`# Inventory — ${date}`, '');
if (opt.only) {
  const kept = opt.kept ? `kept ${opt.kept}` : '';
  const removed = opt.removed ? `removed ${opt.removed}` : '';
  out.push(`Filtered by ${opt['filtered-by'] || ''}: ${[kept, removed].filter(Boolean).join('; ')}.`, '');
}
out.push([count(items.length, 'open work item', 'open work items'), `${counts.interview} await interview`, `${counts.accepted} intent accepted`, `${counts.go} await the go`, `${counts.process} in process`, `${counts.blocked} blocked`, `${counts.external} external`, `${counts.gated} gated`].join(' · '), '');
const countAt = out.length - 1; // the count line of next steps goes here, once every box is counted

const atlasRank = (a) => { const ps = destinations.filter((d) => d.atlas === a.slug && d.priority !== null).map((d) => d.priority); return ps.length ? Math.max(...ps) : null; };
atlases.sort((a, b) => { const ra = atlasRank(a), rb = atlasRank(b); if (ra !== rb) { if (ra === null) return 1; if (rb === null) return -1; return rb - ra; } return a.slug < b.slug ? -1 : 1; });
for (const a of atlases) {
  const ds = destinations.filter((d) => d.atlas === a.slug);
  const open = ds.filter((d) => !d.premapped); // pre-mapped ones are never open destinations awaiting navigation
  const nav = open.filter((d) => d.nav.startsWith('navigated')).length;
  const built = open.filter((d) => d.nav.startsWith('built')).length;
  const pm = ds.length - open.length;
  out.push(`## Atlas: ${a.slug}`, `_${a.description || '(no description)'}_`);
  if (a.kind) out.push(`kind: ${a.kind}`);
  out.push(`status: ${a.status}`);
  out.push('',`${count(open.length, 'open destination', 'open destinations')} · ${nav} navigated${built ? ` · ${built} built` : ''}${pm ? ` · ${pm} pre-mapped` : ''}`);
  const withItems = ds.map(destinationRows).filter((rows) => rows.length);
  if (only && withItems.length && withItems.every(emptied)) out.push('- no keyword-filtered items found');
  out.push('');
  for (const d of ds) destinationLines(d);
}
const atlasless = destinations.filter((d) => !d.atlas);
if (atlasless.length) {
  out.push('## No atlas', '');
  for (const d of atlasless) destinationLines(d);
}
{
  const rows = orderedItems('unnavigated', topItems);
  out.push('## Not yet navigated', `${count(rows.length, 'open item', 'open items')} · ${ready(rows)} ready`, '');
  bullets(rows);
  out.push('');
}
out.push('## Ideas parked for later');
{
  const kept = sparks.filter(keepSpark);
  if (!sparks.length) out.push('- no open items');
  else if (!kept.length) out.push('- no keyword-filtered items found');
  else for (const s of kept) out.push(`- \`${s.ref}\` · ${s.title} · ${s.assignment}`);
}
out.splice(countAt, 0, levels.levelOf
  ? [count(offered.all, 'next step offered', 'next steps offered'), ...LEVELS.map((l) => `${offered[l]} ${l} judgement`)].join(' · ')
  : `judgement levels unreadable: ${levels.fault}`);
process.stdout.write(out.join('\n') + '\n');

// --- selftest: a made-up register, one work item per check, its page printed by this script and read back ---------
function selftest() {
  delete process.env.ROADWORK_CONFIG; // every script run below, and those it runs, starts without the key, whatever it holds here
  const base = mkdtempSync(join(tmpdir(), 'roadwork-inventory-selftest-'));
  const reg = join(base, 'roadwork');
  const headerForm = '---\ntitle: "made up"\nstatus: accepted\naccepted: "2026-01-01"\n---\n\nWanted.\n';
  const lineForm = '# Intent: made up\nStatus: accepted 2026-01-01.\n\nWanted.\n';
  const noSpec = '_Not yet specified — placeholder by the Roadwork conventions; `/roadwork-specplan` writes this file._\n';
  const made = [
    { name: 'made-up-header-form', intent: headerForm, spec: noSpec },
    { name: 'made-up-line-form', intent: lineForm, spec: noSpec },
    { name: 'made-up-draft-quoting', intent: '---\ntitle: "made up"\n---\n# Intent: made up\n\nA draft; the next line is text, not its header.\n\nstatus: accepted\n', spec: noSpec },
    { name: 'made-up-spec-line-form', intent: headerForm, spec: '# Spec: made up\nStatus: accepted 2026-01-01.\n' },
    { name: 'made-up-spec-header-form', intent: lineForm, spec: "---\nstatus: 'accepted'\n---\n# Spec: made up\n" },
    { name: 'made-up-blocked', intent: headerForm, spec: '# Spec: made up\nStatus: accepted 2026-01-01.\n', blockedBy: 'todo/made-up-draft-quoting' },
  ];
  mkdirSync(reg, { recursive: true });
  writeFileSync(join(reg, 'ordering.md'), '# Ordering\n\n' + made.map((m) => `- todo/${m.name} — made up\n`).join(''));
  for (const m of made) {
    const dir = join(reg, 'todo', 'unnavigated', m.name);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'todo.md'), `---\nblocker: no\nblocking: []\nblocked-by: [${m.blockedBy || ''}]\nexternal: ""\ngroup: []\nin-process: ""\ngated: ""\ndisposition: ""\nroad-level: ""\n---\n# ${m.name}\n`);
    writeFileSync(join(dir, 'intent.md'), m.intent);
    writeFileSync(join(dir, 'spec.md'), m.spec);
    writeFileSync(join(dir, 'plan.md'), 'Not yet scoped.\n');
  }
  // Five open atlases: one whose record carries a kind holding " (" and a status line; one without a kind line or a
  // status line (an earlier atlas); one whose status line holds a value outside the three; one whose words hold " (";
  // one with two status lines, the first counting. One retired atlas under atlases/archive/, named by a destination
  // that must print under "No atlas".
  const record = (title, kindLine, statusLine = '') => `# Atlas: ${title}\n_Atlas, made 2026-01-01 by /roadwork-atlas; open until retired._\n\n**charter.md:** none given at creation\n${kindLine}${statusLine}\n_Description derived from vision.md by /roadwork-atlas, 2026-01-01; the Operator may rewrite it._\nThe ${title} is made up. Nothing else.\n`;
  for (const [slug, kindLine, statusLine] of [
    ['made-up-with-kind', '**Kind:** dock upkeep (spring) (the Operator, 2026-01-01)\n', '**Status:** suspended (the Operator, 2026-01-01: "/roadwork-atlas made-up-with-kind status suspended")\n'],
    ['made-up-without-kind', '', ''],
    ['made-up-unreadable', '**Kind:** audit (the Operator, 2026-01-01)\n', '**Status:** paused (the Operator, 2026-01-01: "hold it")\n'],
    ['made-up-words-with-paren', '', '**Status:** active (the Operator, 2026-01-01: "x (y)")\n'],
    ['made-up-two-lines', '', '**Status:** suspended (the Operator, 2026-01-01: "first")\n**Status:** active (the Operator, 2026-01-01: "second")\n'],
    ['archive/made-up-retired', '', '**Status:** suspended (the Operator, 2026-01-01: "/roadwork-atlas made-up-retired status suspended")\n'],
  ]) {
    mkdirSync(join(reg, 'atlases', slug), { recursive: true });
    writeFileSync(join(reg, 'atlases', slug, 'atlas.md'), record(basename(slug), kindLine, statusLine));
  }
  mkdirSync(join(reg, 'destinations'), { recursive: true });
  writeFileSync(join(reg, 'destinations', 'made-up-under-retired.prd.md'), '---\nbucket-list-priority: 5\natlas: "made-up-retired"\n---\n# Destination: made up under a retired atlas\n');
  // A pre-mapped destination, approved at version 1 (its version folder a copy of the draft), beside an ordinary one,
  // under one active atlas; and one under no atlas whose state is none of the three.
  mkdirSync(join(reg, 'atlases', 'made-up-pier'), { recursive: true });
  writeFileSync(join(reg, 'atlases', 'made-up-pier', 'atlas.md'), record('made-up-pier', '', '**Status:** active (the Operator, 2026-01-01: "go")\n'));
  const pmPrd = '---\nbucket-list-priority: 4\natlas: "made-up-pier"\npre-mapped-state: approved\npre-mapped-current: 1\n---\n# Destination: the pier swept\n\n## Approvals\n- version 1 — approved 2026-01-01, the Operator: "approve"\n\n## Changelog\n- 2026-01-01: made.\n';
  const pmDraft = { 'intent.md': '# Intent: the pier swept\nStatus: accepted 2026-01-01.\n', 'prd.md': pmPrd, 'map.md': '# Map: the pier swept\n' };
  writeFileSync(join(reg, 'destinations', 'made-up-pier-sweeping.intent.md'), pmDraft['intent.md']);
  writeFileSync(join(reg, 'destinations', 'made-up-pier-sweeping.prd.md'), pmPrd);
  mkdirSync(join(reg, 'maps'), { recursive: true });
  writeFileSync(join(reg, 'maps', 'made-up-pier-sweeping.md'), pmDraft['map.md']);
  mkdirSync(join(reg, 'destinations', 'pre-mapped', 'made-up-pier-sweeping', '1'), { recursive: true });
  for (const [f, text] of Object.entries(pmDraft)) writeFileSync(join(reg, 'destinations', 'pre-mapped', 'made-up-pier-sweeping', '1', f), text);
  writeFileSync(join(reg, 'destinations', 'made-up-pier-dredging.prd.md'), '---\nbucket-list-priority: 3\natlas: "made-up-pier"\n---\n# Destination: the pier dredged\n');
  // A job of the pre-mapped one at version 1, and a destination with one key of the pair set, which reads as ordinary.
  writeFileSync(join(reg, 'destinations', 'made-up-pier-job.prd.md'), '---\nbucket-list-priority: 4\natlas: "made-up-pier"\njob-of: made-up-pier-sweeping\njob-of-version: 1\n---\n# Destination: the pier swept for the north quay\nJob of made-up-pier-sweeping, version 1; all else is as that version says.\n\n## What differs\n- The north quay only.\n');
  writeFileSync(join(reg, 'destinations', 'made-up-pier-half.prd.md'), '---\nbucket-list-priority: 1\natlas: "made-up-pier"\njob-of: made-up-pier-sweeping\njob-of-version: ""\n---\n# Destination: the pier half pointed\n');
  writeFileSync(join(reg, 'destinations', 'made-up-pier-quoted.prd.md'), "---\nbucket-list-priority: 1\natlas: \"\"\njob-of: made-up-pier-sweeping\njob-of-version: ''\n---\n# Destination: the pier half pointed in single quotes\n");
  writeFileSync(join(reg, 'destinations', 'made-up-pier-painting.prd.md'), '---\nbucket-list-priority: 2\natlas: ""\npre-mapped-state: pending review\npre-mapped-current: ""\n---\n# Destination: the pier painted\n');
  const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--root', reg, '--date', '2026-01-01'], { encoding: 'utf8' });
  const lines = (r.stdout || '').split('\n');
  const failures = [];
  const ok = (cond, what) => { if (!cond) failures.push(what); };
  ok(r.status === 0, `the page: exit ${r.status}: ${(r.stderr || '').trim()}`);
  // A work item's first line, and the invocation in the block under it, or null where it carries none.
  const lineOf = (name) => lines.find((l) => l.startsWith('- ') && l.includes(`\`todo/${name}\``)) || '';
  const offerOf = (name) => { const i = lines.indexOf(lineOf(name)); const j = (lines[i + 2] || '').startsWith('  next step: ') ? i + 3 : i + 2; return i >= 0 && lines[j] === '  ```' ? lines[j + 1].trim() : null; };
  ok(lineOf('made-up-header-form').includes('**intent accepted**'), 'A1: an intent with status: accepted in its header reads as accepted');
  ok(lineOf('made-up-line-form').includes('**intent accepted**'), 'A2: an intent with the older line reads as accepted');
  ok(lineOf('made-up-draft-quoting').includes('**intent drafted, not accepted**'), 'A3: a drafted intent quoting the lower-case words in its text reads as drafted');
  ok(offerOf('made-up-header-form') === '/roadwork-specplan todo/made-up-header-form', 'A4: an accepted intent with a placeholder spec is offered its spec');
  ok(lineOf('made-up-spec-line-form').includes('**awaits the go**') && offerOf('made-up-spec-line-form') === '/roadwork-make todo/made-up-spec-line-form', 'A5: an accepted spec in the line form shows awaits the go');
  ok(lineOf('made-up-spec-header-form').includes('**awaits the go**') && offerOf('made-up-spec-header-form') === '/roadwork-make todo/made-up-spec-header-form', 'A5: an accepted spec in the header form shows awaits the go');
  ok(lineOf('made-up-blocked').includes('awaits the go · blocked by `todo/made-up-draft-quoting` (intent drafted, not accepted)') && offerOf('made-up-blocked') === null, 'A5a: a blocked one shows its blocker after the state and carries no go offer');
  const atlasAt = (slug) => lines.indexOf(`## Atlas: ${slug}`);
  const w = atlasAt('made-up-with-kind'), wo = atlasAt('made-up-without-kind');
  ok(w >= 0 && lines[w + 1] === '_The made-up-with-kind is made up._' && lines[w + 2] === 'kind: dock upkeep (spring)', 'A7: an atlas whose record carries a kind prints `kind: <kind>` whole directly under its description');
  ok(wo >= 0 && lines[wo + 1] === '_The made-up-without-kind is made up._' && !lines[wo + 2].startsWith('kind: '), 'A8: an atlas without a kind prints no kind line');
  ok(w >= 0 && lines[w + 3] === 'status: suspended' && lines[w + 4] === '', 'A9: an atlas with a status line prints `status: <status>` directly under its kind line');
  ok(wo >= 0 && lines[wo + 2] === 'status: active' && lines[wo + 3] === '', 'A10: an atlas without a status line, an earlier atlas, prints `status: active` directly under its description');
  const u = atlasAt('made-up-unreadable');
  ok(u >= 0 && lines[u + 2] === 'kind: audit' && lines[u + 3] === 'status: pending (status line unreadable)', 'A11: a status line whose value is outside the three prints `status: pending (status line unreadable)`');
  const p = atlasAt('made-up-words-with-paren'), t = atlasAt('made-up-two-lines');
  ok(p >= 0 && lines[p + 2] === 'status: active', 'A13: a status line whose quoted words hold " (" reads its value up to the first " (": `status: active`');
  ok(t >= 0 && lines[t + 2] === 'status: suspended', 'A14: of two status lines the first counts: `status: suspended`');
  const noAtlas = lines.indexOf('## No atlas');
  ok(atlasAt('made-up-retired') < 0 && noAtlas >= 0 && lines.indexOf('### made-up-under-retired — made up under a retired atlas') > noAtlas, 'A12: a retired atlas in atlases/archive/ prints no heading, and a destination naming it prints under "No atlas"');
  const under = (h) => { const i = lines.indexOf(h); return i >= 0 ? lines[i + 1] : null; };
  const pier = atlasAt('made-up-pier');
  ok(under('### made-up-pier-sweeping — the pier swept') === 'pre-mapped · approved, version 1', 'A15: a pre-mapped destination prints `pre-mapped · <state>, version <n>` in place of the navigation state, with no item counts');
  ok(under('### made-up-pier-dredging — the pier dredged') === 'not yet navigated · 0 open items · 0 ready', 'A16: an ordinary destination beside it prints as before');
  ok(pier >= 0 && lines[pier + 4] === '3 open destinations · 0 navigated · 1 pre-mapped', 'A17: the atlas counts leave the pre-mapped one out of its open destinations and add ` · <p> pre-mapped`; a job counts as open');
  ok(under('### made-up-pier-job — the pier swept for the north quay') === 'not yet navigated · job of made-up-pier-sweeping, version 1 · 0 open items · 0 ready', 'A19: a job (job-of and job-of-version both set) adds ` · job of <pre-mapped-slug>, version <n>` after its navigation state');
  ok(under('### made-up-pier-half — the pier half pointed') === 'not yet navigated · 0 open items · 0 ready', 'A20: a destination with one key of the pair set prints as an ordinary one');
  ok(under('### made-up-pier-quoted — the pier half pointed in single quotes') === 'not yet navigated · 0 open items · 0 ready', 'A21: a single-quoted empty key reads as unset, so the pair is half-set and prints as an ordinary one');
  ok(under('### made-up-pier-painting — the pier painted') === 'pre-mapped · not approved (state unreadable)' && lines.indexOf('### made-up-pier-painting — the pier painted') > noAtlas, 'A18: under "No atlas", a state none of the three reads as not approved, said on its line');
  ok(lines.includes('6 open work items · 1 await interview · 2 intent accepted · 2 await the go · 0 in process · 1 blocked · 0 external · 0 gated'), 'A6: the counts line matches those states');
  // The telling (the rule's Destinations bullet), on a second made-up register so the cases above keep their page: a built
  // destination with every pointer kind and decoys beside them, a never-navigated one, a pre-mapped one, one holding an
  // open work item (pointers and all), one archived.
  const reg2 = join(base, 'telling', 'roadwork');
  const put = (rel, text) => { mkdirSync(dirname(join(reg2, rel)), { recursive: true }); writeFileSync(join(reg2, rel), text); };
  const prd = (title, keys = '') => `---\nbucket-list-priority: 5\natlas: ""\n${keys}---\n# Destination: ${title}\n`;
  const todo = (disposition) => `---\nblocker: no\nblocking: []\nblocked-by: []\nexternal: ""\ngroup: []\nin-process: ""\ngated: ""\ndisposition: "${disposition}"\nroad-level: ""\n---\n# made up\n`;
  const gbHead = (kind, atlas, destination) => `---\nkind: ${kind}\natlas: "${atlas}"\ndestination: "${destination}"\n---\n# Guidebook: made up\n`;
  put('ordering.md', '# Ordering\n\n- ~~made-up-built-2026-01-01 — made up — destination: made-up-built~~\n  - ~~todo/made-up-built-done — done~~\n');
  put('destinations/made-up-built.prd.md', prd('the built one'));
  put('destinations/made-up-never.prd.md', prd('the never one'));
  put('destinations/made-up-open.prd.md', prd('the open one'));
  put('destinations/made-up-pm.prd.md', prd('the pre-mapped one', 'pre-mapped-state: approved\npre-mapped-current: 1\n'));
  put('destinations/archive/made-up-gone.prd.md', prd('the gone one'));
  put('todo/made-up-built/archive/made-up-built-done/todo.md', todo('shipped'));
  for (const [f, text] of Object.entries({ 'todo.md': todo(''), 'intent.md': '_Not yet interviewed — placeholder._\n', 'spec.md': noSpec, 'plan.md': 'Not yet scoped.\n' })) put(`todo/made-up-open/made-up-open-task/${f}`, text);
  put('spark/made-up-built-idea/idea.md', '# An idea\n\n**Destination:** made-up-built\n');
  put('spark/made-up-built-bell/idea.md', '# A bell\n\n**Destination:** made-up-never\n**Destination:** made-up-built\n');
  put('spark/archive/made-up-built-old/idea.md', '# An old idea\n\n**Destination:** made-up-built\n');
  put('spark/made-up-open-idea/idea.md', '# An idea for the open one\n\n**Destination:** made-up-open\n');
  put('maps/made-up-built.md', '# Map\n');
  put('maps/made-up-open.md', '# Map\n');
  put('maps/archive/made-up-never.md', '# Map, retired\n');
  put('guidebooks/made-up-built-guide.md', gbHead('destination', '', 'made-up-built'));
  put('guidebooks/made-up-atlas-guide.md', gbHead('atlas', 'made-up-built', ''));
  put('guidebooks/archive/made-up-built-old.md', gbHead('destination', '', 'made-up-built'));
  put('guidebooks/outgoing/made-up-built-away.md', gbHead('destination', '', 'made-up-built'));
  put('guidebooks/made-up-open-guide.md', gbHead('destination', '', 'made-up-open'));
  const page2 = (extra = []) => spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--root', reg2, '--date', '2026-01-01', ...extra], { encoding: 'utf8' });
  const r2 = page2(), f2 = page2(['--filtered-by', 'nothing', '--kept', 'nothing', '--only', 'spark/none']);
  ok(r2.status === 0 && f2.status === 0, `the telling page: exit ${r2.status}, filtered ${f2.status}: ${(r2.stderr || f2.stderr || '').trim()}`);
  const L2 = (r2.stdout || '').split('\n'), F2 = (f2.stdout || '').split('\n');
  const section = (L, slug) => { const i = L.findIndex((l) => l.startsWith(`### ${slug} — `)); if (i < 0) return []; let j = i + 1; while (j < L.length && !/^#{1,3} /.test(L[j])) j++; return L.slice(i, j); };
  const sb = section(L2, 'made-up-built'), sn = section(L2, 'made-up-never');
  const builtLine = 'made-up-built: every work item of it is archived.';
  const archiveSentence = (slug) => `Typing this archives ${slug} (to move its intent, requirements document and source to the archive):`;
  const boxed = (s, sentence, box) => { const i = s.findIndex((l) => /^\*\*O\d+\*\* /.test(l) && l.endsWith(sentence)); return i >= 0 && s[i + 1] === '```' && s[i + 2] === box && s[i + 3] === '```' ? i : -1; };
  ok(sb[1] === 'built, every item archived · 0 open items · 0 ready' && sb.indexOf(builtLine) === 3 && boxed(sb, archiveSentence('made-up-built'), '/roadwork-destination made-up-built archive') > 3 && !sb.includes('/roadwork-nav-to-destination made-up-built'), 'A22: telling case: built — under its state line, its line, then the archive sentence with its id and its box, no navigation');
  const ptr = sb[4] || '';
  ok(ptr.startsWith('Still pointing at it: the idea `spark/made-up-built-bell`, the idea `spark/made-up-built-idea`,') && !ptr.includes('made-up-built-old'), 'A23: telling case: idea pointer — the open ideas whose last Destination line names it, by slug, the archived one left out');
  ok(ptr.includes(', its map `maps/made-up-built.md`, '), 'A24: telling case: map pointer — its map, after the ideas');
  ok(ptr.endsWith(', the guidebook `made-up-built-guide`.') && !/made-up-(atlas-guide|built-away)/.test(ptr), 'A25: telling case: guidebook pointer — a guidebook written for it, last; one written for an atlas, an archived and an outgoing one left out');
  const nav = boxed(sn, 'Typing this turns `made-up-never` into a group of items with its sanity todo:', '/roadwork-nav-to-destination made-up-never');
  ok(sn[1] === 'not yet navigated · 0 open items · 0 ready' && sn[2] === '' && nav === 3 && !sn.some((l) => l.includes('every work item of it is archived') || l.startsWith('Still pointing at it:') || l.includes('/roadwork-destination made-up-never archive')), 'A26: no work item — not yet navigated, the navigation offer alone: no telling line, no pointer line, no archive offer');
  const told = (slug) => section(L2, slug).some((l) => l.includes(`${slug}: every work item of it is archived.`) || l.includes(`/roadwork-destination ${slug} archive`));
  ok(section(L2, 'made-up-pm').length > 0 && !told('made-up-pm'), 'A27: telling case: pre-mapped — never told as done');
  ok(section(L2, 'made-up-open').length > 0 && !told('made-up-open'), 'A28: telling case: open work item — a destination holding one is never told, whatever points at it');
  ok(r2.status === 0 && !r2.stdout.includes('made-up-gone'), 'A29: telling case: archived — a destination in destinations/archive/ is not on the page');
  const ids = (L) => L.map((l) => (l.match(/^(?:- )?\*\*O(\d+)\*\*/) || [])[1]).filter(Boolean).map(Number);
  ok(ids(L2).join() === '1,2,3', 'A30: the boxes of the telling and the navigation offer take the next ids of the one sequence of the page, the open work item\'s after them');
  ok(['made-up-built', 'made-up-never'].every((s) => section(F2, s).join('\n') === section(L2, s).join('\n')) && ids(F2).join() === '1,2', 'A31: a filtered page prints the telling and the navigation offer as the bare page does');
  // The route (the rule's Waypoints bullet), on a third made-up register: a route whose first waypoint is reached — one
  // work item shipped, one withdrawn — whose second holds an open work item, and whose third no work item names; an
  // archived work item with no Waypoint line beside them; and a plain breakdown, its sanity todo with no Waypoints part.
  const reg3 = join(base, 'route', 'roadwork');
  const put3 = (rel, text) => { mkdirSync(dirname(join(reg3, rel)), { recursive: true }); writeFileSync(join(reg3, rel), text); };
  const item3 = (rel, disposition, waypoint) => {
    put3(`${rel}/todo.md`, `${todo(disposition).replace('# made up\n', '').replace('group: []', `group: [${rel.split('/')[1]}-2026-01-01]`)}# made up\n\n**Owner:** the Operator.\n**Destination:** \`${rel.split('/')[1]}\`\n${waypoint ? `**Waypoint:** ${waypoint}\n` : ''}`);
    put3(`${rel}/intent.md`, '_Not yet interviewed — placeholder._\n'); put3(`${rel}/spec.md`, noSpec); put3(`${rel}/plan.md`, 'Not yet scoped.\n');
  };
  const sanity3 = (part) => `${todo('decided')}\n**Destination:** made up\n\n- **Group:** made up\n${part}- **Requirement → item:** 1 → made up\n`;
  put3('ordering.md', '# Ordering\n\n- made-up-route-2026-01-01 — made up — destination: made-up-route\n  - todo/made-up-route-open — made up\n- made-up-plain-2026-01-01 — made up — destination: made-up-plain\n  - todo/made-up-plain-open — made up\n');
  put3('destinations/made-up-route.prd.md', prd('the route one'));
  put3('destinations/made-up-plain.prd.md', prd('the plain one'));
  put3('todo/made-up-route/archive/made-up-route-sanity/todo.md', sanity3('- **Waypoints:**\n1. Made up reached — todo/made-up-route-shipped, todo/made-up-route-withdrawn\n2. Made up open — todo/made-up-route-open\n3. Made up empty — none\n4. Made up unmoved — todo/made-up-route-unmoved\n'));
  item3('todo/made-up-route/archive/made-up-route-shipped', 'shipped', 'Made up reached');
  item3('todo/made-up-route/archive/made-up-route-withdrawn', 'withdrawn', 'Made up reached');
  item3('todo/made-up-route/archive/made-up-route-unnamed', 'shipped', null);
  item3('todo/made-up-route/made-up-route-open', '', 'Made up open');
  item3('todo/made-up-route/made-up-route-unmoved', 'shipped', 'Made up unmoved'); // a disposition set, its folder not under archive/
  put3('todo/made-up-plain/archive/made-up-plain-sanity/todo.md', sanity3(''));
  item3('todo/made-up-plain/made-up-plain-open', '', null);
  const r3 = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--root', reg3, '--date', '2026-01-01'], { encoding: 'utf8' });
  ok(r3.status === 0, `the route page: exit ${r3.status}: ${(r3.stderr || '').trim()}`);
  const L3 = (r3.stdout || '').split('\n');
  const under3 = (h) => { const i = L3.indexOf(h); return i >= 0 ? L3[i + 1] : null; };
  ok(under3('### made-up-route — the route one') === 'navigated 2026-01-01 · 1 open item · 1 ready · 1 of 4 waypoints reached', 'A32: a route ends its line with ` · <r> of <m> waypoints reached`: a waypoint whose work items are all archived, a withdrawn one among them, is reached; one with an open work item is not; one no work item names is not; one whose work item carries a disposition but sits outside archive/ is not');
  ok(under3('### made-up-plain — the plain one') === 'navigated 2026-01-01 · 1 open item · 1 ready', 'A33: a plain breakdown, no Waypoints part, prints its line as before, with no waypoint count');
  // The state read from the work items alone, on a fourth made-up register whose order file holds no block: archived work
  // items; no work item, a map beside it; an open work item; an open and an archived one carrying dated groups.
  const reg4 = join(base, 'state', 'roadwork');
  const put4 = (rel, text) => { mkdirSync(dirname(join(reg4, rel)), { recursive: true }); writeFileSync(join(reg4, rel), text); };
  const item4 = (rel, disposition, groups = '') => {
    put4(`${rel}/todo.md`, todo(disposition).replace('group: []', `group: [${groups}]`));
    put4(`${rel}/intent.md`, '_Not yet interviewed — placeholder._\n'); put4(`${rel}/spec.md`, noSpec); put4(`${rel}/plan.md`, 'Not yet scoped.\n');
  };
  put4('ordering.md', '# Ordering\n');
  for (const s of ['made-up-kept', 'made-up-bare', 'made-up-going', 'made-up-dated', 'made-up-feature', 'made-up-unmoved']) put4(`destinations/${s}.prd.md`, prd(s));
  item4('todo/made-up-kept/archive/made-up-kept-done', 'shipped');
  item4('todo/made-up-kept/archive/made-up-kept-dropped', 'withdrawn');
  put4('maps/made-up-bare.md', '# Map\n');
  item4('todo/made-up-going/made-up-going-task', '');
  item4('todo/made-up-dated/made-up-dated-task', '', 'made-up-dated-2026-03-04, other-2025-01-01');
  item4('todo/made-up-dated/archive/made-up-dated-done', 'shipped', 'made-up-dated-2026-02-01');
  item4('feature/made-up-feature/made-up-feature-task', ''); put4('feature/made-up-feature/made-up-feature-task/feature.md', todo(''));
  item4('todo/made-up-unmoved/made-up-unmoved-done', 'withdrawn'); // a disposition set, its folder not under archive/
  const r4 = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--root', reg4, '--date', '2026-01-01'], { encoding: 'utf8' });
  ok(r4.status === 0, `the state page: exit ${r4.status}: ${(r4.stderr || '').trim()}`);
  const L4 = (r4.stdout || '').split('\n');
  const sk = section(L4, 'made-up-kept'), sbare = section(L4, 'made-up-bare'), sg = section(L4, 'made-up-going'), sdt = section(L4, 'made-up-dated');
  ok(sk[1] === 'built, every item archived · 0 open items · 0 ready' && sk[3] === 'made-up-kept: every work item of it is archived.' && boxed(sk, archiveSentence('made-up-kept'), '/roadwork-destination made-up-kept archive') > 3 && !sk.some((l) => l.includes('/roadwork-nav-to-destination')), 'A34: archived work items and no block in the order file — built, the telling, the archive offer');
  ok(sbare[1] === 'not yet navigated · 0 open items · 0 ready' && boxed(sbare, 'Typing this turns `made-up-bare` into a group of items with its sanity todo:', '/roadwork-nav-to-destination made-up-bare') === 3 && !sbare.some((l) => l.includes('every work item of it is archived') || l.startsWith('Still pointing at it:') || l.includes('/roadwork-destination made-up-bare archive')), 'A35: no work item — not yet navigated, the navigation offer alone');
  ok(sg[1] === 'navigated · 1 open item · 1 ready' && sg.some((l) => l.includes('`todo/made-up-going-task`') && l.endsWith(' · not in the ordering')) && !sg.some((l) => l.includes('every work item of it is archived') || l.includes('/roadwork-destination made-up-going archive')), 'A36: an open work item and no block — navigated, the work item under it, ending " · not in the ordering"');
  ok(sdt[1] === 'navigated 2026-02-01 · 1 open item · 1 ready', 'A37: dated groups on its work items — navigated with the earliest date of the destination\'s own form, archived ones included');
  ok((section(L4, 'made-up-feature')[1] || '').startsWith('navigated · 1 open item · '), 'A38: a work item under feature/ alone — navigated');
  const su = section(L4, 'made-up-unmoved');
  ok(su[1] === 'built, every item archived · 0 open items · 0 ready' && su[3] === 'made-up-unmoved: every work item of it is archived.', 'A39: a work item outside archive/ with a disposition set is not open — built, the telling');
  // The judgement levels, on a fifth made-up register printed by a copy of this script in a made-up tree: its rule's
  // table rates intentify some, specplan routine, the navigation some, the destination skill routine, and has no row for
  // the make, which reads heavy; beside it a copy of the config skill's script. Five boxes: three work items', a
  // navigation, an archive.
  const ruleText = '# Made up\n\n#### The model cue\n- Made up.\n\n| Skill | Rating |\n|---|---|\n| `roadwork-intentify` | some |\n| `roadwork-specplan` | routine |\n| `roadwork-nav-to-destination` | some |\n| `roadwork-destination` | routine |\n\n#### Step by step\n| `roadwork-make` | routine |\n';
  // A made-up tree: this script, the rule's file where given, the config skill's script unless left out.
  const makeTree = (name, rule, withConfig = true) => {
    const tree = join(base, name);
    const script = join(tree, 'skills', 'roadwork-inventory', 'scripts', 'inventory.mjs');
    mkdirSync(dirname(script), { recursive: true });
    writeFileSync(script, readFileSync(fileURLToPath(import.meta.url)));
    if (rule !== null) { mkdirSync(join(tree, 'rules'), { recursive: true }); writeFileSync(join(tree, 'rules', 'roadwork-constitution.md'), rule); }
    if (withConfig) {
      mkdirSync(join(tree, 'skills', 'roadwork-config', 'scripts'), { recursive: true });
      for (const f of ['config.mjs', 'settings.mjs']) writeFileSync(join(tree, 'skills', 'roadwork-config', 'scripts', f), readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'roadwork-config', 'scripts', f)));
    }
    return script;
  };
  const treeScript = makeTree('levels', ruleText);
  const treeConfig = join(base, 'levels', 'skills', 'roadwork-config', 'scripts', 'config.mjs');
  const reg5 = join(base, 'levels-register', 'roadwork');
  const put5 = (rel, text) => { mkdirSync(dirname(join(reg5, rel)), { recursive: true }); writeFileSync(join(reg5, rel), text); };
  put5('ordering.md', '# Ordering\n\n- todo/made-up-ask — made up\n- todo/made-up-plan — made up\n- todo/made-up-build — made up\n');
  for (const [name, intent, spec] of [['made-up-ask', '_Not yet interviewed — placeholder._\n', noSpec], ['made-up-plan', headerForm, noSpec], ['made-up-build', headerForm, '# Spec: made up\nStatus: accepted 2026-01-01.\n']]) {
    for (const [f, text] of Object.entries({ 'todo.md': todo('').replace('# made up', `# ${name}`), 'intent.md': intent, 'spec.md': spec, 'plan.md': 'Not yet scoped.\n' })) put5(`todo/unnavigated/${name}/${f}`, text);
  }
  put5('destinations/made-up-never.prd.md', prd('the never one'));
  put5('destinations/made-up-built.prd.md', prd('the built one'));
  put5('todo/made-up-built/archive/made-up-built-done/todo.md', todo('shipped'));
  const page5 = (reg, extra = [], script = treeScript) => spawnSync(process.execPath, [script, '--root', reg, '--date', '2026-01-01', ...extra], { encoding: 'utf8' });
  const counted = (n, h, s, r) => `${n} next step${n === 1 ? '' : 's'} offered · ${h} heavy judgement · ${s} some judgement · ${r} routine judgement`;
  const underCounts = (L) => { const i = L.findIndex((l) => / open work items? · /.test(l)); return i >= 0 && L[i + 2] === '' ? L[i + 1] : null; };
  const levelAbove = (L, ref) => { const i = L.findIndex((l) => l.startsWith('- ') && l.includes(`\`${ref}\``)); return i >= 0 && L[i + 3] === '  ```' ? L[i + 2] : null; };
  const sentenceOf = (L, tail) => L.find((l) => /^\*\*O\d+\*\* /.test(l) && l.endsWith(tail)) || '';
  const navTail = 'Typing this turns `made-up-never` into a group of items with its sanity todo:';
  const archiveTail = 'Typing this archives made-up-built (to move its intent, requirements document and source to the archive):';
  const r5 = page5(reg5);
  ok(r5.status === 0, `the levels page: exit ${r5.status}: ${(r5.stderr || '').trim()}`);
  ok(!existsSync(join(reg5, 'config.json')), 'A51: a page on a register with no settings file writes none there');
  const L5 = (r5.stdout || '').split('\n');
  ok(levelAbove(L5, 'todo/made-up-ask') === '  next step: some judgement' && levelAbove(L5, 'todo/made-up-plan') === '  next step: routine judgement', 'A40: a level line above each work item\'s box, by its skill\'s starting rating');
  ok(levelAbove(L5, 'todo/made-up-build') === '  next step: heavy judgement', 'A41: a skill with no row in the part "The model cue" reads heavy; a row under the next heading counts for nothing');
  ok(sentenceOf(L5, navTail).includes('** · some judgement — Typing this') && sentenceOf(L5, archiveTail).includes('** · routine judgement — Typing this'), 'A42: the navigation offer\'s and the archive offer\'s sentences carry the level after the id');
  ok(underCounts(L5) === counted(5, 1, 2, 2), `A43: under the counts line, the boxes counted by level: "${underCounts(L5)}"`);
  ok(!L5.some((l) => l.startsWith('- ') && l.includes('judgement')) && !(r5.stdout || '').includes('Model for the next step'), 'A44: no work item\'s own line carries a level, and the page carries no model cue');
  const f5 = page5(reg5, ['--filtered-by', 'made up', '--kept', 'one', '--only', 'todo/made-up-ask']);
  const F5 = (f5.stdout || '').split('\n');
  ok(f5.status === 0 && underCounts(F5) === underCounts(L5) && !F5.some((l) => l.includes('made-up-plan')), 'A45: a filtered page\'s count line reads as the bare page\'s');
  const rate = (...entries) => spawnSync(process.execPath, [treeConfig, '--config-file', join(reg5, 'config.json'), 'set', 'task-ratings', ...entries], { encoding: 'utf8' });
  rate('made-up-no-skill=routine');
  ok(page5(reg5).stdout === r5.stdout, 'A46: an entry of task-ratings naming no skill changes nothing');
  rate('roadwork-intentify=heavy', 'made-up-no-skill=routine');
  const R6 = (page5(reg5).stdout || '').split('\n');
  ok(levelAbove(R6, 'todo/made-up-ask') === '  next step: heavy judgement' && underCounts(R6) === counted(5, 2, 1, 2), 'A47: a re-rating changes the level and the count');
  // Each fault: no level anywhere, the boxes as before, and the one line saying which reading failed.
  const unreadable = (what, label, script) => {
    const r = page5(reg5, [], script), L = (r.stdout || '').split('\n');
    const items = (X) => X.filter((l) => l.startsWith('- ')).join('\n');
    ok(r.status === 0 && underCounts(L) === `judgement levels unreadable: ${what}` && !L.some((l) => /^ {2}next step: /.test(l) || / judgement — Typing this/.test(l)) && L.filter((l) => l.trim() === '```').length === L5.filter((l) => l.trim() === '```').length && items(L) === items(L5), `A48: ${label}: no level, the boxes and the work items' own lines as before, and "judgement levels unreadable: ${what}"`);
  };
  unreadable("the rule's ratings table", "the rule's file gone", makeTree('levels-no-rule', null));
  unreadable("the rule's ratings table", "the rule's part gone", makeTree('levels-no-part', ruleText.replace('#### The model cue', '#### The model que')));
  unreadable('the setting task-ratings', "the config skill's script gone", makeTree('levels-no-config', ruleText, false));
  // The config skill's script runs and fails: a settings file that is not JSON.
  const reg8 = join(base, 'levels-bad-settings', 'roadwork');
  mkdirSync(join(reg8, 'todo', 'unnavigated', 'made-up-bad'), { recursive: true });
  writeFileSync(join(reg8, 'ordering.md'), '# Ordering\n');
  for (const [f, text] of Object.entries({ 'todo.md': todo(''), 'intent.md': '_Not yet interviewed — placeholder._\n', 'spec.md': noSpec, 'plan.md': 'Not yet scoped.\n' })) writeFileSync(join(reg8, 'todo', 'unnavigated', 'made-up-bad', f), text);
  writeFileSync(join(reg8, 'config.json'), 'not json\n');
  const r8 = page5(reg8), L8 = (r8.stdout || '').split('\n');
  ok(r8.status === 0 && underCounts(L8) === 'judgement levels unreadable: the setting task-ratings' && !L8.some((l) => /^ {2}next step: /.test(l) || / judgement — Typing this/.test(l)) && L8.includes('  /roadwork-intentify todo/made-up-bad'), `A52: a settings file that is not JSON: exit ${r8.status}, no level, the box as before, and "judgement levels unreadable: the setting task-ratings"`);
  // One box, and none.
  const reg6 = join(base, 'levels-one', 'roadwork'), reg7 = join(base, 'levels-none', 'roadwork');
  mkdirSync(reg7, { recursive: true }); writeFileSync(join(reg7, 'ordering.md'), '# Ordering\n');
  for (const [f, text] of Object.entries({ 'todo.md': todo(''), 'intent.md': '_Not yet interviewed — placeholder._\n', 'spec.md': noSpec, 'plan.md': 'Not yet scoped.\n' })) { mkdirSync(join(reg6, 'todo', 'unnavigated', 'made-up-only'), { recursive: true }); writeFileSync(join(reg6, 'todo', 'unnavigated', 'made-up-only', f), text); }
  writeFileSync(join(reg6, 'ordering.md'), '# Ordering\n');
  ok(underCounts((page5(reg6).stdout || '').split('\n')) === counted(1, 0, 1, 0), 'A49: one box: "1 next step offered"');
  ok(underCounts((page5(reg7).stdout || '').split('\n')) === counted(0, 0, 0, 0), 'A50: no box: "0 next steps offered" and three zeros');
  for (const f of failures) process.stdout.write(`FAIL selftest: ${f}\n`);
  if (failures.length) process.exit(1);
  process.stdout.write('OK selftest\n');
  process.exit(0);
}
