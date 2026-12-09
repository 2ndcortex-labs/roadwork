#!/usr/bin/env node
// roadwork-config — settings.mjs: the settings' schema and the one shared reading of them, called by config.mjs and externality.mjs.
// The reading takes the settings file's values and those of the environment key ROADWORK_CONFIG, one JSON object under the file's
// own key names: per setting, the file's non-empty value; else the key's non-empty value that passes the schema's check; else empty.
// The key is read once per run, here alone, and never printed; its fault lines name a key, never a value. Absent or empty, the
// file alone is read, as before the key. Usage: node settings.mjs --selftest (prints "OK selftest", exit 0; or "FAIL selftest: <what>", exit 1).
import { existsSync, readFileSync, statSync, realpathSync, mkdtempSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve, relative, isAbsolute, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

export const KEY = 'ROADWORK_CONFIG';
const RAW = process.env[KEY];
// Whether the key holds text this run; its text stays here.
export const keyHoldsText = () => Boolean(RAW);
export function fail(msg) { process.stderr.write(msg + '\n'); process.exit(1); }

const isHttps = (v) => { try { return new URL(v).protocol === 'https:'; } catch { return false; } };
const nonEmpty = (v) => v.length > 0;
export const isDirUnder = (p) => existsSync(p) && statSync(p).isDirectory();
export const isEmpty = (v) => v == null || v === '' || (Array.isArray(v) && v.length === 0);
// A list key's folder entries, pure, shared by set and the key: each resolved against the root, normalised root-relative; the first
// fault — an entry escaping the root, the root itself (`.`) where the key does not admit it (allowRoot), no folder, a repeat — as
// { fault }, set's own message; else { entries }.
export function folderEntries(key, paths, root, allowRoot) {
  const out = [];
  for (const p of paths) {
    const abs = resolve(root, p);
    const rel = relative(root, abs);
    if ((rel === '' && !allowRoot) || rel.startsWith('..') || isAbsolute(rel)) return { fault: `${key} refused: ${p} escapes the project's root ${root}` };
    if (!isDirUnder(abs)) return { fault: `${key} refused: ${p} is not an existing folder under the project's root ${root}` };
    const norm = rel === '' ? '.' : rel.split(sep).join('/');
    if (out.includes(norm)) return { fault: `${key} refused: ${norm} repeated` };
    out.push(norm);
  }
  return { entries: out };
}

// Every key is optional and each meaning is one sentence saying what reads the key and why it exists.
export const SCHEMA = [];
// The five externality keys, the settings of the two generic calls of the rule's section "Externalities and their notices"
// (a notice of an entry opened or cleared, a read of entries' state): two public URL keys, printed in the clear; two secret
// token keys, the credential each address wants, sent as `Authorization: Bearer <token>` when set, masked in every reply;
// one public URL key, the third party's address the notice carries.
// One address only: a URL parser takes `https://a,https://b` and drops a newline, so a comma or whitespace is refused first.
const isOneHttps = (v) => !/[\s,]/.test(v) && isHttps(v);
SCHEMA.push({ key: 'notify-url', meaning: "the address the notice of an externality entry opened or cleared is posted to, read by `scripts/externality.mjs`, and by the guidebook skill's `scripts/guidebooks.mjs` for its scan, which sends nothing, so that a project may be told of every wait outside it, optional (empty means no notice, never asked for by the empty-keys prompt), a public address with no credential in it, printed in the clear and set by `/roadwork-config notify-url <value>` or by a route of §2", shape: 'an https:// URL', secret: false, optional: true, valid: isHttps });
SCHEMA.push({ key: 'status-url', meaning: "the address an item's externalities' state is read from for the make, the inventory and the archive, read by `scripts/externality.mjs`, and by the guidebook skill's `scripts/guidebooks.mjs` for its scan, which sends nothing, so that the state need not be asked of the Operator, optional (empty means the Operator is asked, never asked for by the empty-keys prompt), a public address as `notify-url` is, set by the same routes", shape: 'an https:// URL', secret: false, optional: true, valid: isHttps });
SCHEMA.push({ key: 'notify-token', meaning: "the credential `notify-url` wants, sent as `Authorization: Bearer <token>` on the notice when set and omitted when empty, read by `scripts/externality.mjs` alone so that the address need carry no credential, optional (never asked for by the empty-keys prompt), a secret masked in every reply and set by a route of §2", shape: 'a non-empty string', secret: true, optional: true, valid: nonEmpty });
SCHEMA.push({ key: 'status-token', meaning: "the credential `status-url` wants, sent as `Authorization: Bearer <token>` on the status read when set and omitted when empty, read by `scripts/externality.mjs` alone so that the address need carry no credential, optional (never asked for by the empty-keys prompt), a secret masked in every reply and set by a route of §2", shape: 'a non-empty string', secret: true, optional: true, valid: nonEmpty });
SCHEMA.push({ key: '3rdparty-notice-url', meaning: "the third party's address, carried in the notice as its field `3rdparty-notice-url` so that the receiving service may pass each notice, opened and cleared, on to it, read by `scripts/externality.mjs`, which posts nothing to it, and by the guidebook skill's `scripts/guidebooks.mjs` for its scan, which sends nothing, optional (empty means the field is left out, never asked for by the empty-keys prompt), a public address with no credential in it, printed in the clear and set by `/roadwork-config 3rdparty-notice-url <value>` or by a route of §2", shape: 'one https:// URL, no comma or whitespace', secret: false, optional: true, valid: isOneHttps });
// A list key, optional: the project's standards folders, relative to the project's root, each an existing folder under it.
SCHEMA.push({ key: 'standards-folders', meaning: "the project's standards folders in its own structure (coding standards, brand, styling and the like, in the order given), read by the specplan and intentify skills so that a spec and an intent are written to the project's own standards, set with `/roadwork-config`, or by hand, optional and empty where a project keeps none", shape: "a list of folder paths relative to the project's root, each an existing folder under it", secret: false, list: true, optional: true, valid: (entries, root) => !folderEntries('standards-folders', entries, root, false).fault });
// The store of guidebook templates, optional: one folder's absolute path or one repository's address. Shape only — no folder
// is looked for, no host asked; refused: a relative path, a list (a comma or a newline), a leading `-`, a credential before the host.
const isTemplateStore = (v) => {
  if (/[,\n\r]/.test(v) || v.startsWith('-')) return false;
  if (v.startsWith('/')) return true;
  if (/^git@[^\s/:@-][^\s/:@]*:\S+$/.test(v)) return true;
  let u; try { u = new URL(v); } catch { return false; }
  if (u.protocol === 'file:') return true;
  if (!u.hostname || u.hostname.startsWith('-') || u.password) return false;
  return u.protocol === 'ssh:' || (u.protocol === 'https:' && !u.username);
};
SCHEMA.push({ key: 'guidebook-templates', meaning: "the store of guidebook templates, one folder's absolute path or one repository's address, read by the guidebook skill's two scripts, `scripts/templates.mjs` and `scripts/guidebooks.mjs`, so that a project makes a guidebook of its own from an organization's template, optional (empty means no store, never asked for by the empty-keys prompt), printed in the clear as the two address keys are and set by `/roadwork-config guidebook-templates <value>`", shape: 'an absolute folder path starting with `/`, or a repository address `https://…`, `ssh://…`, `git@<host>:<path>` or `file://…`; one value, no password or token before the host', secret: false, optional: true, valid: isTemplateStore });
// The sub-agent group, optional: the model family each sub-agent type runs on — a family name the dispatching host resolves (any vendor), never a release;
// unset reads as the default named in each meaning. Shape only: one token, no spaces, no separated version suffix (`sonnet-5-5`, `gpt-5.1` refused; `o3` admitted); whether the host serves the family is the skill's check at dispatch.
const isFamily = (v) => /^\S+$/.test(v) && !/[-._]\d+([-._]\d+)*$/.test(v);
for (const [type, dflt, what] of [
  ['reader', 'sonnet', 'a fresh reader of a document against one question (the verification rounds, the audit, the sanity checks)'],
  ['finder', 'haiku', "a fact lookup for the dispatcher (a file, a record of the project's history, a config value, what another item says), returned with its source by path"],
  ['explorer', 'sonnet', 'local file discovery across the project'],
  ['researcher', 'sonnet', 'outside documents and facts, compared and summarised'],
  ['builder', 'opus', 'a deliverable built under a ledger (the make, a cohort member)'],
  ['reviewer', 'opus', 'a finished change checked against its brief'],
]) SCHEMA.push({ key: `subagent-${type}`, meaning: `the model family the ${type} sub-agent runs on — ${what} — read by every skill's sub-agent dispatch as the one place a project names a model family per sub-agent type, a family name the dispatching host resolves (Anthropic's or another vendor's, the newest release of that family the host offers assumed), optional, unset reading as ${dflt}, never asked for by the empty-keys prompt`, shape: 'a model family name the host resolves; one token, no spaces, no dashed or dotted version number', secret: false, valid: isFamily, optional: true });
// The model cue's keys, optional, no default: the model family the Operator ties to each rating level, and the project's re-ratings of tasks.
for (const level of ['heavy', 'some', 'routine']) SCHEMA.push({ key: `model-${level}`, meaning: `the model family the Operator ties to the rating level ${level}, read by the session agent for the model cue of the rule's section "Offers", so that a hand-back may say which model suits a next step rated ${level} and whether the running model is of that level, optional, empty tying no model to the level, never asked for by the empty-keys prompt`, shape: 'a model family name; one token, no spaces, no dashed or dotted version number', secret: false, valid: isFamily, optional: true });
// A list key whose entries are not folders: each `<name>=<level>`; the name is never checked against the skills.
const isRating = (e) => /^[a-z0-9-]+=(heavy|some|routine)$/.test(e);
// The ratings' first fault, pure, shared by set and the key: an entry not <name>=<level>, or a name rated twice; null where none.
const ratingFault = (key, entries) => {
  const bad = entries.find((e) => !isRating(e));
  if (bad !== undefined) return `${key} refused: ${bad} is not <name>=<level>, the name lower-case letters, digits and hyphens, the level heavy, some or routine`;
  const names = entries.map((e) => e.split('=')[0]);
  const twice = names.find((n, i) => names.indexOf(n) !== i);
  return twice ? `${key} refused: ${twice} rated twice` : null;
};
const ratingEntries = (key, entries) => { const f = ratingFault(key, entries); if (f) fail(f); return entries; };
SCHEMA.push({ key: 'task-ratings', meaning: "the project's re-ratings of tasks, each entry `<skill>=<level>`, read by the session agent for the model cue and each offer's judgement level of the rule's section \"Offers\", and by the inventory skill's script for the levels on the inventory page, so that a task's rating for this project may differ from its starting rating, set with `/roadwork-config`, optional, empty re-rating nothing, never asked for by the empty-keys prompt", shape: 'a list of `<name>=<level>` entries, the name lower-case letters, digits and hyphens, the level `heavy`, `some` or `routine`', secret: false, list: true, optional: true, valid: (entries) => Array.isArray(entries) && !ratingFault('task-ratings', entries), entries: ratingEntries });
SCHEMA.push({ key: 'review-mode', meaning: "how a hand-back shows a document a skill has already written, `file` naming it by its path and `chat` showing it in the reply, read by the session agent for the part \"The document before the offers\" of the rule's section \"Offers\", set with `/roadwork-config`, optional, unset reading as `file`, never asked for by the empty-keys prompt", shape: '`file` or `chat`', secret: false, optional: true, valid: (v) => v === 'file' || v === 'chat' });
// A renamed key's old name, read through while the new key is empty and the old holds a value; never written, never deleted.
export const OLD_KEYS = { 'subagent-researcher': 'subagent-research' };
export const readThrough = (obj, key) => {
  const old = OLD_KEYS[key];
  const v = old && isEmpty(obj[key]) ? obj[old] : undefined;
  return typeof v === 'string' && v ? { old, value: v, note: `(read from the old key ${old}; set it under the new name)` } : null;
};
// The project's place, two keys, optional, each set with the config skill or by hand: where the project's root is from the register (unset reads as
// the default in its meaning), and the list key `standards-folders` above.
SCHEMA.push({ key: 'project-root', meaning: "the project's root as a relative path from the register (`..` where the register sits at the root's `roadwork/`, one `..` more per folder deeper), read by the config script, the audit's dispatch and writing-check scripts and the make, intentify and audit skills' texts so that every path a skill resolves against the project's root starts from it, set with `/roadwork-config`, or by hand, optional, unset reading as `..`, never asked for by the empty-keys prompt", shape: 'a relative path of `..` steps: `..`, `../..` and so on', secret: false, optional: true, valid: (v) => /^\.\.(\/\.\.)*$/.test(v) });

// The settings file's object; a missing file reads as {} and is not written.
export function readSettingsFile(file) {
  if (!existsSync(file)) return {};
  let obj;
  try { obj = JSON.parse(readFileSync(file, 'utf8')); } catch { fail(`${file} is not valid JSON`); }
  if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) fail(`${file} is not a JSON object`);
  return obj;
}

