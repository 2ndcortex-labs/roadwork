---
name: roadwork-audit
description: Audits one document with fresh readers for writing, truth or continuity when the Operator asks, and records the findings.
when_to_use: Use when the user says /roadwork-audit <document> <kind>, "audit this document", "check this for writing, truth and continuity", or /roadwork-audit alone for the kinds and the known pairs.
argument-hint: <document> <kind> [<path> …] [--item <ref>]
---

## Prerequisites

The constitution, `roadwork-constitution.md`, must be in the working context before this skill acts — the whole document, verbatim: its rule bullets, its guidance sections (the hierarchy, the offers, the back offers, the fact suffix, the externalities), its terms table and its glossary; a mention of the file, a summary of it, or a loaded fragment does not count. If it is not, find the file by walking up from the working directory: at each folder, look for `.claude/rules/roadwork-constitution.md`; stop at the first found, or at the filesystem root. Read that one file with the Read tool, once. If no folder on the way holds it, tell the Operator this vital information is missing and refuse to run this skill. Do not read it again in the same session unless a compaction has removed it or even altered it.

The settings file, `config.json` at the register's root, must be read before this skill acts — the constitution's bullet "The settings file": one run of the config skill's script with no argument, `node <config skill>/scripts/config.mjs`, its lines held in the working context for the run — every key with its value, a secret as "set, <n> characters" or "empty", never its value. The file is read by the script and by nothing else, never opened or printed directly. A key this skill needs that reads "empty" takes the default the schema names for it; a key without a default is done without and is not asked for here — only a key that is not optional is asked for, by the config skill's empty-keys prompt. Where a compaction has removed the lines, read them again before acting, as with the constitution.

Before any sub-agent is dispatched, every `subagent-<type>` value this run may use is checked against the dispatching host: the family must be one the host resolves — a vendor the host serves, a family still offered, spelled as the host knows it. A value the host does not resolve — another vendor's family on a host that serves one vendor, a family retired or renamed, a release number where a family name belongs, a misspelling — is reported to the Operator in one line naming the key, the value and what is wrong with it, with the config skill's line to set it right, and this skill stops before dispatching; it never substitutes a family of its own choosing, never falls back to the default over a set value, and never dispatches on the other keys while one is wrong. An empty key is not wrong: it takes its default. The check is the session agent's reading of the host's model list where the host exposes one, and otherwise the dispatch's own refusal, reported the same way and before any further dispatch.

## Sub-agents

- Six sub-agent types are defined in the constitution's bullet "Sub-agents and their models" — reader, finder, explorer, researcher, builder, reviewer — and this skill may dispatch any of them; the three categories there describe the types, they do not limit which a skill uses. Where a step of this skill needs a type the constitution does not name, the step defines it in place — its purpose, what it is given, what it returns, what it may and may not do, and the `subagent-<type>` key it reads for its model family, a key the config skill's schema must carry before the type is dispatched — and the definition holds for this skill alone until the constitution adopts it.
- The type of each dispatch is the session agent's determination at the time of invocation, from what the task asks for — a document read against a question, a fact looked up, files found, outside sources compared, a deliverable built, a change checked — unless a step of this skill names the type itself, in which case that step's type is used. Each dispatch is made as the host's agent of that type's name, so the type's instruction file under `.claude/agents/` (`reader.md`, `finder.md`, `explorer.md`, `researcher.md`, `builder.md`, `reviewer.md`) is its standing instructions and the brief carries the task only.
- The model family of each type is the value of its `subagent-<type>` key in `config.json`, read under Prerequisites — a family name the dispatching host resolves, Anthropic's or another vendor's, the newest release of that family assumed at dispatch; a key read "empty" takes the default the config skill's schema names. This skill names no model family and no release itself.
- The effort of each dispatch is the session agent's judgement at the time of invocation, set from the task's difficulty — the depth of reading or building the brief asks for, how much a miss would cost — and set explicitly on every dispatch; no fixed level is prescribed here.
- A sub-agent's return is evidence, not a decision: the session agent reads every finding and claim, accepts or rejects each one by its own judgement, records the disposition and the reason, and reverifies a builder's claim of done by the gates before relying on it. A finding is never incorporated because a sub-agent produced it, nor dropped without the reason said.
- The session agent is the only dispatcher; a sub-agent never dispatches another, never speaks to the Operator, and never approves an oracle.

