#!/usr/bin/env node
// record.mjs — the make skill's recording script: the records of the go, of a word given and of the archive, the places
// that need no judgement. Node only, no dependencies. Available to the skills, never required.
// Usage:
//   node record.mjs go --item-dir <item folder> --scope "<one sentence>" [--by "<who builds>"] [--date YYYY-MM-DD]
//   node record.mjs word --item-dir <item folder> --label "<label>" --words "<the Operator's words>" [--gate G<n>]
//                   [--note "<text>"] [--date YYYY-MM-DD]
//   node record.mjs archive --item-dir <item folder> --disposition <disposition> --resolution "<sentence>"
//                   --words "<the Operator's words>" [--over "<finding>"]... [--date YYYY-MM-DD]
//   node record.mjs --selftest
// The roadwork folder is the first folder holding ordering.md, walking up from the item's folder. The date is the
// machine's clock, YYYY-MM-DD, unless --date gives one. <ref> is <kind>/<item name>, the kind read from the item file's
// name, todo.md or feature.md. The status line is the item file's first line opening "**Status".
// Prints one line per thing written, then "OK <step>", exit 0. A refusal prints one line and "FAIL <step>", exit 1, and
// writes nothing; a wrong call prints "FAIL usage", exit 2. It refuses a batch (more than one --item-dir, or one holding
// "&&"), an item it cannot find, and what each step names below; it composes no reason and no resolution.
// It runs no version-control command and reads no settings file. The Operator's words are written as handed over,
// between quotation marks; only line ends are taken off their end.
// go: in-process, the status line "in process since", the line in working.md, and GATES.md — "OWNS: **", "Scope:", a
//   blank line, then plan.md's "## Gates" section to the next line opening "## ". Refuses an item in process, a plan
//   with no "## Gates" section or no gate in it, and a GATES.md already there.
// word: one line "**<label> (<date>, the Operator):** "<words>"" on the item file; with --gate, that review gate (an
//   APPROVER: line, no CHECK: line) checked in GATES.md, its EVIDENCE the Operator's word.
// archive: the status line, the findings archived over, in-process, gated and disposition; the item's line struck in
//   ordering.md, a group block left with no open line struck with it; its working.md line removed; the reference removed
//   from every open item's blocked-by; blocking and blocker re-derived on its former blockers; for shipped, the
//   decision record docs/context/<item name>.md; the folder moved into its sibling archive/. Prints the items unblocked
//   and every other ordering line naming the item, whose reason is left to the session agent. Refuses a cohortmeister
//   (a feature named cm-…), an empty resolution, another disposition, a name archive/ holds already, and a decision
//   record already there.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const USAGE = 'usage: node record.mjs go|word|archive --item-dir <item folder> [options] | --selftest';
const OPTIONS = {
  go: ['--scope', '--by', '--date'],
  word: ['--label', '--words', '--gate', '--note', '--date'],
  archive: ['--disposition', '--resolution', '--words', '--over', '--date'],
};
class Usage extends Error {}
class Refuse extends Error {}
const refuse = (m) => { throw new Refuse(m); };

const isFile = (p) => { try { return fs.statSync(p).isFile(); } catch { return false; } };
const isDir = (p) => { try { return fs.statSync(p).isDirectory(); } catch { return false; } };
const readOr = (p, d = null) => (isFile(p) ? fs.readFileSync(p, 'utf8') : d);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const words = (w) => String(w).replace(/[\r\n]+$/, '');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function parse(argv) {
  const o = { step: null, items: [], over: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      if (i + 1 >= argv.length) throw new Usage(`${a} needs a value`);
      const v = argv[++i];
      if (a === '--item-dir') o.items.push(v);
      else if (a === '--over') o.over.push(v);
      else if (Object.values(OPTIONS).flat().includes(a)) { if (o[a] !== undefined) throw new Usage(`${a} given twice`); o[a] = v; }
      else throw new Usage(`unknown option ${a}`);
    } else if (o.step === null) o.step = a;
    else throw new Usage(`unexpected argument ${a}`);
  }
  if (o.step === null || !Object.hasOwn(OPTIONS, o.step)) throw new Usage(o.step === null ? 'no step' : `unknown step ${o.step}`);
  for (const k of Object.keys(o)) if (k.startsWith('--') && !OPTIONS[o.step].includes(k)) throw new Usage(`${k} is no option of ${o.step}`);
  if (o.over.length && o.step !== 'archive') throw new Usage(`--over is no option of ${o.step}`);
  if (!o.items.length) throw new Usage('--item-dir needs a value');
  if (o['--date'] !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(o['--date'])) throw new Usage('--date needs YYYY-MM-DD');
  return o;
}