// The settings as a run reads them, from the file's path and its object: values maps each key of the schema to { value, source },
// the source `file`, `key` or `none`, and `old` where the file's value is read through an old key name (from the file alone);
// faults holds the key's fault lines in its own order. `project-root` resolves first, so `standards-folders` is checked against it.
export function resolveSettings(file, obj, raw = RAW) {
  let key = {};
  const faults = [];
  if (raw) {
    let o = null;
    try { o = JSON.parse(raw); } catch { /* told below */ }
    if (o !== null && typeof o === 'object' && !Array.isArray(o)) key = o;
    else faults.push(`${KEY} is not a JSON object; the settings file alone is read`);
  }
  const refused = new Set();
  const pick = (s, root) => {
    if (!isEmpty(obj[s.key])) return { value: obj[s.key], source: 'file' };
    const rt = readThrough(obj, s.key);
    if (rt) return { value: rt.value, source: 'file', old: rt };
    const v = Object.hasOwn(key, s.key) ? key[s.key] : undefined;
    if (isEmpty(v)) return { value: '', source: 'none' };
    const shaped = s.list ? Array.isArray(v) && v.every((e) => typeof e === 'string') : typeof v === 'string';
    if (shaped && s.valid(v, root)) return { value: v, source: 'key' };
    refused.add(s.key);
    return { value: '', source: 'none' };
  };
  const values = new Map();
  const pr = SCHEMA.find((s) => s.key === 'project-root');
  const prv = pick(pr);
  const root = resolve(dirname(file), typeof prv.value === 'string' && prv.value ? prv.value : '..');
  for (const s of SCHEMA) values.set(s.key, s === pr ? prv : pick(s, root));
  for (const k of Object.keys(key)) {
    if (!values.has(k)) faults.push(`${KEY}: ${k.replace(/[\x00-\x1f\x7f]/g, ' ').slice(0, 60)} is no setting; ignored`); // always one line, capped
    else if (refused.has(k)) faults.push(`${KEY}: ${k} refused; shape: ${SCHEMA.find((s) => s.key === k).shape}; skipped`);
  }
  return { values, faults };
}