# roadwork-audit — one document, five fresh readers, three kinds of audit

This skill is a tool beside the lifecycle: it runs on the Operator's invocation or as a step of a work item's plan, and an agent never picks it as the way to do work it was asked for.

Roadwork conventions: `roadwork-constitution.md`, its terms table and its glossary. This skill sits beside the lifecycle chain: it reads one document, dispatches readers, records their findings, and offers the work. It never edits the document it reads, never rules on a finding (the Operator does), and never runs a second round of readers on its own.

## 1. Invocation and kinds

`/roadwork-audit <document> <kind> [<path> …] [--referent <folder>] [--item <ref>]` — `<document>` a path from the project's root; `<kind>` one of `writing`, `truth`, `continuity`, `all`; the paths after the kind are extra sources (truth) or counterparts (continuity); `--referent <folder>` names a folder referent, an input of the truth kind: the folder the document describes, its listing a source (§4); `--item <ref>` names the register item the findings land on.

- With no kind the skill asks which kind and does nothing else. With a document that does not exist it says so and stops. A bare `/roadwork-audit` prints the kinds and the known pairs (§4) and writes nothing.
- *writing* tests how the document reads: the Operator's four rules and the paths-and-instance-strings question, the document alone.
- *truth* tests whether the document agrees with the homes it points at: contradiction, unsupported claim, stale pointer, altered restatement, homeless fact.
- *continuity* tests whether the document agrees with the documents that must agree with it: divergence, missing counterpart, orphaned statement, naming, version.
- `all` runs writing, truth, continuity in that order, fifteen readers in three waves of five; paths after `all` go to truth as sources and to continuity as counterparts; one audit section per kind, one report folder per kind, one holder todo for the run.

## 2. The reader form (every kind)

Five fresh readers — each dispatched as the host's `reader` agent, the reader type of the constitution's Sub-agents bullet, its instruction file `.claude/agents/reader.md` — launched in parallel through the host's Agent tool, on the model family the settings key `subagent-reader` names (its default where empty), at the effort the session agent judges for the document at hand (this skill's Sub-agents section). One question each; each reader is given the document's path and, for truth and continuity, the sources' paths, and nothing else; each writes its report verbatim to its file. Findings are line-numbered, at most ten per reader; a reader with none writes "clean".

The five prompts come from `scripts/dispatch-plan.py --doc <document> --kind <kind> [--sources <path>…] --report-dir <dir> [--root <root>]`: run it, send its five prompts as five Agent calls in one turn, wait for all five, then read the five reports from `<dir>/q1.md` … `q5.md`. The reader brief, `texts/reader-brief.md`, verbatim (the bracketed clause for truth and continuity only):

> You are a fresh reviewer with no other context. Read this one file: <document>. [truth, continuity: Then read these source files, and nothing else: <sources>. The version of each, in that order: <versions>. Open your report with those lines, verbatim, before your findings.] Answer this one question: <question>. Give a numbered list of findings, each with the line it points at and one sentence; at most ten; say 'clean' if none. Write your report, exactly as you return it, to the file <report path> (create it; it does not exist). Do not rewrite anything else. Do not read any other file.

## 3. writing

The four rules, the Operator's, 2026-10-13:

1. Definition before use — every term is defined in a clause before its first use, or pointed at its defining file at or before that use.
2. No forward references — no line depends on something stated only later in the document.
3. Explicit premises — every rule states the premise it rests on: why it holds, or what fact makes it apply.
4. Implicit knowledge audited — nothing the reader must already know is left unstated and unpointed.

The five questions are `texts/questions-writing.md`: one per rule, then paths and instance strings. Before the readers, run the mechanical checker and print its result with the readers' findings as a sixth set:

```
python3 <skill>/scripts/check-writing.py --doc <document> --paths --instance-free [--root <root>] [--strings <list>]
```