// --- the item, the roadwork folder, the frontmatter ---------------------------------------------------------------------
function findItem(arg) {
  const dir = path.resolve(arg);
  if (!isDir(dir)) refuse(`item not found: ${arg} is no folder`);
  const kind = ['todo', 'feature'].find((k) => isFile(path.join(dir, `${k}.md`)));
  if (!kind) refuse(`item not found: ${arg} holds no todo.md or feature.md`);
  let root = dir;
  while (!isFile(path.join(root, 'ordering.md'))) { const up = path.dirname(root); if (up === root) refuse(`item not found: no folder above ${arg} holds ordering.md`); root = up; }
  const name = path.basename(dir);
  return { dir, kind, name, ref: `${kind}/${name}`, file: path.join(dir, `${kind}.md`), root };
}
const fmEnd = (L) => (L[0] === '---' ? L.indexOf('---', 1) : -1);
function getKey(L, key) {
  const e = fmEnd(L);
  for (let i = 1; i < e; i++) if (L[i].startsWith(`${key}:`)) return { i, value: L[i].slice(key.length + 1).trim() };
  return null;
}
function setKey(L, key, value, after) {
  const k = getKey(L, key);
  if (k) { L[k.i] = `${key}: ${value}`; return; }
  const a = after ? getKey(L, after) : null;
  L.splice(a ? a.i + 1 : fmEnd(L), 0, `${key}: ${value}`);
}
const unquote = (v) => v.replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1');
// An inline list, [a, "b"]: its entries as written, or null where the value is no inline list.
function listOf(value) {
  const v = (value || '').trim();
  if (v === '' || v === '""' || v === "''") return { raw: [], sep: ', ' };
  if (!v.startsWith('[') || !v.endsWith(']')) return null;
  const inner = v.slice(1, -1).trim();
  return { raw: inner ? inner.split(',').map((s) => s.trim()) : [], sep: /,\S/.test(inner) ? ',' : ', ' };
}
const names = (entry, ref) => { const e = unquote(entry); return e === ref || e.endsWith(`/${ref}`); };
const lineRe = (ref) => new RegExp(`^(\\s*)- (?:[^\\s~]\\S*/)?${esc(ref)}(?= |$)`);
const sepBefore = (t) => (t === '' || t.endsWith('\n\n') ? '' : t.endsWith('\n') ? '\n' : '\n\n');
function statusIndex(L) { const i = L.findIndex((l) => l.startsWith('**Status')); if (i < 0) refuse('the item file holds no status line'); return i; }
function itemLines(it) { const L = fs.readFileSync(it.file, 'utf8').split('\n'); if (fmEnd(L) < 0) refuse('the item file holds no frontmatter'); return L; }
// Every work item of the roadwork folder: its folder, ref, item file and whether it sits under an archive/.
function register(root) {
  const out = [];
  const visit = (dir, archived, depth) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!e.isDirectory()) continue;
      const d = path.join(dir, e.name);
      const kind = ['todo', 'feature'].find((k) => isFile(path.join(d, `${k}.md`)));
      if (kind) out.push({ dir: d, ref: `${kind}/${e.name}`, file: path.join(d, `${kind}.md`), archived });
      else if (depth < 4) visit(d, archived || e.name === 'archive', depth + 1);
    }
  };
  for (const top of ['todo', 'feature']) if (isDir(path.join(root, top))) visit(path.join(root, top), false, 0);
  return out;
}

// --- the three steps: each returns the writes, a move and the lines to print, or refuses before anything is written ----
function go(it, o, date) {
  const scope = o['--scope'];
  if (scope === undefined || !scope.trim()) throw new Usage('go needs --scope "<one sentence>"');
  const by = o['--by'] === undefined ? 'the session agent' : o['--by'];
  const L = itemLines(it);
  const ip = getKey(L, 'in-process');
  if (ip && unquote(ip.value) !== '') refuse(`${it.ref} is in process since ${unquote(ip.value)}`);
  const P = (readOr(path.join(it.dir, 'plan.md')) || '').split('\n');
  const gi = P.findIndex((l) => l.trimEnd() === '## Gates');
  if (gi < 0) refuse('plan.md holds no "## Gates" section');
  let ge = P.findIndex((l, k) => k > gi && l.startsWith('## '));
  if (ge < 0) ge = P.length;
  const section = P.slice(gi, ge);
  // The working line's gate: the first whose box is unchecked; where every box is checked, the first gate.
  const gateLines = section.map((l) => /^- \[([ xX])\] (G[A-Za-z0-9._-]*):/.exec(l)).filter(Boolean);
  const first = gateLines.find((m) => m[1] === ' ') || gateLines[0];
  if (!first) refuse('the "## Gates" section of plan.md holds no gate');
  const gates = path.join(it.dir, 'GATES.md');
  if (isFile(gates)) refuse('GATES.md is there already');
  const si = statusIndex(L);
  const was = L[si].replace(/^\*\*Status[^*]*\*\*\s*/, '');
  setKey(L, 'in-process', `"${date}"`, 'group');
  L[si] = `**Status (${date}):** in process since ${date}. Was: ${was}`;
  const wf = path.join(it.root, 'working.md');
  const w = readOr(wf, '');
  return {
    writes: [
      [it.file, L.join('\n'), 'in-process and the status line'],
      [wf, `${w}${w === '' || w.endsWith('\n') ? '' : '\n'}- ${it.ref} — since ${date}, by ${by}, at ${first[2]}\n`, `the line of ${it.ref}`],
      [gates, `OWNS: **\nScope: ${scope}\n\n${section.join('\n')}`, `the ledger, from the "## Gates" section of plan.md`],
    ],
  };
}

