#!/usr/bin/env node
// check — the Roadwork repository's own checks, the ones CI runs. Node only, no dependencies.
// Usage: node bin/check.mjs [anchors | skills | terms | selftests | words | agents | settings | ratings | rule-files | all]   (default: all)
// Prints "OK <mode>" for each passing mode and one "FAIL <mode> <what>" line per failure; exit 0 only when all pass,
// 1 when any fails, 2 on a usage error. Reads the Roadwork repository's files wherever it is run from; writes only into folders it
// makes under the system's temporary folder (the self-tests' working folder and the compiled Python files; the settings mode's file holding {}), never
// into the Roadwork repository.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HOME = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const at = (...p) => path.join(HOME, ...p);
const rel = (p) => path.relative(HOME, p).split(path.sep).join('/');
const read = (p) => { try { return fs.readFileSync(p, 'utf8').replace(/\r\n?/g, '\n'); } catch { return null; } };
const isFile = (p) => { try { return fs.statSync(p).isFile(); } catch { return false; } };
const isDir = (p) => { try { return fs.statSync(p).isDirectory(); } catch { return false; } };
const subdirs = (p) => (isDir(p) ? fs.readdirSync(p, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() : []);
function walk(dir, out = []) {
  if (!isDir(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.isFile()) out.push(p);
  }
  return out;
}
const lastLine = (s) => String(s || '').trim().split('\n').pop() || '';
// Every script run here starts without the environment key ROADWORK_CONFIG, so the checks read the same whatever it holds.
const ENV = { ...process.env };
delete ENV.ROADWORK_CONFIG;
const CONSTITUTION = at('rules', 'roadwork-constitution.md');
// The constitution is its core and six level files beside it; the modes that read the rule read them joined, the core
// first. A missing level file reads as empty here and is the mode rule-files' failure.
const LEVEL_FILES = ['roadwork-atlases.md', 'roadwork-charters.md', 'roadwork-destinations.md', 'roadwork-maps.md', 'roadwork-guidebooks.md', 'roadwork-externalities.md'];
const readRule = () => { const c = read(CONSTITUTION); return c === null ? null : [c, ...LEVEL_FILES.map((f) => read(at('rules', f)) || '')].join('\n'); };

// (1) anchors — every anchor of the skeleton present: the register's own files and docs, the anchors the
// constitution's Folders bullet lists below the top, and spark/archive/CLAUDE.md, which its rule "every archive/
// under one carries an anchor" requires though the list omits it.
function anchors(fail) {
  const own = ['CLAUDE.md', 'ordering.md', 'working.md', 'docs/teachme.md', 'docs/facts.md', 'docs/settings.md'];
  const c = readRule();
  if (c === null) { fail('rules/roadwork-constitution.md missing, so its anchor list cannot be read'); return; }
  const line = c.split('\n').find((l) => l.includes('The anchors below the top are'));
  const listed = line ? [...line.matchAll(/`([^`\s]+\/CLAUDE\.md)`/g)].map((m) => m[1]) : [];
  if (!listed.length) { fail('the constitution\'s anchor list ("The anchors below the top are …") not found'); return; }
  for (const p of [...new Set([...own, ...listed, 'spark/archive/CLAUDE.md'])]) if (!isFile(at('skeleton', p))) fail(`skeleton/${p} missing`);
}

// (2) skills — every skill folder has a SKILL.md whose frontmatter holds name and description, and whose text has
// the "## Prerequisites" and "## Sub-agents" sections; unlazy, shipped unchanged from its own project, is held to the
// frontmatter only.
function skills(fail) {
  const names = subdirs(at('skills'));
  if (!names.length) { fail('no skill folder under skills/'); return; }
  for (const name of names) {
    const f = at('skills', name, 'SKILL.md');
    const t = read(f);
    if (t === null) { fail(`skills/${name}/SKILL.md missing`); continue; }
    const fm = t.match(/^---\n([\s\S]*?)\n---(\n|$)/);
    if (!fm) fail(`skills/${name}/SKILL.md opens with no YAML frontmatter`);
    else for (const k of ['name', 'description']) if (!new RegExp(`^${k}:[ \\t]*\\S`, 'm').test(fm[1])) fail(`skills/${name}/SKILL.md: the frontmatter has no ${k}`);
    if (name === 'unlazy') continue;
    const lines = t.split('\n').map((l) => l.trimEnd());
    for (const h of ['## Prerequisites', '## Sub-agents']) if (!lines.includes(h)) fail(`skills/${name}/SKILL.md has no "${h}" section`);
  }
}

// (3) terms — every glossary entry of the constitution (a line "- **Term** — …" under "## Glossary") has a row in
// the table under "# Terms": the term appears in the row's second column, the agent's word, compared without case or
// backticks and as whole words, so a column holding it with more words ("Ledger / `GATES.md`", "Operator (user)")
// counts.
const TERMS_ALLOW = [
  'Easteregg', // the one glossary entry with no row, by design
];
function terms(fail) {
  const c = readRule();
  if (c === null) { fail('rules/roadwork-constitution.md missing'); return; }
  const L = c.split('\n');
  const ti = L.findIndex((l) => /^# Terms\b/.test(l));
  const gi = L.findIndex((l) => /^## Glossary\s*$/.test(l));
  if (ti < 0) { fail('the constitution has no "# Terms" section'); return; }
  if (gi < 0) { fail('the constitution has no "## Glossary" section'); return; }
  const norm = (s) => s.replace(/`/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  const tableEnd = gi > ti ? gi : L.length;
  const rows = L.slice(ti + 1, tableEnd).filter((l) => /^\|/.test(l) && !/^\|[\s:|-]*$/.test(l)).map((l) => l.split('|'));
  const agentWords = rows.slice(1).map((cells) => norm(cells[2] || '')); // rows[0] is the header row
  if (!agentWords.length) { fail('the terms table has no rows'); return; }
  const next = L.findIndex((l, k) => k > gi && /^(#|---\s*$)/.test(l));
  const entries = L.slice(gi + 1, next < 0 ? L.length : next).map((l) => l.match(/^- \*\*(.+?)\*\*\s+—/)).filter(Boolean).map((m) => m[1]);
  if (!entries.length) { fail('the glossary has no "- **Term** —" entries'); return; }
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const term of entries) {
    if (TERMS_ALLOW.includes(term)) continue;
    const re = new RegExp(`(^|[^a-z0-9])${esc(norm(term))}($|[^a-z0-9])`);
    if (!agentWords.some((w) => re.test(w))) fail(`the glossary term "${term}" has no row in the terms table`);
  }
}

// (4) selftests — every shipped script with a --selftest runs it to exit 0, and every shipped Python script compiles.
// The scripts are those directly in a scripts/ folder under skills/.
function selftests(fail) {
  const scripts = walk(at('skills')).filter((p) => path.basename(path.dirname(p)) === 'scripts');
  const withSelftest = scripts.filter((p) => p.endsWith('.mjs') && (read(p) || '').includes('--selftest'));
  const python = scripts.filter((p) => p.endsWith('.py'));
  if (!withSelftest.length) fail('no shipped script carries a --selftest');
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'roadwork-check-')); // kept; the bytecode goes here, not beside the source
  for (const p of withSelftest) {
    const r = spawnSync(process.execPath, [p, '--selftest'], { cwd: work, env: ENV, encoding: 'utf8', timeout: 600000 });
    const error = String(r.stderr || '').match(/^\w*Error\b.*$/m);
    if (r.status !== 0) fail(`${rel(p)} --selftest exited ${r.status ?? r.signal ?? r.error?.code}: ${error ? error[0] : lastLine(r.stdout) || lastLine(r.stderr)}`);
  }
  for (const p of python) {
    const r = spawnSync('python3', ['-I', '-X', `pycache_prefix=${work}`, '-m', 'py_compile', p], { cwd: work, env: ENV, encoding: 'utf8', timeout: 120000 });
    if (r.error && r.error.code === 'ENOENT') { fail(`python3 not found, so ${rel(p)} was not compiled`); continue; }
    if (r.status !== 0) fail(`${rel(p)} does not compile: ${lastLine(r.stderr) || lastLine(r.stdout)}`);
  }
}

