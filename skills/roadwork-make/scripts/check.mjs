#!/usr/bin/env node
// this checker serves work kept in a git repository; base.json names none.
// check.mjs — the make skill's shared checker: the checks that recur, run on the pinned texts and the base a work item
// supplies as data. Node only, no dependencies. Available to a plan's gates, never required.
// Usage: node check.mjs <check> --item-dir <item folder>   |   node check.mjs --selftest
//   <check> is one of the six shared checks — pins, kept, bounds, own-check, review, demo — or baseline-fails, or the
//   name of a function the item's own checks.mjs exports.
// Prints "OK <check>" as its last line and exits 0 only when every test of the check passed; otherwise one line per
// failing reason, then "FAIL <check>", exit 1. A wrong call prints "FAIL usage", exit 2. A thrown error is a failure.
// The item's folder holds:
//   base.json — `repository` (absolute, or relative to the item's folder), `base` (the commit the work started from),
//               `branch` (the branch the work is on, read at its last commit), `own-check` (optional, a list of words).
//   pins.json — one key per shared check used: `pins` [{ file, text, count, part?, after? }]; `kept` [{ file,
//               except? }]; `bounds` { files, words }; `review`: true; `demo` { brief, cases, output, allowed };
//               and for baseline-fails `alterations` [{ check, file, find, replace, in? }] and `fails-on-base` [check];
//               `not-checks` lists exports of checks.mjs that are no check.
//   checks.mjs — optional: named functions, each called with the tools (read, list, diffFiles, addedLines, unpack,
//               part, count, here, remoteHeads, base, pins, branch, tip, fail); it passed if it returns without
//               calling fail. A check on pushing or merging is written there, by the project. `demo-expected`
//               receives the tools and a case and returns the value expected for it.
//   review-findings.md — `commit: <the branch's last commit>`, `files: <path>, …`, `findings: <n>`, then each finding a
//               line opening `- F<n>`, under it one line `disposition: fixed — <text>` or `disposition: rejected — …`.
// A part is a heading line and its body, up to the next heading of the same or a higher level, read line by line.
// git runs only as `git -C <repository>` with reading verbs: show, ls-tree, diff, rev-parse, rev-list, archive,
// cat-file, merge-base, ls-remote. It never checks out, records, downloads or uploads; it reads and prints no
// credential. It writes only into folders it makes under the system's temporary folder, left behind; it deletes nothing.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SHARED = ['pins', 'kept', 'bounds', 'own-check', 'review', 'demo'];
const NO_REPO = 'this checker serves work kept in a git repository; base.json names none.';
const USAGE = 'usage: node check.mjs <check> --item-dir <item folder> | --selftest';
const MAX = 512 * 1024 * 1024;
let quiet = false;
const say = (line) => { if (!quiet) console.log(line); };

class Usage extends Error {}

// --- reading helpers ------------------------------------------------------------------------------------------------
const isFile = (p) => { try { return fs.statSync(p).isFile(); } catch { return false; } };
const isDir = (p) => { try { return fs.statSync(p).isDirectory(); } catch { return false; } };
const short = (s) => { const t = String(s).replace(/\s+/g, ' '); return t.length > 90 ? `${t.slice(0, 87)}...` : t; };
const tmp = (prefix) => fs.mkdtempSync(path.join(os.tmpdir(), prefix));
function walk(dir, at = '', out = []) {
  for (const e of fs.readdirSync(path.join(dir, at), { withFileTypes: true })) {
    const r = at ? `${at}/${e.name}` : e.name;
    if (e.isDirectory()) walk(dir, r, out);
    else if (e.isFile()) out.push(r);
  }
  return out;
}