function word(it, o, date) {
  if (!o['--label'] || o['--words'] === undefined) throw new Usage('word needs --label and --words');
  const w = words(o['--words']);
  const note = o['--note'];
  const writes = [];
  if (o['--gate'] !== undefined) {
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(o['--gate'])) throw new Usage('--gate needs a gate id, such as G<n>');
    const g = o['--gate'];
    const gf = path.join(it.dir, 'GATES.md');
    const G = readOr(gf);
    if (G === null) refuse('GATES.md is missing');
    const L = G.split('\n');
    const a = L.findIndex((l) => new RegExp(`^- \\[[ xX]\\] ${esc(g)}:`).test(l));
    if (a < 0) refuse(`GATES.md holds no gate ${g}`);
    let b = L.findIndex((l, k) => k > a && (/^- \[/.test(l) || /^#{1,6} /.test(l)));
    if (b < 0) b = L.length;
    const has = (key) => L.slice(a + 1, b).some((l) => l.trimStart().startsWith(key));
    if (!has('APPROVER:') || has('CHECK:')) refuse(`${g} is no gate for a word: it wants an APPROVER: line and no CHECK: line`);
    if (!L[a].startsWith('- [ ]')) refuse(`${g} is met already`);
    const e = L.findIndex((l, k) => k > a && k < b && l.trimStart().startsWith('EVIDENCE:'));
    if (e < 0) refuse(`${g} holds no EVIDENCE: line`);
    L[a] = `- [x]${L[a].slice(5)}`;
    L[e] = `${/^\s*/.exec(L[e])[0]}EVIDENCE: the Operator's word, ${date}: "${w}"${note === undefined ? '' : `; ${note}`}`;
    writes.push([gf, L.join('\n'), `${g} met, its evidence the Operator's word`]);
  }
  const t = fs.readFileSync(it.file, 'utf8');
  writes.unshift([it.file, `${t}${sepBefore(t)}**${o['--label']} (${date}, the Operator):** "${w}"${note === undefined ? '' : ` — ${note}`}\n`, `the line "${o['--label']}"`]);
  return { writes };
}

const DISPOSITION = /^(shipped|withdrawn|decided|abandoned|superseded by \S+)$/;
function archive(it, o, date) {
  if (o['--words'] === undefined) throw new Usage('archive needs --words');
  if (it.kind === 'feature' && it.name.startsWith('cm-')) refuse(`${it.ref} is a cohortmeister: its archive is a cascade, the archive skill's own`);
  const resolution = o['--resolution'] === undefined ? '' : o['--resolution'];
  if (!resolution.trim()) refuse('the resolution is empty');
  const disp = o['--disposition'] === undefined ? '' : o['--disposition'];
  if (!DISPOSITION.test(disp)) refuse(`"${disp}" is no disposition: shipped, withdrawn, decided, abandoned or superseded by <ref>`);
  const parent = path.dirname(it.dir);
  if (path.basename(parent) === 'archive') refuse(`${it.ref} sits in an archive/ already`);
  const to = path.join(parent, 'archive', it.name);
  if (fs.existsSync(to)) refuse(`archive/ holds ${it.name} already`);
  // The writes, by kind; their order is set at the return.
  const recordW = [], keysW = [], orderingW = [], workingW = [], tail = [];
  let record = null;
  if (disp === 'shipped') {
    const spec = readOr(path.join(it.dir, 'spec.md'));
    if (spec === null) tail.push(`left to you: ${it.ref} holds no spec.md, so no decision record is written`);
    else if (!spec.split('\n').some((l) => l.startsWith('_Not yet specified'))) {
      record = path.join(it.root, 'docs', 'context', `${it.name}.md`);
      if (fs.existsSync(record)) refuse(`docs/context/${it.name}.md is there already`);
      recordW.push([record, `_Decision record: ${it.ref}, graduated ${date}, disposition shipped; the item's spec.md verbatim below._\n\n${spec}`, 'the decision record']);
    }
  }
  // The item file.
  const L = itemLines(it);
  const si = statusIndex(L);
  L.splice(si, 1, `**Status (${date}):** archived ${date} — ${disp}: ${resolution}; the Operator's words: "${words(o['--words'])}"`, ...o.over.map((f) => `- ${date}, archived over: ${f}`));
  setKey(L, 'in-process', '""', 'group');
  setKey(L, 'gated', '""', 'in-process');
  setKey(L, 'disposition', `"${disp}"`, 'gated');
  const blockers = listOf((getKey(L, 'blocked-by') || {}).value);
  const itemW = [it.file, L.join('\n'), 'the status line, in-process, gated and disposition'];
  // ordering.md: the item's line struck, a group block left with no open line struck with it.
  const of = path.join(it.root, 'ordering.md');
  const O = fs.readFileSync(of, 'utf8').split('\n');
  const re = lineRe(it.ref);
  const i = O.findIndex((l) => re.test(l));
  const struck = new Set();
  const strike = (k) => { const ind = /^\s*/.exec(O[k])[0]; O[k] = `${ind}- ~~${O[k].slice(ind.length + 2).trimEnd()}~~`; struck.add(k); };
  if (i < 0) tail.push(`left to you: ordering.md holds no line of ${it.ref}`);
  else {
    strike(i);
    if (/^\s+/.test(O[i])) {
      // A group block: its head, the last line above opening "- " at column 0, down to the next such line, a heading or
      // the file's end; a blank line does not end it.
      let h = i; while (h > 0 && !/^- /.test(O[h]) && !/^#{1,6} /.test(O[h])) h--;
      let e = h + 1; while (e < O.length && !/^- /.test(O[e]) && !/^#{1,6} /.test(O[e])) e++;
      const open = O.slice(h + 1, e).some((l) => /^\s+- /.test(l) && !/^\s+- ~~/.test(l));
      // shortcut: a group's head line that is itself a work item's reference is never struck here, since its item may
      // be open; upgrade if heads come to be read from the register.
      if (/^- /.test(O[h]) && !/^- ~~/.test(O[h]) && !open && !/^- (?:[^\s~]\S*\/)?(?:todo|feature)\/[a-z0-9-]+(?= |$)/.test(O[h])) strike(h);
    }
    orderingW.push([of, O.join('\n'), struck.size > 1 ? `the line of ${it.ref} struck, and its group block` : `the line of ${it.ref} struck`]);
  }
  // A mention: the reference, with any prefix of path segments, the character before it and the one after it neither a
  // letter, a numeral, "-" nor "/".
  const mention = new RegExp(`(?:^|[^A-Za-z0-9/-])(?:[A-Za-z0-9._-]+/)*${esc(it.ref)}(?![A-Za-z0-9/-])`);
  O.forEach((l, k) => { if (!struck.has(k) && !/^\s*- ~~/.test(l) && mention.test(l)) tail.push(`left to you: the reason of ordering.md line ${k + 1}: ${l.trim()}`); });
  // working.md: the item's line removed.
  const wf = path.join(it.root, 'working.md');
  const W = readOr(wf);
  if (W !== null) { const kept = W.split('\n').filter((l) => !lineRe(it.ref).test(l)); if (kept.length !== W.split('\n').length) workingW.push([wf, kept.join('\n'), `the line of ${it.ref} removed`]); }
  // Dependents and former blockers.
  const unblocked = [];
  for (const r of register(it.root)) {
    if (r.dir === it.dir) continue;
    const R = fs.readFileSync(r.file, 'utf8').split('\n');
    if (fmEnd(R) < 0) continue;
    let changed = false;
    const open = !r.archived && unquote((getKey(R, 'disposition') || { value: '' }).value) === '';
    const bb = getKey(R, 'blocked-by');
    if (open && bb) {
      const l = listOf(bb.value);
      if (l === null) { if (bb.value.includes(it.ref)) tail.push(`left to you: the blocked-by of ${r.ref} is no inline list`); }
      else if (l.raw.some((x) => names(x, it.ref))) {
        const rest = l.raw.filter((x) => !names(x, it.ref));
        R[bb.i] = `blocked-by: [${rest.join(l.sep)}]`; changed = true;
        if (!rest.length) unblocked.push(r.ref);
      }
    }
    if (blockers && blockers.raw.some((x) => names(x, r.ref))) {
      const bk = getKey(R, 'blocking');
      const l = bk ? listOf(bk.value) : { raw: [], sep: ', ' };
      if (l === null) tail.push(`left to you: the blocking of ${r.ref} is no inline list`);
      else {
        const rest = l.raw.filter((x) => !names(x, it.ref));
        if (bk && rest.length !== l.raw.length) { R[bk.i] = `blocking: [${rest.join(l.sep)}]`; changed = true; }
        const want = rest.length ? 'yes' : 'no';
        const bl = getKey(R, 'blocker');
        if (!bl || unquote(bl.value) !== want) { setKey(R, 'blocker', want); changed = true; }
      }
    }
    if (changed) keysW.push([r.file, R.join('\n'), `blocked-by, blocking or blocker of ${r.ref}`]);
  }
  for (const u of unblocked) tail.unshift(`unblocked: ${u}`);
  // The order, the costliest to redo by hand first and the cheapest last, so that a failure partway leaves the cheap
  // ones: the item file (the Operator's words, the keys), the decision record, the other items' keys, the strike in
  // ordering.md, the line out of working.md, and last the folder's move, one rename.
  return { writes: [itemW, ...recordW, ...keysW, ...orderingW, ...workingW], move: [it.dir, to], tail };
}

const STEPS = { go, word, archive }; // looked up with Object.hasOwn alone, in parse

// --- the call -----------------------------------------------------------------------------------------------------------
function main(argv) {
  if (argv.length === 1 && argv[0] === '--selftest') return selftest();
  let o;
  try { o = parse(argv); } catch (e) { if (!(e instanceof Usage)) throw e; console.log(e.message); console.log(USAGE); console.log('FAIL usage'); process.exitCode = 2; return; }
  try {
    if (o.items.length > 1 || o.items[0].includes('&&')) refuse('a batch is refused: one item per run');
    const it = findItem(o.items[0]);
    const date = o['--date'] || today();
    const plan = STEPS[o.step](it, o, date);
    const rel = (f) => path.relative(it.root, f);
    // Before the first write, every target checked writable where that is cheap: a file there, or else the folder it goes
    // into, where that folder is there; the folder a move leaves and the one it enters. A failure is then a refusal.
    const writable = (f) => { try { fs.accessSync(f, fs.constants.W_OK); return true; } catch { return false; } };
    const targets = plan.writes.map(([f]) => (fs.existsSync(f) ? f : path.dirname(f)));
    if (plan.move) targets.push(path.dirname(plan.move[0]), fs.existsSync(path.dirname(plan.move[1])) ? path.dirname(plan.move[1]) : path.dirname(path.dirname(plan.move[1])));
    for (const f of targets) if (fs.existsSync(f) && !writable(f)) refuse(`${rel(f) || '.'} is not writable`);
    const acts = plan.writes.map(([f, text, what]) => ({ name: rel(f), run: () => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); return `wrote ${rel(f)}: ${what}`; } }));
    if (plan.move) acts.push({ name: `the move of ${rel(plan.move[0])} to ${rel(plan.move[1])}`, run: () => { fs.mkdirSync(path.dirname(plan.move[1]), { recursive: true }); fs.renameSync(...plan.move); return `moved ${rel(plan.move[0])} to ${rel(plan.move[1])}`; } });
    const out = [];
    let k = 0;
    try { for (; k < acts.length; k++) out.push(acts[k].run()); } catch (e) {
      // A failure partway: what was written, what was not, the error.
      for (const l of out) console.log(l);
      console.log(`not written: ${acts.slice(k).map((a) => a.name).join(', ')}`);
      console.log(`error: ${e.message}`);
      console.log(`FAIL ${o.step}`);
      process.exitCode = 1;
      return;
    }
    for (const l of [...out, ...(plan.tail || []), `OK ${o.step}`]) console.log(l);
    process.exitCode = 0;
  } catch (e) {
    if (e instanceof Usage) { console.log(e.message); console.log(USAGE); console.log('FAIL usage'); process.exitCode = 2; return; }
    console.log(e instanceof Refuse ? e.message : `error: ${e.message}`);
    console.log(`FAIL ${o.step}`);
    process.exitCode = 1;
  }
}

// selftest:start
// --selftest: a made-up roadwork folder under the system's temporary folder for each case; this script run on it as a
// command, each step's writes compared with the forms above, each refusal shown writing nothing (every file compared
// before and after), and the Operator's words read back byte for byte. One "ok <case>" per case, then "OK selftest".
async function selftest() {
  const { spawnSync } = await import('node:child_process');
  const self = fileURLToPath(import.meta.url);
  const ok = (cond, name, detail) => { if (!cond) throw new Error(`${name}${detail === undefined ? '' : `: ${JSON.stringify(detail).slice(0, 400)}`}`); console.log(`ok ${name}`); };
  const FM = (o = {}) => ['---', `blocker: ${o.blocker || 'no'}`, `blocking: ${o.blocking || '[]'}`, `blocked-by: ${o.blockedBy || '[]'}`, 'external: ""', 'group: [made-up-group-2031-01-01]', `in-process: "${o.inProcess || ''}"`, `gated: "${o.gated || ''}"`, `disposition: "${o.disposition || ''}"`, 'road-level: ""', '---'].join('\n');
  const ITEM = (o) => `${FM(o)}\n# A made-up item\n\n**Status (2031-01-01):** spec and plan accepted 2031-01-01. Was: filed.\n\n**Owner:** the Operator.\n`;
  const GATES_PART = '## Gates\n- [ ] G1: it is built\n  VERIFY: automated check\n  CHECK: true\n  EXPECT: OK\n  EVIDENCE: pending\n- [ ] G2: the Operator finds it right\n  VERIFY: review\n  APPROVER: the Operator\n  EVIDENCE: pending\n\n### Notes\n- a note under the gates\n';
  const PLAN = `# Plan: made up\n\n## Order of work\n1. Build it.\n\n${GATES_PART}\n## Batching and governance\n- one shipment\n`;
  const SPEC = '# Spec: made up\n\n## Design\n- made up\n';
  const ORDERING = '# Ordering\n\n- made-up-group-2031-01-01 — a made-up group — destination: made-up-dest\n  - todo/a-made-up-item — first; it unblocks todo/a-made-up-dependent\n  - ~~todo/a-made-up-old — archived 2031-01-01, shipped~~\n- main/todo/a-made-up-dependent — waits on todo/a-made-up-item\n- todo/a-made-up-blocker — open\n';
  const WORKING = '# Working\n\n- todo/a-made-up-blocker — since 2031-01-01, by the session agent, at G1\n';
  const ref = 'todo/a-made-up-item';
  const world = (over = {}) => {
    const root = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'record-selftest-')), 'roadwork');
    const files = {
      'ordering.md': ORDERING, 'working.md': WORKING,
      'todo/unnavigated/a-made-up-item/todo.md': ITEM({ blockedBy: '[todo/a-made-up-blocker]' }),
      'todo/unnavigated/a-made-up-item/plan.md': PLAN,
      'todo/unnavigated/a-made-up-item/spec.md': SPEC,
      'todo/unnavigated/a-made-up-item/intent.md': '# Intent\n',
      'todo/unnavigated/a-made-up-dependent/todo.md': ITEM({ blockedBy: '[main/todo/a-made-up-item]' }),
      'todo/unnavigated/a-made-up-blocker/todo.md': ITEM({ blocker: 'yes', blocking: '["todo/a-made-up-item"]' }),
      'feature/unnavigated/cm-made-up-group-one/feature.md': ITEM(),
      ...over,
    };
    for (const [f, t] of Object.entries(files)) { if (t === null) continue; const p = path.join(root, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); }
    return root;
  };
  const snap = (root) => { const m = {}; const v = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { m[`${p}/`] = ''; v(p); } else m[p] = fs.readFileSync(p, 'utf8'); } }; v(root); return JSON.stringify(m); };
  const run = (root, args, item = 'todo/unnavigated/a-made-up-item') => {
    const r = spawnSync(process.execPath, [self, args[0], '--item-dir', path.join(root, item), '--date', '2031-02-03', ...args.slice(1)], { encoding: 'utf8', cwd: os.tmpdir() });
    return { code: r.status, out: r.stdout, lines: r.stdout.trimEnd().split('\n') };
  };
  const at = (root, p) => readOr(path.join(root, p));
  const refusal = (name, root, args, step, item) => {
    const before = snap(root);
    const r = run(root, args, item);
    ok(r.code === 1 && r.lines.length === 2 && r.lines[1] === `FAIL ${step}` && snap(root) === before, name, r.out);
  };
  const W = 'He said: "ship it" — now, and \'yes\' – then: `done`; $HOME \\ 100% ✓';
  try {
    // go
    let root = world();
    let r = run(root, ['go', '--scope', 'the ledger of a made-up item.']);
    const itemAfterGo = ITEM({ blockedBy: '[todo/a-made-up-blocker]', inProcess: '2031-02-03' }).replace('**Status (2031-01-01):** spec and plan accepted 2031-01-01. Was: filed.', '**Status (2031-02-03):** in process since 2031-02-03. Was: spec and plan accepted 2031-01-01. Was: filed.');
    ok(r.code === 0 && r.lines.at(-1) === 'OK go' && r.lines.length === 4
      && at(root, 'todo/unnavigated/a-made-up-item/todo.md') === itemAfterGo
      && at(root, 'working.md') === `${WORKING}- ${ref} — since 2031-02-03, by the session agent, at G1\n`
      && at(root, 'todo/unnavigated/a-made-up-item/GATES.md') === `OWNS: **\nScope: the ledger of a made-up item.\n\n${GATES_PART}`, 'go writes', r.out);
    refusal('go refuses: in process', world({ 'todo/unnavigated/a-made-up-item/todo.md': ITEM({ inProcess: '2031-01-02' }) }), ['go', '--scope', 'S.'], 'go');
    refusal('go refuses: no gates', world({ 'todo/unnavigated/a-made-up-item/plan.md': '# Plan: made up\n\nnot yet scoped\n' }), ['go', '--scope', 'S.'], 'go');
    // word
    root = world();
    r = run(root, ['word', '--label', 'Spec accepted', '--words', W]);
    ok(r.code === 0 && r.lines.at(-1) === 'OK word' && at(root, 'todo/unnavigated/a-made-up-item/todo.md') === `${ITEM({ blockedBy: '[todo/a-made-up-blocker]' })}\n**Spec accepted (2031-02-03, the Operator):** "${W}"\n`, 'word writes', r.out);
    root = world({ 'todo/unnavigated/a-made-up-item/GATES.md': `OWNS: **\nScope: S.\n\n${GATES_PART}` });
    r = run(root, ['word', '--label', 'Gate accepted', '--words', W, '--gate', 'G2', '--note', 'read in the reply']);
    const gatesAfter = at(root, 'todo/unnavigated/a-made-up-item/GATES.md');
    ok(r.code === 0 && gatesAfter === `OWNS: **\nScope: S.\n\n${GATES_PART.replace('- [ ] G2:', '- [x] G2:').replace('APPROVER: the Operator\n  EVIDENCE: pending', `APPROVER: the Operator\n  EVIDENCE: the Operator's word, 2031-02-03: "${W}"; read in the reply`)}`
      && at(root, 'todo/unnavigated/a-made-up-item/todo.md').endsWith(`\n\n**Gate accepted (2031-02-03, the Operator):** "${W}" — read in the reply\n`), 'word with gate writes', r.out);
    const evidence = /EVIDENCE: the Operator's word, 2031-02-03: "(.*)"; read in the reply/.exec(gatesAfter);
    const line = /\*\*Gate accepted \(2031-02-03, the Operator\):\*\* "(.*)" — read in the reply\n$/.exec(at(root, 'todo/unnavigated/a-made-up-item/todo.md'));
    refusal('word refuses: gate with a check', world({ 'todo/unnavigated/a-made-up-item/GATES.md': `OWNS: **\nScope: S.\n\n${GATES_PART}` }), ['word', '--label', 'Gate accepted', '--words', 'yes', '--gate', 'G1'], 'word');
    const plan2 = PLAN.replace('- [ ] G1:', '- [x] G1:');
    const rg1 = world({ 'todo/unnavigated/a-made-up-item/plan.md': plan2 });
    const g1 = run(rg1, ['go', '--scope', 'S.']);
    const rg2 = world({ 'todo/unnavigated/a-made-up-item/plan.md': plan2.replace('- [ ] G2:', '- [x] G2:') });
    const g2 = run(rg2, ['go', '--scope', 'S.']);
    ok(g1.code === 0 && g2.code === 0 && at(rg1, 'working.md') === `${WORKING}- ${ref} — since 2031-02-03, by the session agent, at G2\n` && at(rg2, 'working.md') === `${WORKING}- ${ref} — since 2031-02-03, by the session agent, at G1\n`, 'go writes: first unmet gate', [g1.out, g2.out]);
    let rg;
    refusal('go refuses: ledger there', world({ 'todo/unnavigated/a-made-up-item/GATES.md': 'OWNS: **\nScope: kept.\n' }), ['go', '--scope', 'S.'], 'go');
    const G8A = 'OWNS: **\nScope: S.\n\n## Gates\n- [ ] G8a: reviewed\n  VERIFY: review\n  APPROVER: the Operator\n  EVIDENCE: pending\n';
    rg = world({ 'todo/unnavigated/a-made-up-item/GATES.md': G8A });
    const g3 = run(rg, ['word', '--label', 'Gate accepted', '--words', 'yes', '--gate', 'G8a']);
    ok(g3.code === 0 && at(rg, 'todo/unnavigated/a-made-up-item/GATES.md') === G8A.replace('- [ ] G8a', '- [x] G8a').replace('EVIDENCE: pending', 'EVIDENCE: the Operator\'s word, 2031-02-03: "yes"'), 'word with gate writes: an id with a letter', g3.out);
    const wordGate = (name, gates) => refusal(name, world({ 'todo/unnavigated/a-made-up-item/GATES.md': `OWNS: **\nScope: S.\n\n${gates}` }), ['word', '--label', 'Gate accepted', '--words', 'yes', '--gate', 'G2'], 'word');
    wordGate('word refuses: gate met already', GATES_PART.replace('- [ ] G2:', '- [x] G2:'));
    wordGate('word refuses: gate with no evidence line', GATES_PART.replace('APPROVER: the Operator\n  EVIDENCE: pending', 'APPROVER: the Operator'));
    wordGate('word refuses: gate with no approver', GATES_PART.replace('  APPROVER: the Operator\n', ''));
    rg = world();
    const snap0 = snap(rg);
    const builtIn = ['constructor', 'toString'].map((n) => spawnSync(process.execPath, [self, n, '--item-dir', path.join(rg, 'todo/unnavigated/a-made-up-item')], { encoding: 'utf8' }));
    ok(builtIn.every((b) => b.status === 2 && b.stdout.trimEnd().endsWith('FAIL usage')) && snap(rg) === snap0, 'refusal: a built-in name', builtIn.map((b) => b.stdout + b.stderr));
    // archive
    root = world({ 'todo/unnavigated/a-made-up-item/todo.md': ITEM({ blockedBy: '[todo/a-made-up-blocker]', inProcess: '2031-01-05', gated: '2031-01-06: G2 — waits on a made-up thing' }), 'working.md': `${WORKING}- ${ref} — since 2031-01-05, by the session agent, at G2\n` });
    r = run(root, ['archive', '--disposition', 'decided', '--resolution', 'it was decided.', '--words', W, '--over', 'G2 unmet']);
    const archived = at(root, 'todo/unnavigated/archive/a-made-up-item/todo.md');
    const itemAfterArchive = ITEM({ blockedBy: '[todo/a-made-up-blocker]', disposition: 'decided' }).replace('**Status (2031-01-01):** spec and plan accepted 2031-01-01. Was: filed.', `**Status (2031-02-03):** archived 2031-02-03 — decided: it was decided.; the Operator's words: "${W}"\n- 2031-02-03, archived over: G2 unmet`);
    const orderingAfter = ORDERING.replace('- made-up-group-2031-01-01 — a made-up group — destination: made-up-dest', '- ~~made-up-group-2031-01-01 — a made-up group — destination: made-up-dest~~').replace('  - todo/a-made-up-item — first; it unblocks todo/a-made-up-dependent', '  - ~~todo/a-made-up-item — first; it unblocks todo/a-made-up-dependent~~');
    ok(r.code === 0 && r.lines.at(-1) === 'OK archive' && archived === itemAfterArchive && !fs.existsSync(path.join(root, 'todo/unnavigated/a-made-up-item'))
      && at(root, 'working.md') === WORKING && !fs.existsSync(path.join(root, 'docs/context/a-made-up-item.md'))
      && at(root, 'todo/unnavigated/a-made-up-blocker/todo.md') === ITEM({ blocker: 'no', blocking: '[]' })
      && r.out.includes('moved todo/unnavigated/a-made-up-item to todo/unnavigated/archive/a-made-up-item'), 'archive writes', r.out);
    ok(at(root, 'todo/unnavigated/a-made-up-dependent/todo.md') === ITEM({ blockedBy: '[]' }) && r.lines.includes('unblocked: todo/a-made-up-dependent'), 'archive: dependents unblocked', r.out);
    ok(at(root, 'ordering.md') === orderingAfter, 'archive: group block struck', at(root, 'ordering.md'));
    const withOther = ORDERING.replace('  - ~~todo/a-made-up-old', '  - todo/a-made-up-other — second\n  - ~~todo/a-made-up-old');
    const root2 = world({ 'ordering.md': withOther });
    const r2 = run(root2, ['archive', '--disposition', 'decided', '--resolution', 'it was decided.', '--words', 'yes']);
    ok(r2.code === 0 && at(root2, 'ordering.md') === withOther.replace('  - todo/a-made-up-item — first; it unblocks todo/a-made-up-dependent', '  - ~~todo/a-made-up-item — first; it unblocks todo/a-made-up-dependent~~'), 'archive: group block with an open line left', at(root2, 'ordering.md'));
    ok(r.lines.filter((l) => l.startsWith('left to you')).join('\n') === 'left to you: the reason of ordering.md line 6: - main/todo/a-made-up-dependent — waits on todo/a-made-up-item', 'archive names the reasons left', r.out);
    const arch = at(root, 'todo/unnavigated/archive/a-made-up-item/todo.md') || '';
    ok(arch.split('\n').includes('in-process: ""') && arch.split('\n').includes('gated: ""') && !arch.includes('2031-01-05') && !arch.includes('2031-01-06'), 'archive empties in-process and gated', arch);
    ok(at(root, 'working.md') === WORKING && r.out.includes(`wrote working.md: the line of ${ref} removed`), 'archive removes the working line', r.out);
    const withBlank = ORDERING.replace('  - ~~todo/a-made-up-old', '\n  - todo/a-made-up-other — second\n  - ~~todo/a-made-up-old');
    const root3 = world({ 'ordering.md': withBlank });
    const r3 = run(root3, ['archive', '--disposition', 'decided', '--resolution', 'it was decided.', '--words', 'yes']);
    ok(r3.code === 0 && at(root3, 'ordering.md') === withBlank.replace('  - todo/a-made-up-item — first; it unblocks todo/a-made-up-dependent', '  - ~~todo/a-made-up-item — first; it unblocks todo/a-made-up-dependent~~'), 'archive: group block with a blank line and an open line left', at(root3, 'ordering.md'));
    const marked = ORDERING.replace('- todo/a-made-up-blocker — open\n', '- todo/a-made-up-blocker — after **todo/a-made-up-item**\n- todo/a-made-up-other — see [main/todo/a-made-up-item] and todo/a-made-up-item-two\n- todo/a-made-up-third — not todo/a-made-up-item-two, nor todo/a-made-up-items, nor x-todo/a-made-up-item\n');
    const root4 = world({ 'ordering.md': marked });
    const r4 = run(root4, ['archive', '--disposition', 'decided', '--resolution', 'it was decided.', '--words', 'yes']);
    ok(r4.code === 0 && r4.lines.filter((l) => l.startsWith('left to you')).join('\n') === ['left to you: the reason of ordering.md line 6: - main/todo/a-made-up-dependent — waits on todo/a-made-up-item', 'left to you: the reason of ordering.md line 7: - todo/a-made-up-blocker — after **todo/a-made-up-item**', 'left to you: the reason of ordering.md line 8: - todo/a-made-up-other — see [main/todo/a-made-up-item] and todo/a-made-up-item-two'].join('\n'), 'archive names the reasons left: bold and bracketed', r4.out);
    const root5 = world({ 'docs/teachme.md': 'made up\n' });
    fs.chmodSync(path.join(root5, 'docs'), 0o555);
    let r5;
    try { r5 = run(root5, ['archive', '--disposition', 'shipped', '--resolution', 'built.', '--words', 'ship it']); } finally { fs.chmodSync(path.join(root5, 'docs'), 0o755); }
    ok(r5.code === 1 && r5.lines.length === 4 && r5.lines[0] === 'wrote todo/unnavigated/a-made-up-item/todo.md: the status line, in-process, gated and disposition'
      && r5.lines[1].startsWith('not written: docs/context/a-made-up-item.md, ') && r5.lines[1].endsWith(', ordering.md, the move of todo/unnavigated/a-made-up-item to todo/unnavigated/archive/a-made-up-item')
      && r5.lines[2].startsWith('error: ') && r5.lines[3] === 'FAIL archive'
      && at(root5, 'todo/unnavigated/a-made-up-item/todo.md').includes('archived 2031-02-03 — shipped: built.'), 'archive: a failure partway prints what was written', r5.out);
    const root6 = world();
    fs.chmodSync(path.join(root6, 'ordering.md'), 0o444);
    try { refusal('archive refuses: a target not writable', root6, ['archive', '--disposition', 'decided', '--resolution', 'done.', '--words', 'yes'], 'archive'); } finally { fs.chmodSync(path.join(root6, 'ordering.md'), 0o644); }
    const status = /^\*\*Status \(2031-02-03\):\*\* archived 2031-02-03 — decided: it was decided\.; the Operator's words: "(.*)"$/m.exec(archived);
    ok(evidence && line && status && evidence[1] === W && line[1] === W && status[1] === W && r.out.includes(`wrote todo/unnavigated/a-made-up-item/todo.md`), 'words byte for byte', [evidence && evidence[1], line && line[1], status && status[1]]);
    root = world();
    r = run(root, ['archive', '--disposition', 'shipped', '--resolution', 'built.', '--words', 'ship it']);
    ok(r.code === 0 && at(root, 'docs/context/a-made-up-item.md') === `_Decision record: ${ref}, graduated 2031-02-03, disposition shipped; the item's spec.md verbatim below._\n\n${SPEC}`, 'archive shipped: decision record', r.out);
    root = world({ 'todo/unnavigated/a-made-up-item/spec.md': '# Spec\n\n_Not yet specified._\n' });
    r = run(root, ['archive', '--disposition', 'shipped', '--resolution', 'built.', '--words', 'ship it']);
    ok(r.code === 0 && fs.existsSync(path.join(root, 'todo/unnavigated/archive/a-made-up-item/todo.md')) && !fs.existsSync(path.join(root, 'docs/context')), 'archive: placeholder spec, no record', r.out);
    refusal('archive refuses: cohortmeister', world(), ['archive', '--disposition', 'decided', '--resolution', 'done.', '--words', 'yes'], 'archive', 'feature/unnavigated/cm-made-up-group-one');
    refusal('archive refuses: empty resolution', world(), ['archive', '--disposition', 'decided', '--resolution', '  ', '--words', 'yes'], 'archive');
    refusal('archive refuses: disposition', world(), ['archive', '--disposition', 'finished', '--resolution', 'done.', '--words', 'yes'], 'archive');
    refusal('archive refuses: name taken', world({ 'todo/unnavigated/archive/a-made-up-item/todo.md': ITEM() }), ['archive', '--disposition', 'decided', '--resolution', 'done.', '--words', 'yes'], 'archive');
    refusal('archive refuses: decision record there', world({ 'docs/context/a-made-up-item.md': 'kept\n' }), ['archive', '--disposition', 'shipped', '--resolution', 'done.', '--words', 'yes'], 'archive');
    refusal('refuses: item not found', world(), ['go', '--scope', 'S.'], 'go', 'todo/unnavigated/no-such-item');
    root = world();
    const before = snap(root);
    const b = spawnSync(process.execPath, [self, 'archive', '--item-dir', path.join(root, 'todo/unnavigated/a-made-up-item'), '--item-dir', path.join(root, 'todo/unnavigated/a-made-up-dependent'), '--disposition', 'decided', '--resolution', 'done.', '--words', 'yes'], { encoding: 'utf8' });
    const b2 = run(root, ['archive', '--disposition', 'decided', '--resolution', 'done.', '--words', 'yes'], 'todo/unnavigated/a-made-up-item && todo/unnavigated/a-made-up-dependent');
    ok(b.status === 1 && b.stdout === 'a batch is refused: one item per run\nFAIL archive\n' && b2.code === 1 && b2.lines[1] === 'FAIL archive' && snap(root) === before, 'refuses: batch', [b.stdout, b2.out]);
    const u = spawnSync(process.execPath, [self, 'go', '--item-dir', path.join(root, 'todo/unnavigated/a-made-up-item'), '--words', 'x'], { encoding: 'utf8' });
    ok(u.status === 2 && u.stdout.trimEnd().endsWith('FAIL usage') && snap(root) === before, 'usage: an option of another step', u.stdout);
  } catch (e) {
    console.log(`FAIL selftest: ${e.message}`);
    process.exitCode = 1;
    return;
  }
  console.log('OK selftest');
  process.exitCode = 0;
}
// selftest:end

main(process.argv.slice(2));