// --- selftest: the reading's cases, in-process, on a made-up register under one folder from mkdtemp, never removed ---------
function selftest() {
  const failures = [];
  const ok = (cond, what) => { if (!cond) failures.push(what); };
  const base = mkdtempSync(join(tmpdir(), 'roadwork-settings-selftest-'));
  mkdirSync(join(base, 'deep', 'roadwork'), { recursive: true });
  mkdirSync(join(base, 'std'));
  const file = join(base, 'deep', 'roadwork', 'config.json');
  const read = (obj, raw) => resolveSettings(file, obj, raw);
  const at = (r, k) => r.values.get(k);
  for (const raw of [null, '']) { // null stands for the key absent; undefined would read this run's own key
    const r = read({ 'review-mode': 'chat' }, raw);
    ok(r.faults.length === 0 && at(r, 'review-mode').source === 'file' && at(r, 'model-heavy').source === 'none', `the key ${raw === null ? 'absent' : 'empty'}: the file alone`);
  }
  const both = read({ 'review-mode': 'file', 'model-heavy': '' }, JSON.stringify({ 'review-mode': 'chat', 'model-heavy': 'opus', 'model-some': '' }));
  ok(at(both, 'review-mode').value === 'file' && at(both, 'review-mode').source === 'file', "the file's value holds over the key's");
  ok(at(both, 'model-heavy').value === 'opus' && at(both, 'model-heavy').source === 'key', "the key's value fills one the file holds empty");
  ok(at(both, 'model-some').source === 'none' && both.faults.length === 0, "an empty value of the key sets nothing and is no fault");
  for (const bad of ['{not json', '[1,2]', '"text"', 'null', '7', file]) {
    const r = read({}, bad);
    ok(r.faults.join('|') === `${KEY} is not a JSON object; the settings file alone is read` && at(r, 'review-mode').source === 'none', `the key ${bad}: the one line, the file alone`);
  }
  const deep = read({}, JSON.stringify({ 'project-root': '../..', 'standards-folders': ['std'], 'task-ratings': ['roadwork-help=heavy'] }));
  ok(at(deep, 'project-root').source === 'key' && at(deep, 'standards-folders').source === 'key' && at(deep, 'task-ratings').source === 'key' && deep.faults.length === 0, 'project-root from the key first, standards-folders checked against it');
  const faulty = read({ 'subagent-research': 'haiku' }, JSON.stringify({ 'review-mode': 'loud', 'task-ratings': 'not-a-list', 'standards-folders': ['std'], 'bogus-name': 'x', 'subagent-research': 'opus', 'notify-token': 'made-up-secret' }));
  ok(faulty.faults.join('|') === [`${KEY}: review-mode refused; shape: \`file\` or \`chat\`; skipped`, `${KEY}: task-ratings refused; shape: ${SCHEMA.find((s) => s.key === 'task-ratings').shape}; skipped`, `${KEY}: standards-folders refused; shape: ${SCHEMA.find((s) => s.key === 'standards-folders').shape}; skipped`, `${KEY}: bogus-name is no setting; ignored`, `${KEY}: subagent-research is no setting; ignored`].join('|'), `the fault lines: ${faulty.faults.join(' | ')}`);
  ok(!faulty.faults.join('\n').includes('loud') && !faulty.faults.join('\n').includes('made-up-secret'), 'no fault line holds a value of the key');
  ok(at(faulty, 'subagent-researcher').value === 'haiku' && at(faulty, 'subagent-researcher').source === 'file' && at(faulty, 'notify-token').source === 'key', 'the old key name read through from the file alone; a token from the key');
  for (const [k, v] of [['standards-folders', ['..']], ['standards-folders', ['.']], ['standards-folders', ['']], ['standards-folders', ['std', 'std']], ['task-ratings', ['roadwork-help=heavy', 'roadwork-help=some']]]) { const r = read({}, JSON.stringify({ 'project-root': '../..', [k]: v })); ok(r.faults.join('|') === `${KEY}: ${k} refused; shape: ${SCHEMA.find((s) => s.key === k).shape}; skipped` && at(r, k).source === 'none', `the key's ${k} ${JSON.stringify(v)} refused as set refuses it`); }
  { const r = read({}, JSON.stringify({ ['made\nup\x7f' + 'x'.repeat(80)]: 'v' })); ok(r.faults.length === 1 && !/[\x00-\x1f\x7f]/.test(r.faults[0]) && r.faults[0] === `${KEY}: made up ${'x'.repeat(52)} is no setting; ignored`, `a name with control characters on one line, capped at 60: ${JSON.stringify(r.faults)}`); }
  for (const f of failures) process.stdout.write(`FAIL selftest: ${f}\n`);
  if (failures.length) process.exit(1);
  process.stdout.write('OK selftest\n');
  process.exit(0);
}

let main = false;
try { main = realpathSync(process.argv[1]) === fileURLToPath(import.meta.url); } catch { /* imported, or no script path */ }
if (main && process.argv.length === 3 && process.argv[2] === '--selftest') selftest();