// (5) words — no file under rules/, skills/ or skeleton/ (the unlazy skill left out) carries a word that means something
// only inside the project that first built Roadwork, or one of the two words the shipped texts gave up in 1.0.1
// (case-insensitive, whole words). Each word is spelled with a one-letter class, a [ ] for
// the space or a repetition, so that the words themselves appear nowhere in the tree, this file included.
const WORDS = /\b(nethu[b]|buz[z]|rela[y]|nexu[s]|cchb[a]|repo[ ]man|standup[ ]guy|ba{2}|reply[-]form|harnes[s])\b/i;
function words(fail) {
  for (const top of ['rules', 'skills', 'skeleton']) {
    for (const p of walk(at(top))) {
      if (top === 'skills' && rel(p).split('/')[1] === 'unlazy') continue;
      const t = read(p);
      if (t === null || t.includes('\0')) continue;
      t.split('\n').forEach((line, k) => {
        const m = line.match(WORDS);
        if (m) fail(`${rel(p)}:${k + 1}: "${m[0]}"`);
      });
    }
  }
}

// (6) agents — agents/ holds exactly the six agent files, one per sub-agent type the constitution defines, and no other
// .md; each opens with frontmatter whose name is its file's stem, holds a color distinct from the other five, and no
// model key: the model family is the settings file's, never the agent file's.
const AGENTS = ['reader.md', 'finder.md', 'explorer.md', 'researcher.md', 'builder.md', 'reviewer.md'];
function agents(fail) {
  const dir = at('agents');
  if (!isDir(dir)) { fail('agents/ missing'); return; }
  const md = fs.readdirSync(dir).filter((n) => n.endsWith('.md'));
  for (const n of AGENTS) if (!md.includes(n)) fail(`agents/${n} missing`);
  for (const n of md) if (!AGENTS.includes(n)) fail(`agents/${n} is not one of the six agent files`);
  const colors = new Map();
  for (const n of AGENTS.filter((x) => md.includes(x))) {
    const fm = (read(path.join(dir, n)) || '').match(/^---\n([\s\S]*?)\n---(\n|$)/);
    if (!fm) { fail(`agents/${n} opens with no YAML frontmatter`); continue; }
    const key = (k) => (fm[1].match(new RegExp(`^${k}:[ \\t]*(.*)$`, 'm')) || [])[1];
    const stem = n.slice(0, -3);
    if (key('name')?.trim() !== stem) fail(`agents/${n}: the frontmatter's name is not ${stem}`);
    if (key('model') !== undefined) fail(`agents/${n}: the frontmatter has a model key`);
    const color = key('color')?.trim();
    if (!color) fail(`agents/${n}: the frontmatter has no color`);
    else if (colors.has(color)) fail(`agents/${n}: the color ${color} is also agents/${colors.get(color)}'s`);
    else colors.set(color, n);
  }
}