function git(repo, args, buffer = false) {
  const r = spawnSync('git', ['-C', repo, ...args], { encoding: buffer ? 'buffer' : 'utf8', maxBuffer: MAX, timeout: 300000 });
  if (r.error) throw r.error;
  return r;
}
function must(repo, args) {
  const r = git(repo, args);
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${String(r.stderr || '').trim()}`);
  return r.stdout;
}
const sha = (repo, ref) => must(repo, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]).trim();

function unpackRef(repo, ref) {
  const d = tmp('roadwork-check-');
  const ar = git(repo, ['archive', '--format=tar', ref], true);
  if (ar.status !== 0) throw new Error(`git archive ${ref}: ${String(ar.stderr || '').trim()}`);
  const x = spawnSync('tar', ['-x', '-C', d], { input: ar.stdout, maxBuffer: MAX, timeout: 300000 });
  if (x.status !== 0) throw new Error(`tar could not unpack ${ref}: ${String(x.stderr || '').trim()}`);
  return d;
}
function copyDir(from) { const d = tmp('roadwork-check-'); fs.cpSync(from, d, { recursive: true }); return d; }
const BASE_TREES = new Map();
const baseTree = (ctx) => { const k = `${ctx.repo}\0${ctx.baseSha}`; if (!BASE_TREES.has(k)) BASE_TREES.set(k, unpackRef(ctx.repo, ctx.baseSha)); return BASE_TREES.get(k); };

// A part: the heading's line, matched trimmed, up to the next line that is a heading of the same or a higher level.
function span(L, heading) {
  const h = String(heading).trim();
  const i = L.findIndex((l) => l.trim() === h);
  if (i < 0) return null;
  const m = /^(#{1,6})\s/.exec(h);
  const re = new RegExp(`^#{1,${m ? m[1].length : 6}} `);
  let j = L.findIndex((l, k) => k > i && re.test(l));
  if (j < 0) j = L.length;
  return [i, j];
}
const part = (text, heading) => { if (text == null) return null; const L = String(text).split('\n'); const s = span(L, heading); return s ? L.slice(s[0], s[1]).join('\n') : null; };
const withoutPart = (text, heading) => { const L = text.split('\n'); const s = span(L, heading); return s ? [...L.slice(0, s[0]), ...L.slice(s[1])].join('\n') : null; };
const count = (text, needle) => (text == null || !needle ? 0 : String(text).split(needle).length - 1);
const canon = (v) => (Array.isArray(v) ? `[${v.map(canon).join(',')}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canon(v[k])}`).join(',')}}` : JSON.stringify(v));

// --- the context: where a check reads the branch from (git, or an unpacked and altered folder) and which item folder --
function readJson(dir, name) {
  const p = path.join(dir, name);
  if (!isFile(p)) return null;
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { throw new Error(`${name}: not JSON: ${e.message}`); }
}
function context(itemDir, opts = {}) {
  const base = readJson(itemDir, 'base.json');
  const anchor = opts.anchor || itemDir; // where a relative repository is resolved from
  const repo = base && typeof base.repository === 'string' && base.repository ? path.resolve(anchor, base.repository) : null;
  if (!repo || !isDir(repo) || git(repo, ['rev-parse', '--git-dir']).status !== 0) throw new Usage(NO_REPO);
  if (typeof base.base !== 'string' || !base.base) throw new Error('base.json: names no base');
  if (typeof base.branch !== 'string' || !base.branch) throw new Error('base.json: names no branch');
  const pins = readJson(itemDir, 'pins.json') || {};
  return { itemDir, anchor, repo, base, pins, baseSha: sha(repo, base.base), tip: opts.tip || sha(repo, base.branch), branch: base.branch, tree: opts.tree || null, memo: new Map() };
}
const fromTree = (ctx, ref) => ctx.tree !== null && (ref === ctx.tip || ref === ctx.branch);
function readAt(ctx, ref, p) {
  if (fromTree(ctx, ref)) { const f = path.join(ctx.tree, p); return isFile(f) ? fs.readFileSync(f, 'utf8') : null; }
  const k = `${ref}\0${p}`;
  if (!ctx.memo.has(k)) { const r = git(ctx.repo, ['show', `${ref}:${p}`]); ctx.memo.set(k, r.status === 0 ? r.stdout : null); }
  return ctx.memo.get(k);
}
const listAt = (ctx, ref) => (fromTree(ctx, ref) ? walk(ctx.tree).sort() : must(ctx.repo, ['ls-tree', '-r', '--name-only', '-z', ref]).split('\0').filter(Boolean));
const same = (a, b) => isFile(a) && isFile(b) && fs.readFileSync(a).equals(fs.readFileSync(b));
function diffFiles(ctx) {
  if (!ctx.tree) return must(ctx.repo, ['diff', '--no-renames', '--name-only', '-z', ctx.baseSha, ctx.tip]).split('\0').filter(Boolean);
  const b = baseTree(ctx);
  return [...new Set([...walk(b), ...walk(ctx.tree)])].filter((f) => !same(path.join(b, f), path.join(ctx.tree, f))).sort();
}
function addedLines(ctx) {
  const out = [];
  if (!ctx.tree) {
    let file = '';
    for (const l of must(ctx.repo, ['diff', '--no-renames', '--no-color', '--no-ext-diff', '--no-prefix', '-U0', ctx.baseSha, ctx.tip]).split('\n')) {
      if (l.startsWith('+++ ')) file = l.slice(4);
      else if (l.startsWith('+')) out.push({ file, line: l.slice(1) });
    }
    return out;
  }
  // shortcut: an altered copy's added lines are counted as a multiset (a line the base's file lacks once more), not by a
  // line diff; enough for the words of bounds, upgrade if a check comes to need the lines' places.
  const b = baseTree(ctx);
  for (const f of diffFiles(ctx)) {
    const left = new Map();
    for (const l of (isFile(path.join(b, f)) ? fs.readFileSync(path.join(b, f), 'utf8') : '').split('\n')) left.set(l, (left.get(l) || 0) + 1);
    for (const l of (isFile(path.join(ctx.tree, f)) ? fs.readFileSync(path.join(ctx.tree, f), 'utf8') : '').split('\n')) {
      if (left.get(l)) left.set(l, left.get(l) - 1); else out.push({ file: f, line: l });
    }
  }
  return out;
}
const unpackAt = (ctx, ref) => (fromTree(ctx, ref) ? copyDir(ctx.tree) : unpackRef(ctx.repo, ref));
function remoteHeads(ctx) {
  const r = git(ctx.repo, ['ls-remote', '--heads', 'origin']);
  if (r.status !== 0) throw new Error(`git ls-remote: ${String(r.stderr || '').trim()}`);
  return new Map(r.stdout.split('\n').filter(Boolean).map((l) => { const [h, ref] = l.split('\t'); return [ref.replace('refs/heads/', ''), h]; }));
}
const here = (ctx, name) => { const p = path.join(ctx.itemDir, name); return isFile(p) ? fs.readFileSync(p, 'utf8') : null; };

function tools(ctx, fails) {
  return {
    read: (ref, p) => readAt(ctx, ref, p),
    list: (ref) => listAt(ctx, ref),
    diffFiles: () => diffFiles(ctx),
    addedLines: () => addedLines(ctx),
    unpack: (ref) => unpackAt(ctx, ref),
    part, count,
    here: (name) => here(ctx, name),
    remoteHeads: () => remoteHeads(ctx),
    base: ctx.base, pins: ctx.pins, branch: ctx.branch, tip: ctx.tip,
    fail: (reason) => { fails.push(String(reason)); },
  };
}

// --- the six shared checks, each over the tools -----------------------------------------------------------------------
const PIN_KEYS = ['file', 'text', 'count', 'part', 'after'];
const KEPT_KEYS = ['file', 'except'];
function pins(t) {
  const list = t.pins.pins;
  if (!Array.isArray(list) || !list.length) return t.fail('pins.json: the key pins holds no entry');
  list.forEach((e, k) => {
    const at = `pins.json pins entry ${k + 1}`;
    const odd = e && typeof e === 'object' ? Object.keys(e).find((x) => !PIN_KEYS.includes(x)) : undefined;
    if (odd !== undefined) return t.fail(`${at}: holds the key "${odd}", none of ${PIN_KEYS.join(', ')}`);
    if (!e || typeof e.file !== 'string' || typeof e.text !== 'string' || !e.text || !Number.isInteger(e.count) || e.count < 0) return t.fail(`${at}: wants a file, a text and a whole count`);
    const text = t.read(t.tip, e.file);
    if (text === null) return t.fail(`${e.file}: missing at the branch's last commit (${at})`);
    const scope = e.part === undefined ? text : part(text, e.part);
    if (scope === null) return t.fail(`${e.file}: holds no part "${e.part}" (${at})`);
    const n = count(scope, e.text);
    if (n !== e.count) t.fail(`${e.file}: the text of ${at} stands ${n} time(s)${e.part ? ` under "${e.part}"` : ''}, wanted ${e.count}: "${short(e.text)}"`);
    if (e.after !== undefined) {
      const L = text.split('\n');
      const i = L.findIndex((l) => l.trim() === String(e.after).trim());
      const j = i < 0 ? -1 : L.findIndex((l, x) => x > i && l.trim() !== '');
      if (i < 0) t.fail(`${e.file}: holds no line "${short(e.after)}" (${at})`);
      else if (e.count > 0 && (j < 0 || !L.slice(j).join('\n').startsWith(e.text))) t.fail(`${e.file}: the text of ${at} is not the first line after "${short(e.after)}"`);
    }
  });
}
function kept(t) {
  const list = t.pins.kept;
  if (!Array.isArray(list) || !list.length) return t.fail('pins.json: the key kept holds no entry');
  list.forEach((e, k) => {
    const at = `pins.json kept entry ${k + 1}`;
    const odd = e && typeof e === 'object' ? Object.keys(e).find((x) => !KEPT_KEYS.includes(x)) : undefined;
    if (odd !== undefined) return t.fail(`${at}: holds the key "${odd}", none of ${KEPT_KEYS.join(', ')}`);
    if (!e || typeof e.file !== 'string' || (e.except !== undefined && !Array.isArray(e.except))) return t.fail(`${at}: wants a file and, where given, a list except`);
    let b = t.read(t.base.base, e.file), x = t.read(t.tip, e.file);
    if (b === null) return t.fail(`${e.file}: missing at the base (${at})`);
    if (x === null) return t.fail(`${e.file}: missing at the branch's last commit (${at})`);
    for (const h of e.except || []) {
      const pb = withoutPart(b, h), px = withoutPart(x, h);
      if (pb === null) return t.fail(`${e.file}: the base has no part "${h}" (${at})`);
      if (px === null) return t.fail(`${e.file}: no part "${h}" at the branch's last commit (${at})`);
      b = pb; x = px;
    }
    if (b !== x) {
      const B = b.split('\n'), X = x.split('\n'); let i = 0;
      while (i < B.length && i < X.length && B[i] === X[i]) i++;
      t.fail(`${e.file}: differs from the base${e.except && e.except.length ? ' outside its excepted parts' : ''}; first difference: "${short(X[i] ?? '(none)')}" against "${short(B[i] ?? '(none)')}"`);
    }
  });
}
function bounds(t) {
  const b = t.pins.bounds;
  if (!b || !Array.isArray(b.files) || (b.words !== undefined && !Array.isArray(b.words))) return t.fail('pins.json: bounds wants a list files and a list words');
  const files = t.diffFiles();
  if (!files.length) t.fail('the difference between base and branch holds no file');
  for (const f of files) if (!b.files.some((e) => (e.endsWith('/') ? f.startsWith(e) : f === e))) t.fail(`${f}: in the difference, and no entry of pins.json bounds.files names it`);
  const words = (b.words || []).filter(Boolean).map((w) => [w, String(w).toLowerCase()]);
  if (words.length) for (const a of t.addedLines()) for (const [w, lw] of words) if (a.line.toLowerCase().includes(lw)) t.fail(`${a.file}: an added line holds "${w}", a word of pins.json bounds.words: ${short(a.line.trim())}`);
}
function ownCheck(t) {
  const words = t.base['own-check'];
  if (!Array.isArray(words) || !words.length || words.some((w) => typeof w !== 'string')) return t.fail('base.json: own-check is no list of words');
  const d = t.unpack(t.tip);
  const r = spawnSync(words[0], words.slice(1), { cwd: d, encoding: 'utf8', maxBuffer: MAX, timeout: 1800000 });
  if (r.error) return t.fail(`own-check: "${words.join(' ')}" did not run: ${r.error.message}`);
  if (r.status !== 0) {
    const tail = `${r.stdout || ''}\n${r.stderr || ''}`.trim().split('\n').slice(-3).join(' | ');
    t.fail(`own-check: "${words.join(' ')}" exited ${r.status ?? r.signal} in an unpacked copy of ${t.tip.slice(0, 12)}, ${d}: ${tail}`);
  }
}
function review(t) {
  const text = t.here('review-findings.md');
  if (text === null) return t.fail('review-findings.md: missing');
  const L = text.split('\n');
  const c = L.map((l) => /^commit: ([0-9a-f]{40})\s*$/.exec(l)).filter(Boolean);
  if (c.length !== 1 || c[0][1] !== t.tip) t.fail(`review-findings.md: its commit line does not name the branch's last commit ${t.tip}`);
  const fl = L.filter((l) => l.startsWith('files: '));
  const named = fl.length === 1 ? fl[0].slice(7).split(',').map((s) => s.trim().replace(/`/g, '')) : [];
  if (fl.length !== 1) t.fail('review-findings.md: wants one "files:" line');
  const diff = t.diffFiles();
  if (!diff.length) t.fail('the difference between base and branch holds no file');
  for (const f of diff) if (fl.length === 1 && !named.includes(f)) t.fail(`review-findings.md: the files line does not name ${f}`);
  const n = L.map((l) => /^findings: (\d+)\s*$/.exec(l)).filter(Boolean);
  if (n.length !== 1) return t.fail('review-findings.md: wants one "findings: <n>" line');
  const idx = L.map((l, i) => (/^- F\d+\b/.test(l) ? i : -1)).filter((i) => i >= 0);
  if (idx.length !== Number(n[0][1])) t.fail(`review-findings.md: ${idx.length} finding(s) listed, the count line says ${n[0][1]}`);
  idx.forEach((at, k) => {
    if (!new RegExp(`^- F${k + 1}\\b`).test(L[at])) t.fail(`review-findings.md: finding ${k + 1} is not numbered F${k + 1}`);
    const d = L.slice(at + 1, k + 1 < idx.length ? idx[k + 1] : L.length).filter((l) => /^\s*disposition: /.test(l));
    if (d.length !== 1 || !/^\s*disposition: (fixed|rejected) — \S/.test(d[0])) t.fail(`review-findings.md: F${k + 1} wants exactly one disposition line, fixed or rejected, with its text`);
  });
}
async function demo(t, own) {
  const d = t.pins.demo;
  if (!d || ['brief', 'cases', 'output'].some((k) => typeof d[k] !== 'string') || !Array.isArray(d.allowed)) return t.fail('pins.json: demo wants brief, cases, output and a list allowed');
  const expected = isOwn('demo-expected', own) ? own['demo-expected'] : undefined;
  if (typeof expected !== 'function') t.fail('checks.mjs: no own check demo-expected; a demonstration needs its own measure');
  const brief = t.here(d.brief), casesText = t.here(d.cases), outText = t.here(d.output);
  if (brief === null) t.fail(`${d.brief}: missing`);
  else {
    const names = brief.match(/[A-Za-z0-9_./-]+\.(?:md|json|mjs|js)\b/g) || [];
    for (const a of d.allowed) if (!names.some((m) => m === a || path.basename(m) === a)) t.fail(`${d.brief}: does not name ${a}`);
    for (const m of names) if (!d.allowed.includes(m) && !d.allowed.includes(path.basename(m))) t.fail(`${d.brief}: names ${m}, a file not in pins.json demo.allowed`);
  }
  let cases = null, out = null;
  if (casesText === null) t.fail(`${d.cases}: missing`);
  else { try { cases = JSON.parse(casesText).cases; } catch { t.fail(`${d.cases}: not JSON`); } }
  if (Array.isArray(cases) && !cases.length) { t.fail(`${d.cases}: holds no case`); cases = null; }
  if (cases !== null && (!Array.isArray(cases) || cases.some((c) => !c || typeof c.id !== 'string'))) { t.fail(`${d.cases}: wants a list cases, each with an id`); cases = null; }
  if (outText === null) t.fail(`${d.output}: missing`);
  else { try { out = JSON.parse(outText); } catch { t.fail(`${d.output}: not JSON`); } }
  if (out !== null && (typeof out !== 'object' || Array.isArray(out))) { t.fail(`${d.output}: not one object keyed by case id`); out = null; }
  if (cases === null || out === null) return;
  const ids = cases.map((c) => c.id);
  for (const id of Object.keys(out)) if (!ids.includes(id)) t.fail(`${d.output}: ${id} is no case`);
  for (const c of cases) {
    if (!Object.hasOwn(out, c.id)) { t.fail(`${d.output}: no entry for the case ${c.id}`); continue; }
    if (typeof expected !== 'function') continue;
    const want = await expected(t, c);
    if (canon(want) !== canon(out[c.id])) t.fail(`${d.output}: the case ${c.id} holds ${short(JSON.stringify(out[c.id]))}; demo-expected gives ${short(JSON.stringify(want))}`);
  }
}
const CHECKS = { pins, kept, bounds, 'own-check': ownCheck, review, demo };

// --- the item's own checks, the checks it uses, and baseline-fails ------------------------------------------------------
async function loadOwn(itemDir) {
  const p = path.join(itemDir, 'checks.mjs');
  if (!isFile(p)) return {};
  const m = await import(pathToFileURL(p).href);
  for (const name of Object.keys(m)) if (SHARED.includes(name) || name === 'baseline-fails') throw new Usage(`checks.mjs exports "${name}", a name of the shared checker's own checks; the checker refuses it`);
  return m;
}
const isOwn = (name, own) => name !== 'default' && Object.hasOwn(own, name) && typeof own[name] === 'function';
const knows = (name, own) => SHARED.includes(name) || name === 'baseline-fails' || isOwn(name, own);
function usedChecks(ctx, own) {
  const p = ctx.pins;
  const used = SHARED.filter((c) => (c === 'own-check' ? ctx.base['own-check'] !== undefined : c === 'review' ? p.review === true : p[c] !== undefined));
  const not = Array.isArray(p['not-checks']) ? p['not-checks'] : [];
  return [...used, ...Object.keys(own).filter((n) => isOwn(n, own) && !not.includes(n))];
}
async function runCheck(name, ctx, own) {
  const fails = [];
  const t = tools(ctx, fails);
  try {
    if (name === 'baseline-fails') await baselineFails(t, ctx, own);
    else if (Object.hasOwn(CHECKS, name)) await CHECKS[name](t, own);
    else if (isOwn(name, own)) await own[name](t);
    else throw new Usage(`no check ${name}`);
  } catch (e) {
    if (e instanceof Usage && fails.length === 0 && name !== 'baseline-fails') throw e;
    fails.push(`error: ${e.message}`);
  }
  return fails;
}
// Each alteration runs its check on copies — the branch's last commit unpacked, the item's folder copied — through the
// same code as a real run; a failing reason must name the altered file. Each fails-on-base check runs with the base as tip.
async function baselineFails(t, ctx, own) {
  const alts = t.pins.alterations === undefined ? [] : t.pins.alterations;
  const onBase = t.pins['fails-on-base'] === undefined ? [] : t.pins['fails-on-base'];
  if (!Array.isArray(alts) || !Array.isArray(onBase)) return t.fail('pins.json: alterations and fails-on-base are lists');
  for (const c of usedChecks(ctx, own)) if (!alts.some((a) => a && a.check === c) && !onBase.includes(c)) t.fail(`${c}: neither an alteration nor a fails-on-base entry of pins.json shows it failing`);
  for (const [k, a] of alts.entries()) {
    const at = `pins.json alteration ${k + 1} (${a && a.check} on ${a && a.file})`;
    if (!a || ['check', 'file', 'find', 'replace'].some((x) => typeof a[x] !== 'string') || !a.find) { t.fail(`${at}: wants check, file, find and replace`); continue; }
    if (a.check === 'baseline-fails' || !knows(a.check, own)) { t.fail(`${at}: names no check the item can use`); continue; }
    let reasons;
    try {
      const tree = ctx.tree ? copyDir(ctx.tree) : unpackRef(ctx.repo, ctx.tip);
      const item = copyDir(ctx.itemDir);
      const target = path.join(a.in === 'item' ? item : tree, a.file);
      const before = isFile(target) ? fs.readFileSync(target, 'utf8') : null;
      if (before === null || !before.includes(a.find)) { t.fail(`${at}: its find is not found in ${a.file}, so nothing was altered`); continue; }
      fs.writeFileSync(target, before.replace(a.find, () => a.replace));
      const ctx2 = context(item, { anchor: ctx.anchor, tree, tip: ctx.tip });
      reasons = await runCheck(a.check, ctx2, await loadOwn(item));
    } catch (e) { reasons = [`error: ${e.message}`]; }
    // A reason opening "error: " is a thrown error: the check never ran, so it never counts as the check shown failing.
    const real = reasons.filter((r) => !r.startsWith('error: '));
    const names = real.find((r) => r.includes(a.file) || (a.in === 'item' && r.includes(path.basename(a.file))));
    if (!reasons.length) t.fail(`${at}: the check passes on the altered copy, so it is not shown failing`);
    else if (!real.length) t.fail(`${at}: the check did not run on the altered copy: ${short(reasons[0])}`);
    else if (!names) t.fail(`${at}: the check fails, but no reason names ${a.file}: ${short(reasons[0])}`);
    else say(`${at}: fails, as it must: ${short(names)}`);
  }
  for (const c of onBase) {
    if (c === 'baseline-fails' || !knows(c, own)) { t.fail(`pins.json fails-on-base ${c}: names no check the item can use`); continue; }
    const reasons = await runCheck(c, { ...ctx, tip: ctx.baseSha, tree: null, memo: new Map() }, own);
    if (!reasons.length) t.fail(`pins.json fails-on-base ${c}: the check passes with the base in the branch's place`);
    else if (reasons.every((r) => r.startsWith('error: '))) t.fail(`pins.json fails-on-base ${c}: the check did not run with the base in the branch's place: ${short(reasons[0])}`);
    else say(`fails-on-base ${c}: fails, as it must: ${short(reasons[0])}`);
  }
}

// --- the call -----------------------------------------------------------------------------------------------------------
async function main(argv) {
  if (argv.length === 1 && argv[0] === '--selftest') return selftest();
  let name = null, itemDir = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--item-dir' && i + 1 < argv.length && itemDir === null) itemDir = argv[++i];
    else if (!argv[i].startsWith('-') && name === null) name = argv[i];
    else throw new Usage(USAGE);
  }
  if (name === null || itemDir === null) throw new Usage(USAGE);
  const dir = path.resolve(itemDir);
  if (!isDir(dir)) throw new Usage(`--item-dir: ${itemDir} is no folder`);
  let ctx, own;
  try { ctx = context(dir); own = await loadOwn(dir); } catch (e) { if (e instanceof Usage) throw e; return report(name, [`error: ${e.message}`]); }
  if (!knows(name, own)) throw new Usage(`no check ${name}: the checks are ${[...SHARED, 'baseline-fails'].join(', ')} and the exports of the item's checks.mjs\n${USAGE}`);
  return report(name, await runCheck(name, ctx, own));
}
function report(name, fails) {
  for (const f of fails) console.log(f);
  console.log(fails.length ? `FAIL ${name}` : `OK ${name}`);
  process.exitCode = fails.length ? 1 : 0;
}

// selftest:start
// --selftest: a throwaway git repository and made-up item folders under the system's temporary folder; each of the six
// checks passing on a sound tree and failing on a wrong one, a check from data alone, an own check with the tools, and
// baseline-fails passing and failing. Prints one "ok <case>" per case, then "OK selftest"; a failed case prints its
// reason and "FAIL selftest", exit 1.
async function selftest() {
  quiet = true;
  const ok = (cond, name, detail) => { if (!cond) throw new Error(`${name}${detail === undefined ? '' : `: ${short(JSON.stringify(detail))}`}`); console.log(`ok ${name}`); };
  const sg = (cwd, args) => {
    const r = spawnSync('git', ['-c', 'user.name=Selftest', '-c', 'user.email=selftest@example.org', '-c', 'commit.gpgsign=false', '-c', 'init.defaultBranch=main', ...args], { cwd, encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
    return r.stdout.trim();
  };
  const put = (dir, files) => { for (const [f, t] of Object.entries(files)) { if (t === null) continue; const p = path.join(dir, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); } };
  try {
    const repo = tmp('check-selftest-repo-');
    const GUIDE = '# Guide\n\n## One\n\nLine one.\n\n## Two\n\nLine two.\n';
    const TEST = "import { readFileSync } from 'node:fs';\nif (!readFileSync('docs/guide.md', 'utf8').includes('Line one.')) { console.log('docs/guide.md lost its line one'); process.exit(1); }\nconsole.log('fine');\n";
    sg(repo, ['init', '-q']);
    put(repo, { 'docs/guide.md': GUIDE, 'test.mjs': TEST });
    sg(repo, ['add', '-A']); sg(repo, ['commit', '-q', '-m', 'base']);
    const base = sg(repo, ['rev-parse', 'HEAD']);
    sg(repo, ['checkout', '-q', '-b', 'work']);
    put(repo, { 'docs/guide.md': `${GUIDE}\nPinned line.\n`, 'docs/new.md': 'A new page.\n' });
    sg(repo, ['add', '-A']); sg(repo, ['commit', '-q', '-m', 'work']);
    const tip = sg(repo, ['rev-parse', 'HEAD']);
    sg(repo, ['checkout', '-q', '-b', 'wrong']);
    put(repo, { 'docs/guide.md': GUIDE.replace('Line one.', 'Line 1.'), 'extra.txt': 'a corp-secret here\n' });
    sg(repo, ['add', '-A']); sg(repo, ['commit', '-q', '-m', 'wrong']);
    sg(repo, ['checkout', '-q', 'work']);

    const CHECKS_MJS = [
      "export async function title({ read, tip, part, count, here, list, diffFiles, fail }) {",
      "  if (count(part(read(tip, 'docs/guide.md'), '## Two'), 'Pinned line.') !== 1) fail('docs/guide.md: no pinned line under \"## Two\"');",
      "  if (here('demo-cases.json') === null) fail('demo-cases.json: missing');",
      "  if (!list(tip).includes('docs/guide.md') || !diffFiles().includes('docs/guide.md')) fail('docs/guide.md: not read');",
      '}',
      'const demoExpected = (tools, c) => c.n * c.n;',
      "export { demoExpected as 'demo-expected' };",
      '',
    ].join('\n');
    const PINS = {
      pins: [{ file: 'docs/guide.md', text: 'Pinned line.', count: 1, part: '## Two', after: 'Line two.' }, { file: 'docs/guide.md', text: 'Gone line.', count: 0 }],
      kept: [{ file: 'docs/guide.md', except: ['## Two'] }, { file: 'test.mjs' }],
      bounds: { files: ['docs/', 'test.mjs'], words: ['corp-secret'] },
      review: true,
      demo: { brief: 'demo-brief.md', cases: 'demo-cases.json', output: 'demo-output.json', allowed: ['demo-cases.json', 'demo-output.json'] },
      'not-checks': ['demo-expected'],
      alterations: [
        { check: 'pins', file: 'docs/guide.md', find: 'Pinned line.', replace: 'Pinned lime.' },
        { check: 'kept', file: 'docs/guide.md', find: 'Line one.', replace: 'Line 1.' },
        { check: 'bounds', file: 'test.mjs', find: "console.log('fine');", replace: "console.log('corp-secret');" },
        { check: 'own-check', file: 'docs/guide.md', find: 'Line one.', replace: 'Line 1.' },
        { check: 'review', in: 'item', file: 'review-findings.md', find: 'findings: 1', replace: 'findings: 2' },
        { check: 'demo', in: 'item', file: 'demo-output.json', find: '9', replace: '8' },
        { check: 'title', file: 'docs/guide.md', find: 'Pinned line.', replace: 'Pinned lime.' },
      ],
      'fails-on-base': ['pins'],
    };
    const item = ({ branch = 'work', pins = {}, files = {} } = {}) => {
      const d = tmp('check-selftest-item-');
      put(d, {
        'base.json': JSON.stringify({ repository: repo, base, branch, 'own-check': [process.execPath, 'test.mjs'] }),
        'pins.json': JSON.stringify({ ...PINS, ...pins }),
        'checks.mjs': CHECKS_MJS,
        'demo-brief.md': 'Read demo-cases.json; write demo-output.json.\n',
        'demo-cases.json': JSON.stringify({ cases: [{ id: 'a', n: 2 }, { id: 'b', n: 3 }] }),
        'demo-output.json': JSON.stringify({ a: 4, b: 9 }),
        'review-findings.md': `commit: ${tip}\nfiles: docs/guide.md, docs/new.md\nfindings: 1\n- F1 a made-up finding\n  disposition: rejected — a made-up reason\n`,
        ...files,
      });
      return d;
    };
    const run = async (name, dir) => runCheck(name, context(dir), await loadOwn(dir));
    const sound = item(), wrong = item({ branch: 'wrong' }), wrongDemo = item({ files: { 'demo-output.json': JSON.stringify({ a: 4, b: 8 }) } });
    const names = {
      pins: ['docs/guide.md: the text of pins.json pins entry 1 stands 0 time(s)', 'is not the first line after "Line two."'],
      kept: ['docs/guide.md: differs from the base outside its excepted parts'],
      bounds: ['extra.txt: in the difference, and no entry', 'extra.txt: an added line holds "corp-secret"'],
      'own-check': ['docs/guide.md lost its line one'],
      review: ['review-findings.md: its commit line', 'review-findings.md: the files line does not name extra.txt'],
      demo: ['demo-output.json: the case b holds 8; demo-expected gives 9'],
    };
    for (const c of SHARED) {
      const good = await run(c, sound);
      ok(good.length === 0, `${c} passes`, good);
      const bad = await run(c, c === 'demo' ? wrongDemo : wrong);
      ok(names[c].every((n) => bad.some((r) => r.includes(n))), `${c} fails`, bad);
    }
    const bare = item({ files: { 'checks.mjs': null } });
    fs.writeFileSync(path.join(bare, 'pins.json'), JSON.stringify({ pins: PINS.pins }));
    const own0 = await loadOwn(bare);
    const alone = await runCheck('pins', context(bare), own0);
    ok(alone.length === 0 && Object.keys(own0).length === 0 && usedChecks(context(bare), own0).join() === 'pins,own-check', 'data alone', alone);
    const t1 = await run('title', sound), t2 = await run('title', wrong);
    ok(t1.length === 0 && t2.length === 1 && t2[0].includes('docs/guide.md'), 'own check with tools', [t1, t2]);
    const bf = await run('baseline-fails', sound);
    ok(bf.length === 0, 'baseline-fails passes', bf);
    const noAlt = await run('baseline-fails', item({ pins: { alterations: PINS.alterations.filter((a) => a.check !== 'kept') } }));
    ok(noAlt.length === 1 && noAlt[0].startsWith('kept: neither'), 'baseline-fails fails: no alteration', noAlt);
    const notFound = await run('baseline-fails', item({ pins: { alterations: [...PINS.alterations, { check: 'pins', file: 'docs/guide.md', find: 'No such text', replace: 'x' }] } }));
    ok(notFound.length === 1 && notFound[0].includes('its find is not found'), 'baseline-fails fails: find not found', notFound);
    const passes = await run('baseline-fails', item({ pins: { alterations: [...PINS.alterations, { check: 'pins', file: 'docs/new.md', find: 'A new page.', replace: 'x' }] } }));
    ok(passes.length === 1 && passes[0].includes('the check passes on the altered copy'), 'baseline-fails fails: the check passes on the copy', passes);
    const other = await run('baseline-fails', item({ pins: { alterations: [...PINS.alterations, { check: 'kept', in: 'item', file: 'pins.json', find: '"except":["## Two"]', replace: '"except":[]' }] } }));
    ok(other.length === 1 && other[0].includes('no reason names pins.json'), 'baseline-fails fails: a reason for another cause', other);
    const fails = async (name, dir, check, wants) => { const r = await run(check, dir); ok(wants.every((w) => r.some((x) => x.includes(w))), name, r); };
    await fails('pins fails: part not found', item({ pins: { pins: [{ file: 'docs/guide.md', text: 'Pinned line.', count: 0, part: '## Three' }, { file: 'docs/guide.md', text: 'Gone line.', count: 0, after: 'No such line.' }] } }), 'pins', ['docs/guide.md: holds no part "## Three"', 'docs/guide.md: holds no line "No such line."']);
    await fails('pins fails: unknown key', item({ pins: { pins: [{ file: 'docs/guide.md', text: 'Pinned line.', count: 1, parts: '## Two' }] } }), 'pins', ['pins.json pins entry 1: holds the key "parts"']);
    await fails('kept fails: unknown key', item({ pins: { kept: [{ file: 'test.mjs', excepts: ['## Two'] }] } }), 'kept', ['pins.json kept entry 1: holds the key "excepts"']);
    await fails('demo fails: no cases', item({ files: { 'demo-cases.json': JSON.stringify({ cases: [] }), 'demo-output.json': '{}' } }), 'demo', ['demo-cases.json: holds no case']);
    await fails('demo fails: brief names another file', item({ files: { 'demo-brief.md': 'Read demo-cases.json and spec.md; write demo-output.json.\n' } }), 'demo', ['demo-brief.md: names spec.md']);
    await fails('demo fails: brief lacks an allowed file', item({ files: { 'demo-brief.md': 'Read demo-cases.json.\n' } }), 'demo', ['demo-brief.md: does not name demo-output.json']);
    await fails('demo fails: no demo-expected', item({ files: { 'checks.mjs': CHECKS_MJS.split('\nconst demoExpected')[0] + '\n' } }), 'demo', ['checks.mjs: no own check demo-expected']);
    await fails('review fails: two dispositions', item({ files: { 'review-findings.md': `commit: ${tip}\nfiles: docs/guide.md, docs/new.md\nfindings: 1\n- F1 a made-up finding\n  disposition: rejected — a reason\n  disposition: fixed — a fix\n` } }), 'review', ['review-findings.md: F1 wants exactly one disposition line']);
    await fails('review fails: numbering', item({ files: { 'review-findings.md': `commit: ${tip}\nfiles: docs/guide.md, docs/new.md\nfindings: 2\n- F1 one\n  disposition: rejected — a reason\n- F3 two\n  disposition: fixed — a fix\n` } }), 'review', ['review-findings.md: finding 2 is not numbered F2']);
    await fails('baseline-fails fails: fails-on-base passes', item({ pins: { 'fails-on-base': ['pins', 'kept'] } }), 'baseline-fails', ['pins.json fails-on-base kept: the check passes with the base']);
    await fails('baseline-fails fails: the check did not run', item({ pins: { alterations: [...PINS.alterations, { check: 'pins', in: 'item', file: 'pins.json', find: '"count":0}', replace: '"count":0,}' }] } }), 'baseline-fails', ['the check did not run on the altered copy: error: pins.json: not JSON']);
    const self = fileURLToPath(import.meta.url);
    const call = (dir, check = 'pins') => spawnSync(process.execPath, [self, check, '--item-dir', dir], { encoding: 'utf8', cwd: os.tmpdir() });
    const empty = tmp('check-selftest-empty-');
    const notRepo = tmp('check-selftest-norepo-');
    put(notRepo, { 'base.json': JSON.stringify({ repository: empty, base: 'main', branch: 'main' }) });
    const r1 = call(empty), r2 = call(notRepo);
    ok([r1, r2].every((r) => r.status === 2 && r.stdout === `${NO_REPO}\nFAIL usage\n`), 'refusal: no repository', [r1.stdout, r2.stdout]);
    const r3 = call(item({ files: { 'checks.mjs': 'export function pins() {}\n' } }));
    ok(r3.status === 2 && r3.stdout.trim().endsWith('FAIL usage') && r3.stdout.includes('"pins"'), 'refusal: a shared name exported', r3.stdout);
    const r4 = call(sound, 'no-such-check');
    ok(r4.status === 2 && r4.stdout.trim().endsWith('FAIL usage'), 'refusal: no such check', r4.stdout);
    const r7 = call(bare, 'constructor'), r8 = call(bare, 'toString');
    ok([r7, r8].every((r) => r.status === 2 && r.stdout.trim().endsWith('FAIL usage')), 'refusal: a built-in name', [r7.stdout, r8.stdout]);
    const r5 = call(sound, 'pins'), r6 = call(wrong, 'pins');
    ok(r5.status === 0 && r5.stdout === 'OK pins\n' && r6.status === 1 && r6.stdout.trim().endsWith('FAIL pins'), 'the call: exit codes and last lines', [r5.stdout, r6.stdout]);
  } catch (e) {
    console.log(`FAIL selftest: ${e.message}`);
    process.exitCode = 1;
    return;
  }
  console.log('OK selftest');
  process.exitCode = 0;
}
// selftest:end

main(process.argv.slice(2)).catch((e) => {
  if (e instanceof Usage) { console.log(e.message); console.log('FAIL usage'); process.exitCode = 2; return; }
  console.log(`error: ${e.message}`); console.log('FAIL'); process.exitCode = 1;
});
