#!/usr/bin/env node
// roadwork-config — reads and sets roadwork/config.json (the register's settings file).
// Usage: node config.mjs [--config-file PATH] [set <key> <value> | set <list-key> [<path> … | <name>=<level> …] | get <key> | unset <key> | set-from-env | set-from-file <key> <path> | empty | env-line [json]]
// Secrets are never printed: only "set, <n> characters" or "empty". No network, no dependencies.
// The schema and the reading are settings.mjs's: the bare call, get and empty read the file and the environment key ROADWORK_CONFIG,
// the file's value holding, and write nothing; set, unset, set-from-env and set-from-file read and write the file alone; env-line
// prints the file's set values, tokens left out, as one line setting the key: for a shell, or with `json` for a JSON settings file.
import { existsSync, readFileSync, writeFileSync, chmodSync } from 'node:fs';
import { join, dirname, resolve, relative, isAbsolute, sep } from 'node:path';
import process from 'node:process';
import { KEY, SCHEMA, fail, isDirUnder, isEmpty, readSettingsFile, resolveSettings } from './settings.mjs';

const byKey = new Map();

function findConfig() {
  const cwd = process.cwd();
  let d = resolve(cwd);
  for (;;) {
    if (existsSync(join(d, 'roadwork', 'ordering.md'))) return join(d, 'roadwork', 'config.json');
    if (existsSync(join(d, 'ordering.md'))) return join(d, 'config.json');
    const p = dirname(d);
    if (p === d) fail(`no register found above ${cwd}`);
    d = p;
  }
}

// The project's root: the register's folder resolved through the setting project-root; unset, the folder that holds the register.
function projectRoot(file) {
  const v = load(file)['project-root'];
  return resolve(dirname(file), typeof v === 'string' && v ? v : '..');
}
// A list key's entries: each resolved against the root, normalised root-relative, refused when it escapes the root, is not a folder, or repeats;
// the root itself is `.` where the key admits it (allowRoot), refused elsewhere.
function listEntries(key, paths, root, allowRoot) {
  const out = [];
  for (const p of paths) {
    const abs = resolve(root, p);
    const rel = relative(root, abs);
    if ((rel === '' && !allowRoot) || rel.startsWith('..') || isAbsolute(rel)) fail(`${key} refused: ${p} escapes the project's root ${root}`);
    if (!isDirUnder(abs)) fail(`${key} refused: ${p} is not an existing folder under the project's root ${root}`);
    const norm = rel === '' ? '.' : rel.split(sep).join('/');
    if (out.includes(norm)) fail(`${key} refused: ${norm} repeated`);
    out.push(norm);
  }
  return out;
}

// The writing calls' read: a missing file is written first, as {}.
function load(file) {
  if (!existsSync(file)) { writeFileSync(file, '{}\n', { mode: 0o600 }); chmodSync(file, 0o600); }
  return readSettingsFile(file);
}
// The reading calls' read: the file, a missing one as {}, never written, with the key's values where the file has none.
const read = (file) => resolveSettings(file, readSettingsFile(file));

function save(file, obj) {
  writeFileSync(file, JSON.stringify(obj, null, 2) + '\n', { mode: 0o600 });
  chmodSync(file, 0o600);
}

function check(key, value) {
  const s = byKey.get(key);
  if (!s) fail(`unknown key ${key}; the schema's keys: ${SCHEMA.map((x) => x.key).join(', ')}`);
  if (!s.valid(value)) fail(`${key} refused: ${s.meaning}; shape: ${s.shape}`);
  return s;
}

function setMasked(file, key, value) {
  if (value === undefined || value === '') { if (!byKey.has(key)) check(key, ''); fail('empty value refused'); }
  check(key, value);
  const obj = load(file);
  obj[key] = value;
  save(file, obj);
  process.stdout.write(`${key}: set, ${value.length} characters\n`);
}

let args = process.argv.slice(2);
let file;
if (args[0] === '--config-file') {
  if (!args[1]) fail('--config-file needs a path');
  file = resolve(args[1]);
  args = args.slice(2);
} else {
  file = findConfig();
}
for (const s of SCHEMA) byKey.set(s.key, s);
const [cmd, ...rest] = args;