// (7) settings — skeleton/docs/settings.md holds one entry per setting and no other: an entry is a "### `<key>`" heading,
// holding each of the five labels once. The settings are learnt from the config script alone — its bare call on a settings
// file holding {}, in a folder made under the system's temporary folder, prints "<key>: empty" per setting — never from a
// second list kept here.
const LABELS = ['**What it is for:**', '**When set:**', '**When empty:**', '**How to set it:**', '**Example:**'];
function settings(fail) {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'roadwork-check-'));
  const file = path.join(work, 'config.json');
  fs.writeFileSync(file, '{}\n');
  const r = spawnSync(process.execPath, [at('skills', 'roadwork-config', 'scripts', 'config.mjs'), '--config-file', file], { cwd: work, env: ENV, encoding: 'utf8', timeout: 120000 });
  const keys = String(r.stdout || '').split('\n').map((l) => l.match(/^(\S+): empty$/)).filter(Boolean).map((m) => m[1]);
  if (r.status !== 0 || !keys.length) { fail(`the config script's bare call on {} printed no "<key>: empty" lines (exit ${r.status}): ${lastLine(r.stderr)}`); return; }
  const doc = read(at('skeleton', 'docs', 'settings.md'));
  if (doc === null) { fail('skeleton/docs/settings.md missing'); return; }
  const entries = new Map(); // key -> the lines of each of its entries
  let fence = false, cur = null;
  for (const line of doc.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    const h = !fence && line.match(/^(#{1,6}) (.*)$/);
    if (h) {
      cur = null;
      if (h[1].length !== 3) continue;
      const key = (h[2].trim().match(/^`([^`]+)`$/) || [])[1];
      if (!key) { fail(`the heading "${line}" is not a setting's key alone in backticks`); continue; }
      cur = [];
      entries.set(key, [...(entries.get(key) || []), cur]);
    } else if (cur) cur.push(line);
  }
  for (const k of keys) if (!entries.has(k)) fail(`the setting ${k} has no entry in skeleton/docs/settings.md`);
  for (const [k, list] of entries) {
    if (!keys.includes(k)) fail(`the entry ${k} names no setting of the config script`);
    if (list.length > 1) fail(`the setting ${k} has ${list.length} entries, more than one`);
    for (const lab of LABELS) for (const body of list) {
      const n = body.filter((l) => l.replace(/^\s*(?:[-*] )?/, '').startsWith(lab)).length;
      if (n !== 1) fail(`the entry ${k} holds the label ${lab.replace(/\*/g, '')} ${n} times, not once`);
    }
  }
}

// (8) ratings — the table under "#### The model cue" in the constitution, rows "| `<skill>` | <level> |" up to the next
// heading, rates every skill folder under skills/ (unlazy left out) exactly once, each level one of heavy, some, routine,
// and names no skill folder that does not exist.
const LEVELS = ['heavy', 'some', 'routine'];
function ratings(fail) {
  const c = readRule();
  if (c === null) { fail('rules/roadwork-constitution.md missing'); return; }
  const L = c.split('\n');
  const pi = L.findIndex((l) => /^#### The model cue\s*$/.test(l));
  if (pi < 0) { fail('the constitution has no "#### The model cue" part'); return; }
  const next = L.findIndex((l, k) => k > pi && /^#/.test(l));
  const rows = L.slice(pi + 1, next < 0 ? L.length : next).map((l) => l.match(/^\|\s*`([^`]+)`\s*\|\s*([^|]*?)\s*\|\s*$/)).filter(Boolean);
  if (!rows.length) { fail('the part "The model cue" has no ratings table of "| `<skill>` | <level> |" rows'); return; }
  const folders = subdirs(at('skills')).filter((n) => n !== 'unlazy');
  const seen = new Map();
  for (const [, skill, level] of rows) {
    seen.set(skill, (seen.get(skill) || 0) + 1);
    if (!LEVELS.includes(level)) fail(`the rating of ${skill} is "${level}", none of ${LEVELS.join(', ')}`);
    if (!folders.includes(skill)) fail(`the ratings table names ${skill}, which has no folder under skills/`);
  }
  for (const [skill, n] of seen) if (n > 1) fail(`the ratings table rates ${skill} ${n} times, more than once`);
  for (const f of folders) if (!seen.has(f)) fail(`the skill ${f} has no row in the ratings table`);
}

// (9) rule-files — the split of the constitution: every rules/roadwork-*.md but the core is one of the six level files,
// and all six exist; every file a skill names after "this skill reads:" exists in rules/; every level file is named by
// at least one skill; every roadwork- skill's two opening sections hold exactly the short form the core's bullet "Before
// a skill acts" names; the core holds one pointing line per moved bullet.
const OPENING_HEAD = 'The constitution\'s core, `roadwork-constitution.md`, is found by walking up from the working directory: at each folder, `.claude/rules/roadwork-constitution.md`; the first found is read whole, once, unless it is already in the working context. If no folder holds it, tell the Operator this vital information is missing and refuse to run this skill. Then follow its bullet "Before a skill acts". Beyond the core, this skill reads: ';
const OPENING_SUB = 'As the constitution\'s bullet "Sub-agents and their models" states, its part "In every skill".';
const MOVED = [['Atlases', 'roadwork-atlases.md'], ['Charters', 'roadwork-charters.md'], ['Destinations', 'roadwork-destinations.md'], ['Waypoints', 'roadwork-destinations.md'], ['Maps', 'roadwork-maps.md'], ['Guidebooks', 'roadwork-guidebooks.md'], ['Externalities and their notices', 'roadwork-externalities.md']];
function ruleFiles(fail) {
  const inRules = isDir(at('rules')) ? fs.readdirSync(at('rules')).filter((n) => /^roadwork-.*\.md$/.test(n)) : [];
  for (const n of inRules) if (n !== 'roadwork-constitution.md' && !LEVEL_FILES.includes(n)) fail(`rules/${n} is not one of the six level files`);
  for (const n of LEVEL_FILES) if (!inRules.includes(n)) fail(`rules/${n} missing`);
  const named = new Set();
  for (const name of subdirs(at('skills')).filter((n) => n.startsWith('roadwork-'))) {
    const t = read(at('skills', name, 'SKILL.md'));
    if (t === null) continue; // the mode skills says so
    const L = t.split('\n');
    const a = L.indexOf('## Prerequisites'), s = L.indexOf('## Sub-agents');
    const e = L.findIndex((l, k) => k > s && /^#{1,6} /.test(l));
    if (a < 0 || s < a || e < 0) { fail(`skills/${name}/SKILL.md: its two opening sections are not found`); continue; }
    const got = L.slice(a, e).join('\n');
    const m = got.match(/this skill reads: (.*)\.\n/);
    const list = m ? m[1] : '';
    const files = list === 'nothing' ? [] : [...list.matchAll(/`([^`]+)`/g)].map((x) => x[1]);
    const form = list === 'nothing' || (files.length > 0 && list === files.map((f) => `\`${f}\``).join(', '));
    const want = ['## Prerequisites', '', `${OPENING_HEAD}${list}.`, '', '## Sub-agents', '', OPENING_SUB, ''].join('\n');
    if (!m || !form || got !== want) fail(`skills/${name}/SKILL.md: its opening is not the short form`);
    for (const f of files) {
      named.add(f);
      if (!LEVEL_FILES.includes(f)) fail(`skills/${name}/SKILL.md names ${f}, which is not a level file`);
      if (!isFile(at('rules', f))) fail(`skills/${name}/SKILL.md names ${f}, which rules/ does not hold`);
    }
  }
  for (const n of LEVEL_FILES) if (!named.has(n)) fail(`rules/${n} is named by no skill`);
  const c = (read(CONSTITUTION) || '').split('\n');
  for (const [b, f] of MOVED) {
    const line = `- **${b}** — in the level file \`${f}\`, read by the skills that name it.`;
    const n = c.filter((l) => l === line).length;
    if (n !== 1) fail(`the core holds the line pointing to the bullet "${b}" ${n} times, not once`);
  }
}

const MODES = { anchors, skills, terms, selftests, words, agents, settings, ratings, 'rule-files': ruleFiles };
const arg = process.argv.slice(2);
if (arg.includes('--help') || arg.includes('-h')) {
  process.stdout.write(`Usage: node bin/check.mjs [${Object.keys(MODES).join(' | ')} | all]   (default: all)\n`);
  process.exit(0);
}
if (arg.length > 1 || (arg.length === 1 && arg[0] !== 'all' && !MODES[arg[0]])) {
  process.stderr.write(`check: unknown mode ${arg.join(' ')}; the modes: ${Object.keys(MODES).join(', ')}, all\n`);
  process.exit(2);
}
const run = arg.length === 0 || arg[0] === 'all' ? Object.keys(MODES) : [arg[0]];
let failed = 0;
for (const mode of run) {
  let n = 0;
  MODES[mode]((what) => { n++; process.stdout.write(`FAIL ${mode} ${what}\n`); });
  if (n === 0) process.stdout.write(`OK ${mode}\n`);
  failed += n;
}
process.exit(failed ? 1 : 0);