`--paths`: every path token (a backticked span containing `/`, outside fenced blocks, that is not a slash command or a reference into the project's history — `main/…`, `refs/…`, `origin/…`, `change/…`) is written from the project's root, no prefix required, and is tested for existence under it — the root the register's folder resolved through the setting `project-root`, read through the config script, or `--root <root>` where given; a token naming an existing file or folder passes, a token carrying a placeholder (`<…>`) is tested by its literal part before the first `<`, cut back to its last `/` where that part holds one, an empty literal passing, and a token under no such path fails with the token and the root named; none opens with `/` or `...`. `--instance-free`: the strings of the list file are absent; the default list is the register's `docs/local/instance-strings.txt`, this project's own names, kept by the Operator (instance material, local to the project). Both defaults come from the register found upward from the working directory (the nearest folder holding `ordering.md` and `working.md`, or holding `roadwork/` with both); with none, the script says so in one line and exits 2.

## 4. truth and continuity

**The twins** — every truth and continuity audit. Terms: the project's *twins* are the pairs listed in the register's `docs/local/twins.txt`, instance material, local to the project, beside `instance-strings.txt`: one pair per line, the document's path then its copy's, whitespace between, both from the project's root (the register's folder resolved through the setting `project-root`), `#` lines comments; a project with no twins lists none. A *folder pair* is a pair whose two paths are each a folder; a *file pair* is any other pair whose copy is a file. A path is *twinned* when it lies under either folder of a folder pair. Every source is read as the path names it, from the project's working copy; the session agent names the copy of each source it read in one line of the audit section (§5). `--root <root>` names the project's root where no register lies above the working directory.

*truth* — the sources: every pointer the document carries — a backticked path, resolved from the project's root, or a document named in prose, resolved by file name against the project's documentation folders, its `.claude/rules/` and the commons copies' `docs/` folders — plus the copy of every file pair always, the project's standing references (a twinned path among them read like any other source) — plus the paths given on the invocation. A pointer that resolves to nothing is reported as a stale pointer before dispatch. With a folder referent (`--referent <folder>`), the listing made by `scripts/list-referent.mjs` is among every reader's sources. The skill prints the source list before dispatch. The questions: `texts/questions-truth.md` — the five, then a sixth: "Omission — what exists in the referent listing that the document does not name? List each path, with the document section that should name it." The reader form is unchanged — the reader type, its family from `subagent-reader`, its effort the session agent's judgement — with one reader more, the sixth question's.

*continuity* — the counterparts, the project's twins, listed in `docs/local/twins.txt`, matched by the document's path: a pair's document is checked against its copy and the copy against its document; a file under a folder pair, against the same file in the other folder. A project with no twins lists none. A pair the file lacks is given as paths on the invocation; with neither, the skill asks for the counterparts. The questions: `texts/questions-continuity.md`.

## 5. Where the findings land

On the item named by `--item` (`--item <ref>`): a dated section `**Audit (<date>, <kind>, written by /roadwork-audit):**` appended to its item file: the invocation line, then one line, the session agent's, naming the copy of each source it read (truth, continuity), then every reader's findings listed, each citing its report at `audit/<date>-<kind>/q<n>.md` in that item's folder — each report's first lines name the sources that reader was given, in the order given, as the brief instructs. A folder referent's listing is kept at `<report-dir>/sources/referent-<folder's last segment>.txt`. With no item: a new todo filed in the full ingest form (frontmatter, placeholders, an ordering line) under `unnavigated/`, named `audit-of-<document path, slashes as hyphens, the extension dropped>-<date>`, its notes the invocation line verbatim, its reading the findings' summary, the reports in its `audit/` folder. The act is saved in the register. The skill never edits the document it audits and writes only in the register's item folders and the files the invocation names.

## 6. Hand back

Print every reader's findings whole, the checker's set first for writing. Then one offer, in the offer form: an ingest of a todo that implements the findings, its notes prefilled —

`/roadwork-ingest implement the audit findings recorded at <ref>`

```
O1
```

— where `<ref>` is the holder todo or the named item; when the findings sit on a named item, offer that item's next lifecycle step instead. Then the back offers as `/roadwork-ingest` §5b computes them, and the fact suffix, by the clock.

## Never

Never edits the document; never names a model family of its own for the readers (the key does); never files on a bare call; never a second round of readers on its own; never rules a finding out (the Operator does, on the holder item); never posts anywhere outside the project.