if (cmd === undefined) {
  const obj = readSettingsFile(file);
  const { values, faults } = resolveSettings(file, obj);
  if (faults.length) process.stderr.write(faults.join('\n') + '\n');
  const out = [];
  const readOld = new Set();
  for (const s of SCHEMA) {
    const { value: raw, source, old: rt } = values.get(s.key);
    const v = Array.isArray(raw) ? raw.join(', ') : (typeof raw === 'string' ? raw : (raw == null ? '' : String(raw)));
    const mark = source === 'key' ? ` (from ${KEY})` : '';
    if (rt) { readOld.add(rt.old); out.push(`${s.key}: ${rt.value} ${rt.note}`); }
    else if (s.secret) out.push(`${s.key}: ${v ? `set, ${v.length} characters` : 'empty'}${mark}`);
    else out.push(`${s.key}: ${v || 'empty'}${mark}`);
  }
  for (const k of Object.keys(obj)) if (!byKey.has(k) && !readOld.has(k)) out.push(`${k}: unknown, not in the schema`);
  process.stdout.write(out.join('\n') + '\n');
} else if (cmd === 'set' && byKey.get(rest[0])?.list) {
  const [key, ...paths] = rest;
  const s = byKey.get(key);
  const entries = s.entries ? s.entries(key, paths) : listEntries(key, paths, projectRoot(file), !!s.allowRoot);
  const obj = load(file);
  obj[key] = entries;
  save(file, obj);
  process.stdout.write(`${key}: ${entries.length ? entries.join(', ') : 'empty'}\n`);
} else if (cmd === 'get') {
  if (rest.length !== 1) fail('usage: get <key>');
  const key = rest[0];
  const s = byKey.get(key);
  if (!s) check(key, '');
  const { value: raw, old: rt } = read(file).values.get(key);
  if (rt) { process.stdout.write(rt.value + '\n'); process.stderr.write(`${key}: ${rt.note}\n`); }
  else if (s.secret) { const v = typeof raw === 'string' ? raw : ''; process.stdout.write(v ? `set, ${v.length} characters\n` : 'empty\n'); }
  else if (s.list) process.stdout.write(Array.isArray(raw) && raw.length ? raw.join('\n') + '\n' : 'empty\n');
  else process.stdout.write((typeof raw === 'string' && raw) ? raw + '\n' : 'empty\n');
} else if (cmd === 'unset') {
  // Removes one key from the file, written as set writes it; any key name, no shape check. A key absent: nothing written.
  if (rest.length !== 1) fail('usage: unset <key>');
  const key = rest[0];
  const obj = existsSync(file) ? load(file) : {};
  if (!Object.hasOwn(obj, key)) process.stdout.write(`${key}: not set\n`);
  else { delete obj[key]; save(file, obj); process.stdout.write(`unset ${key}\n`); }
} else if (cmd === 'set') {
  if (rest.length !== 2) fail('usage: set <key> <value>');
  const [key, value] = rest;
  const s = byKey.get(key);
  if (!s) check(key, value);
  if (s.secret) fail(`set ${key} from the terminal line the skill prints`);
  check(key, value);
  const obj = load(file);
  obj[key] = value;
  save(file, obj);
  process.stdout.write(`${key}: ${value}\n`);
} else if (cmd === 'set-from-env') {
  const key = process.env.CONFIG_KEY;
  if (!key) fail('CONFIG_KEY is not set');
  setMasked(file, key, process.env.CONFIG_VALUE);
} else if (cmd === 'set-from-file') {
  if (rest.length !== 2) fail('usage: set-from-file <key> <path>');
  const [key, path] = rest;
  if (!byKey.has(key)) check(key, '');
  let value;
  try { value = readFileSync(path, 'utf8'); } catch { fail(`cannot read ${path}`); }
  if (value.endsWith('\r\n')) value = value.slice(0, -2);
  else if (value.endsWith('\n')) value = value.slice(0, -1);
  setMasked(file, key, value);
} else if (cmd === 'empty') {
  const { values } = read(file);
  const empty = SCHEMA.filter((s) => !s.optional && isEmpty(values.get(s.key).value));
  if (empty.length === 0) process.stdout.write('none\n');
  else process.stdout.write(empty.map((s, i) => `${i + 1}. ${s.key} — ${s.meaning}`).join('\n') + '\n');
} else if (cmd === 'env-line' && (rest.length === 0 || (rest.length === 1 && rest[0] === 'json'))) {
  // The object from the file's set values alone, the secret keys left out; {} when none. A shell's line single-quotes it, a
  // `'` inside closed, escaped and reopened; the JSON line is one member, the object as a JSON string.
  const { values } = resolveSettings(file, readSettingsFile(file), '');
  const obj = {};
  for (const s of SCHEMA) { const { value, source } = values.get(s.key); if (!s.secret && source === 'file') obj[s.key] = value; }
  const text = JSON.stringify(obj);
  process.stdout.write(rest[0] === 'json' ? `"${KEY}": ${JSON.stringify(text)}\n` : `export ${KEY}='${text.replace(/'/g, "'\\''")}'\n`);
} else {
  fail(`unknown command ${[cmd, ...(cmd === 'env-line' ? rest : [])].join(' ')}; the commands: set, get, unset, set-from-env, set-from-file, empty, env-line`);
}
