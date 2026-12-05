---
name: roadwork-specplan
description: Writes the spec and plan with gates from an accepted intent, or reconsiders an accepted pair.
when_to_use: Use when the user says /roadwork-specplan, roadwork-specplan, "spec this", "plan this from the intent", or when an item's intent.md is accepted and its spec.md or plan.md is still a stub.
argument-hint: <ref>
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

# roadwork-specplan — from an accepted intent to its spec and plan

A road plans item is a folder of four files: the item (`todo.md` or
`feature.md`), `intent.md`, `plan.md`, `spec.md` (Roadwork conventions: `roadwork-constitution.md`, its terms table and its glossary). `/roadwork-intentify` produces the intent. This
skill takes an **accepted** intent and produces the other two:

- **`spec.md`** — requirements and design: what exactly changes and how
  it is verified, constrained by the skills and law in force, with
  every area of concern flagged for its policy owner. The product
  owner reviews it and does not write it.
- **`plan.md`** — how the spec gets built: ordered, dependency-aware
  steps, each with an acceptance gate in the unlazy ledger form, so the
  plan is testable before anyone builds and the build can run under
  `/unlazy` against it.

Nothing is built here, and accepting the spec does not start the build
either: the Operator starts it, by `/roadwork-make <ref>` (which runs `/unlazy`
against the plan's gates) or by saying "build" in so many words. "Spec
accepted" means the spec is accepted — nothing more.

## 0a. Spec-writing guidelines (Operator, 2026-09-11)

A batch (`ref && ref`) is refused here: one tree at a time — one spec and plan per run.

The standard every spec written by this skill — in either mode — and by
`/roadwork-nav-to-destination` and `/roadwork-subagentifygroup` follows. Verbatim:

update specplan skill to tighten spec writing - some ideas:

Create a bespoke specification from the supplied intent document. The intent document was developed through a thorough process and is the authoritative statement of the desired outcome. Treat its settled decisions as established; do not repeat discovery or reopen them without identifying a specific contradiction, omission, or feasibility concern.
The work may concern any kind of project, deliverable, process, service, or build. Do not assume software, a source tree, particular tools, or a particular execution method.
Preserve intent and prevent assumptions

* Faithfully translate the intent into clear requirements, deliverables, boundaries, and acceptance criteria.
* Preserve distinctions between mandatory requirements, preferences, possibilities, and exclusions.
* Do not silently add scope, constraints, implementation choices, dates, budgets, responsibilities, or success measures.
* Distinguish requirements supported by the intent document from your proposed decisions and unresolved questions.
* Where a requirement follows necessarily from the intent, explain that connection. Where multiple reasonable interpretations or approaches exist, do not present one as settled.

Resolve only specification-level gaps
Identify missing decisions that prevent the intent from becoming actionable or verifiable.
For each material gap, explain what is unresolved, why it matters, and your recommendation or meaningful options. Ask focused questions in small batches. Do not ask questions already answered by the intent document.
Continue drafting sections that do not depend on unresolved answers. Clearly mark affected sections as provisional. An unanswered question is not permission to assume.
Leave execution details open when they can safely be decided during the work. State any boundaries those later decisions must respect.
Specify the outcome precisely
Include the sections relevant to this work, such as:

* Intended outcome and relationship to the intent document.
* Deliverables and their required characteristics.
* Scope, exclusions, and constraints.
* Dependencies and interactions with existing work.
* Acceptance criteria and evidence of completion.
* Execution sequence, review points, and handoff requirements where needed.
* Open decisions and blockers.

Use enough detail for someone to carry out the work without inventing consequential requirements. Avoid prescribing methods that the intent does not require unless they are necessary and explicitly agreed upon.
Make verification appropriate to the work
Define how each important requirement will be assessed and what evidence will establish completion.
Use measurements, inspection, demonstrations, reviews, reference examples, or automated checks as appropriate. For qualitative requirements, specify the review criteria and approval authority where established. Do not manufacture numerical thresholds or assume all verification must be automated.
Keep the specification traceable and consistent
Make it possible to trace important requirements to the intent document or a subsequently approved decision. Use section references or a compact mapping when helpful.
Check both directions: every material commitment in the intent must be addressed, and every consequential requirement in the specification must have a supported basis.
If the specification would require changing the intent, surface the proposed change explicitly rather than quietly rewriting the original objective.
Report readiness honestly
Deliver a self-contained specification in a format proportionate to the work. Clearly identify unresolved decisions and whether they block all execution or only a later stage.
Distinguish drafted, approved, and ready for execution. Do not treat drafting as approval.
Your task is to create the specification. Execution requires separate authorization.
Begin by reading the intent document, checking whether it supports an actionable specification, and identifying only the material gaps that remain. If there are no blocking gaps, proceed directly to drafting.

## 0. Preconditions — stop if unmet

Resolve the item as `/roadwork-intentify` does (item name, folder, file, or the
item touched in this session; ask which only if ambiguous). Then:

- `intent.md` exists and its status line reads **accepted** (or the
  user says in this session that it is accepted — record that as the
  acceptance, with date). A draft intent is not a basis for a spec:
  say so, offer `/roadwork-intentify` to finish it, and stop.
- **Which mode.** If `spec.md` and `plan.md` are placeholders, this is
  the first-time mode. If both exist with an accepted status line, this
  is the **reconsideration mode** (a reconsideration run) — say so in the first line of the reply,
  before any file is written, and follow §1b, §3b and the reconsideration
  paragraphs of §2–§4 as well. "Failed onroad as a cohort member is not
  the only origin case" (Operator, 2026-09-11): a failed or abandoned
  build, a cohort revert note, a changed blocker or dependency, an
  amended intent, a navsanity run's cross-notes, or the Operator's
  plain wish to rethink all arrive here the same way.

## 1. Gather — facts are yours, decisions are the owner's

Read the whole folder and everything the intent cites. Then, before
writing a line of spec, assemble the constraints that will bind it:

- **Project law**: the project's law (its `CLAUDE.md`), the path-scoped
  rules that match the files the work will touch, the consulted law
  docs the law points to, the project scope, as the law states it.
- **The canon**: the project's canon, consulted generally for anything the work
  does outside the project (reviews, shipping).
- **Skills in force**: list every skill available in this session by
  name, as installed in the project's `.claude/skills/` on the date of
  writing. Each skill that governs an aspect of the work —
  security, compliance, UX, brand, voice, completion discipline — is
  a constraint on the spec and is named in it. For an item whose work writes code, the builder's code ruleset — `.claude/agents/builder.md`, its Scope section — is a constraint on the Design and is named under Constraints applied; a documentary item is not bound by it.
- **The destination's intent**: when the item file carries a **Destination:** line, read `destinations/<destination-slug>.intent.md` in the register before a line of spec is written, and, where that intent's Atlas line names an atlas, `atlases/<atlas-slug>/intent.md` as well, and that atlas's `charter.md` where its folder holds one; the spec's header records each reading on its Destination intent line — the file, the date, what it bound — or `none` for an item under no destination. The charter's reading goes on the header's `Atlas charter:` part, after the Atlas intent; a spec whose Atlas intent part reads `none` carries `Atlas charter: none.`, as does one whose atlas's folder holds no `charter.md` — the file's presence decides, never `atlas.md`'s source line. Whether the spec departs from the charter is the session agent's reading by meaning, with no threshold and no script; in doubt, the skill says so in one line and the Operator decides. This skill never rewrites, edits, moves or interviews the charter. A destination without an intent file (made before the destination skill wrote one): the line reads `none — the destination has no intent file`, the reply says so in one line and offers `/roadwork-destination <destination-slug>` (its update interviews the intent first), and the run proceeds — the reading is enforced by nothing, as the map is.
  **The folder's charter**, for every work item: with the levels above the work item, before a line of spec is written, the skill reads the folder's charter first — `charter.md` at the roadwork folder's root, its presence deciding — before the atlas's charter where one is read. A work item under no destination is under no atlas, and so is one whose destination names none: for it the folder's charter is the only terms. The rules on both charters are the constitution's bullet "Charters". The reading goes on the header's `Folder charter:` part, after the atlas's part — the file, the date, what it bound; `Folder charter: none.` where the folder holds none. Over a missing charter nothing is asked or refused, and the hand-back offers the charter skill once (§4). Where the two charters differ, the atlas's holds for work under that atlas; following it is no departure. A departure from the folder's charter is named under "Constraints applied" with its reason, as one from an atlas's is. A spec with no folder part stays in form until this skill's reconsideration writes it whole again, which then writes the part; no skill rewrites a spec for the folder part alone.
  Why the intent above: the destination is the level above the item, and its intent says what the destination is for, so the spec is written knowing it — a requirement that serves the item but not its destination is seen before it is built, not after. The destination's intent is read before anything is written; its reading is recorded so the spec says what bound it; one level up is the minimum, not a limitation — the atlas's intent above the destination is read too where the destination names one, and the spec may read further up.
- **The map**: when the item file carries a **Map:** line, read
  `maps/<map-slug>.md` in the register; the plan's steps follow its Process — a
  step that serves a Process step keeps that step's order and names it, a
  step with no counterpart keeps its own place — and the spec's Stack
  section names the map's Stack section as its reference, the plan's
  Invokes marks read against it (§2, §3). When the item names no map,
  say so in one line. For a work item of a job, the map read is the job's
  version's, `destinations/pre-mapped/<slug>/<n>/map.md`, never `maps/<map-slug>.md`;
  the job is the item's **Destination:** line, its `job-of` and `job-of-version` giving `<slug>` and `<n>`.
- **The guidebooks**: read the item file's `**Guidebooks:**` line, then run
  `node <guidebook skill>/scripts/guidebooks.mjs drawn --item <item folder>`,
  the item's folder given as an absolute path, a path from the working
  directory, or a path from the roadwork folder; it prints the guidebooks
  the item's destination draws on.
  Read every guidebook the line names and every file `drawn` prints, whole.
  A line `<slug> — archived` or `<slug> — no such guidebook` is said in
  one line, that guidebook is not read, and the gathering goes on. Where
  `drawn` prints `none`, it adds no guidebook to read.
  If `drawn` prints a refusal, say it in one line and proceed as with
  `none`; nothing is blocked.
  The spec names them on its `Guidebooks read:` header line and under
  Constraints applied; the plan names them on its Stack section's
  `Guidebooks read:` line. Both `Guidebooks read:` lines list the
  guidebooks in the order `drawn` prints them, then any other the item file names. A requirement or design that departs from a
  guidebook read is said in one line, with its reason, in the spec and the
  hand-back. A guidebook is enforced by nothing: no step blocks, refuses or
  warns because no guidebook exists, the item file carries no Guidebooks
  line, or none is drawn on.
- **The referent**: when the item file carries a **Referent:** line, read it; a referent that resolves to a folder on disk from the project's root is a folder referent, named in the spec as a source by that path; any other is a named referent, and the spec names, per item, the listing the check reads for it (`--listing`); an item without the line has `Referent: none`.
- **The standards**: when the settings file names `standards-folders` (`node <config skill>/scripts/config.mjs get standards-folders`, the config skill's read; empty where a project keeps none), read every file in every listed folder, subfolders included — coding standards, brand, styling and the like, in the project's own structure; a file that is not text (an image, a PDF) is named by path as present and not read; each file that bears on the work is a constraint on the spec, named under "Constraints applied" with the file's path and what it constrained; a listed folder that is empty or missing is said there in one line. The intent names the standards that bind; the spec inherits them and adds what the intent did not see.
- **Coding standards in two places, reading both**:
  - Read both sources where `standards-folders` is set and a guidebook read carries a `## Coding standards: <language>` part.
  - Presume the two complementary; read both as guidance.
  - Which standards file speaks to which language is the session agent's reading.
  - The two seem to differ when, for one language, both speak to one point and cannot both be followed.
  - Standards other than coding standards are not compared.
- **Coding standards in two places, the ruling**:
  - Read every `**Standards ruling**` line already on the item file; a difference it rules is not asked again.
  - Name each ruling read under the spec's Constraints applied, with what it settled.
  - Put each other seeming difference as one numbered question, quoting both passages with their paths, in the gap round of §2b, which runs for it.
  - Give that question no recommendation: the ruling is the Operator's, the one exception to one recommendation per question; settle nothing silently.
  - Append the ruling at the end of the item file, as its other dated lines are: `**Standards ruling (<date>, the Operator):** "<their words>" — <the guidebook's path>; <the standards file's path>`, both paths from the project's root, such as `roadwork/guidebooks/<slug>.md; standards/<file>`.
  - A ruling holds for this item alone; it reaches no other work item.
  - No skill writes to a guidebook or a standards folder because of a ruling.
- **The codebase**: the files, configs, scripts and records the change
  touches; what other items in `roadwork/todo/` and `roadwork/feature/`
  already claim, and the item's own frontmatter — every `blocked-by` and
  `external` is a concern until cleared, every `blocking` a consumer of
  the spec;
  or depend on. Use sub-agents for breadth; never ask the owner for a
  fact you can read.
- **Prior art — searched by default, routine by ground**: the session agent's own knowledge of how a thing is best done is a dated sample and cannot be checked from inside; it is a hypothesis, never the source of a design. So before the Design is drafted, each consequential design decision — an approach, a structure, a dependency, an interface, a protocol, a tool — is either routine on a ground another reader can check, or searched. Routine means one of three grounds, named in the spec: a working instance in the project the Design reuses, by path; a dictating source — the intent's constraints, the standards folders, a guidebook, the map; or no alternative of consequence — one reasonable way, or a choice that changes nothing anyone would care about (a rename, a text edit, a documentary change whose design is wording). "Already known" is not a ground. Every other decision is searched: dispatch the host's `researcher` agent, one or several (the constitution's Sub-agents bullet; its instruction file `.claude/agents/researcher.md`), to find how it is done now by actively maintained projects (a release or change within twelve months) under a clear license (a license file naming one the project may use; no file, no candidate) and in current documentation; depth and the number of candidates follow the decision's weight, the session agent's judgement as effort is. Each returns, per decision, in one shape: the candidates (name, address, license, last release or change date), each one's approach in bullets, its dependencies, its known issues; "none found" as a return. Compare them and draw the Design from what proves out; where the search contradicts what the agent believed, the search wins unless the intent or the standards say otherwise, and the contradiction is recorded. The spec draws designs — approach, interfaces, pitfalls — never code; each borrowing is named by its source and tagged `[proposed]`; prior art never adds scope. Under Constraints applied, state that anything taken verbatim at the make is license-compatible and attributed. Where nothing is found, or the host offers no outside search, the entry says so and the Design proceeds; the search informs, it never blocks.
- **Outside dependencies**: for every step's lands-as place, every tool invoked and every act by another party, what must be true first that the session agent cannot make true and that will not come about in the due course — the rule's test (the Frontmatter bullet). A fact, gathered and stated in the spec's Dependencies section, the observed-by part a command where one can decide it, never printing a credential; never asked of the owner as a decision. One entry per out-of-band act — an account on Cloudways is one entry, a token scoped for that account's access another; never one per party or per service.

Where two constraints contradict, or a constraint cannot be satisfied
by this change, that is an **area of concern**: record it with the
policy's owner (the Operator, the canon's keeper, a named rule) — do not
resolve it silently and do not pick a side.

## 1b. Reconsideration — the evidence

In a reconsideration run, gather besides the law and skills **everything
dated after the spec's acceptance**: the item's `GATES.md` (met, unmet
and abandoned gates with their evidence); a cohort revert note; changes
to `blocked-by`, `blocking`, `external`; an amended `intent.md`;
cross-notes from a navsanity run or other items; the Operator's words
in this session. The list is open-ended; the rule is "anything dated
after the spec". Every piece you rely on is cited in the changelog.

## 2. Write `spec.md`

Replace the stub whole. Form:

```
# Spec: <title from intent.md>
Status: proposed. From: intent.md accepted <date>. Author: the session agent for <owner>.
Skills in force: <name, …, as installed in `.claude/skills/` on <date>>. Law in force: <the law's file, rules matched>.
Destination intent: <destinations/<destination-slug>.intent.md read <date> — what it bound> | none. Atlas intent: <atlases/<atlas-slug>/intent.md read <date> — what it bound> | none. Atlas charter: <atlases/<atlas-slug>/charter.md read <date> — what it bound> | none. Folder charter: <charter.md read <date> — what it bound> | none.
Referent: <path or name> — <what it bound> | none
Guidebooks read: `<guidebook-slug>`, `<guidebook-slug>` | none

## Problem restated
<one line, then bullets, from the intent, in its terms>

## Requirements
R1. <observable requirement> — satisfies: <intent outcome or constraint>
R2. …
(Every requirement traces to the intent; anything the intent did not
ask for is marked "added — why".)

## Frozen parts
R<n> freezes <part>; left unexamined. <the reason, in the sentence after it>
(A requirement that fixes a part of the product byte-equal to a prior version is written `R<n> freezes <part>; left unexamined`, the reason in the sentence after it; every such requirement is listed here; `None` where none.)

## Design
<in bullets — what changes, where: files, folders, records, channels, configs; the
shape of each change; interfaces touched; what is explicitly out>

## Prior art
P1. <design decision> — routine: reuses <path> | dictated by <intent §, standard path, guidebook, map> | no alternative of consequence, <why>
P2. <design decision> — searched: <candidates, name — address — license — date> — drawn: <what, from which> — rejected: <what, why> | none found | no outside search on this host
(One entry per consequential decision of the Design; a decision with no entry, or a routine entry without its ground, is a finding of the round.)

## Stack
Reference: the map <map-slug>'s Stack section | the requirements file's Stack section (no map) | none (no map, no requirements file section)
Changes of this spec: <its extensions or modifications of the reference> | none

## Constraints applied
<each skill and law that shaped the design, and how — one line each; the destination's and the atlas's intent where either constrained; the atlas's charter where it constrained, and each departure from it, with its reason; the folder's charter where it constrained, and each departure from it, with its reason; each guidebook read, by path, and what it constrained or that it added no rule; each departure from one, with its reason; each standards ruling read from the item file, and what it settled>

## Dependencies
D1. <what must be true> — who acts: <the party or the item> — observed by: `<a command>` | <a named human observation> [supported: …]
D2. …
(Out-of-band dependencies only — the rule's test; a due-course pause stays in the plan's "lands as" clause. Stated flatly: no options, no owner slot. "None" only if true. An entry is never an area of concern unless its clearing is itself contested; then the concern names the entry. One entry per out-of-band act, never per party or per service — an entry that bundles two acts is two entries. Observed by: a command is the whole observed-by part in one backtick span, run as written in the item's folder, exit 0 as pass, bounded by a wait, tested at acceptance and before a make; anything else is prose, the Operator's word, never a failure, a span beside words prose too; an act that is itself the only test names the first real act; a command reads a credential only into its own process, from a file by path or from the environment, prints none, and carries no URL and no value inline — the skill writes no such line.)

## Areas of concern  ← the owner works these first
C1. <concern> — policy: <which>; owner: <who resolves>; options: <a / b>
C2. …
(Contradicting policies, unsatisfiable constraints, risk the
organization classes as higher than routine. "None" only if true.)

## Open questions
<a list, from intent.md: each answered here (say how) or carried forward (say why)>

## Acceptance criteria
A1. <how anyone verifies R1 is met — an observable check>
…
```

Rules: ids and hashes machine-read; dated claims; the owner's words
kept where they decided; no implementation steps (those are the plan).

**Tags.** Every requirement line ends with `[supported: <intent
section>]`, `[proposed]` (your decision) or `[open]` (unresolved), and,
where the intent distinguishes, `(mandatory | preference | possibility |
exclusion)`. Nothing is added silently: no scope, constraint,
implementation choice, date, budget, responsibility or success measure
the intent did not give, unless marked `[proposed]`. A Dependencies entry is tagged the same way.

**The Stack section.** The Reference line names what the plan's marks
are read against: the map's Stack section where the item carries a Map
line (`maps/<map-slug>.md`; for a work item of a job, its version's `map.md`), the destination's requirements file's Stack
section where it carries none and
`destinations/<destination-slug>.prd.md` has one, `none` where neither;
the reference is read before the plan is drafted.
`Changes of this spec:` carries the spec's own extensions or
modifications of the reference, or `none`; the guidebook the reference
copies from is never changed by them.

**The optional eighth heading**,
"Execution sequence, review points, handoffs", is written when the work has an order, a review point, or a
handoff between parties that the plan's steps alone would not capture;
state that need in one line under the heading.

**Readiness** on the status line: `proposed (drafted)`; `accepted
(approved)`; `ready for execution` (accepted, no blocking open decision,
the go given). Name which open decisions block all execution and which
only a later stage.

**A settled decision of the intent is reopened only with a named
contradiction, omission, or feasibility concern** — recorded as a
**proposed change to the intent** in the hand-back, never applied in the
spec.

## 2b. Gap round — only when a material gap exists

After the draft, if a specification-level gap remains — a missing
decision that stops the intent being actionable or verifiable — put the
gaps to the Operator as one round in the `/roadwork-intentify` form, closed as `/roadwork-intentify` §2 closes a round: for
each, what is unresolved, why it matters, your recommendation or
options. Never a question the intent already answers. The draft is
written first, with the affected sections marked **provisional**. No
gap, no round. "An unanswered question is not permission to assume."

## 2c. Spec verification round — fresh eyes, once

After the draft (and the gap round if any), dispatch **eight fresh
sub-agents in parallel**, one question each, every one given only the
paths of `intent.md` and `spec.md` and its question, with this brief:
"You are a fresh reviewer with no other context. Read these two files:
<paths>. Answer this one question: <question>. Give a numbered list of
findings, each with the file and line it points at; say 'clean' if
none. Do not rewrite anything. Do not read any other file." The eight
questions, verbatim:

**Where the host runs workflows**, the eight run as one workflow — one agent per question, given the same two paths and the same brief, each returning its findings in one shape: file, line, one sentence, an empty disposition slot; at most eight; "clean" as none — each dispatched as the host's `reader` agent (the constitution's Sub-agents bullet; its instruction file `.claude/agents/reader.md`), on the model family the settings key `subagent-reader` names (its default where empty), at the effort the session agent judges for the documents at hand; where the workflow route cannot name the host's agent, the round runs as sub-agents instead, so `reader.md` is loaded. The round's record below is still written by the session agent from the run's journal; the dispositions are its own, the journal holds none. Where the host runs none, or the run is declined, the eight run as sub-agents as the brief says, bounded the same way; no round is lost to it.

1. Traceability both ways — does every material commitment in the intent appear in the spec, and does every consequential requirement in the spec trace to the intent or to a line marked [proposed]? List every gap in each direction.
2. Silent additions — does the spec add scope, constraints, implementation choices, dates, budgets, responsibilities, or success measures that the intent did not give, without marking them [proposed]? List each with its line and what in the intent it stretches.
3. Verifiability — for each requirement, can it be verified as the acceptance criteria say (name the criterion, or "uncovered"), and is any threshold or number one the intent did not give? List the uncovered and the invented.
4. Reopened decisions — does the spec reopen, weaken, or contradict a decision the intent states as settled, without naming a specific contradiction, omission, or feasibility concern? An "Areas of concern" entry offering options on a settled point counts unless it names such a concern. List each, quoting both lines.
5. Executability — could someone carry out the work from the spec alone without inventing a consequential requirement? Name each thing they would have to invent or decide, with its section.
6. Out-of-band dependencies — does the spec name, in its Dependencies section, every act by another party or outside event without which the work cannot complete and which will not happen in the due course of the project's own operation, with who acts and how its completion is observed; and is any due-course pause (a deployment, a reboot, a wait on another party's answer) wrongly listed as one; and is any entry one that bundles two acts, which is two entries; and is every observed-by command one span, printing no credential, carrying no URL or value inline? List each omission and each wrong entry.
7. Designs from own knowledge — which decisions of the Design have no Prior art entry, or a routine entry whose ground is not one of the three (a reused instance by path, a dictating source, no alternative of consequence), or a searched entry naming no source? List each with its line.
8. Output style — read also the section "Output style" of the constitution, the file the Prerequisites found. Which lines of spec.md break a limit of that section? Leave out what the section leaves alone. List each with its line and the limit it breaks.
This reader is given the constitution's path as a third file.

Wait for all eight. Then work every finding: incorporate what holds,
reject what does not with a one-line reason, and record the round at the
end of `spec.md` as `## Verification round <date> (spec)` — the questions
asked, `Findings: n. Incorporated: n. Rejected: n.`, and each finding's
disposition. One round per document; never re-run.

**In a reconsideration run** the new `spec.md` opens, under its status
line, with a dated `## Reconsidered <date>` changelog — one line per
change: what changed, in which section, why, citing the evidence. A
requirement may change only when `intent.md` changed or the evidence
shows the requirement wrong, and each such line is marked
**requirement change** for the Operator's acceptance; design, concerns,
open questions and acceptance criteria may change freely. The rest of
the file is written whole in the form above, the header's `Folder charter:`
part included where the spec had none; the previous text is not
kept — the register's history holds it. The Dependencies section is
re-stated from the evidence since; the Stack section is rewritten whole,
its Reference as it reads then; a cleared or newly set `external` is
cited in the changelog. Status: proposed.

## 3. Write `plan.md`

Replace the stub whole (first-time) — or, in a reconsideration run,
rewrite it with the same dated `## Reconsidered <date>` changelog at the
top and **proven work kept proven**: every gate the item's `GATES.md`
shows met is carried with its `EVIDENCE:` line intact and stays checked;
only unmet or abandoned gates are rewritten; new gates are added as
needed; the Stack section rewritten whole, its marks re-made against the
spec's Reference as it reads then; the status line reads "reconsidered
<date>; proposed". The plan is the spec's order of work and its
evidence. Form:

```
# Plan: <title>
Status: proposed. From: spec.md <date>. Runs under /unlazy.

## Order of work
1. <step> — needs: <prior steps or nothing>; touches: <paths>;
   lands as: <where the step's work goes, in the project's own words>
2. …
(One "lands as" line per step, in the project's own words, the step's prose free beside it: where the step's work goes — a folder, a place in the project's own flow, the register for the register's own records; read by no skill or script.)

## Stack
Guidebooks read: `<guidebook-slug>`, `<guidebook-slug>` | none
Reuses: <the assets relied on, by path — a checker by path and its modes; or "none">
Creates: <the assets written and where they live; or "none">
Invokes: <the tools called — an MCP server, a CLI, a host tool, a vendor's service — each followed by its mark: (preferred — <guidebook-slug>) | (preferred — the map's own) | (departure: <reason>) | (departure: the intent's — <where>) | (no preference stated); or "none">
Changes of this plan: <its extensions or modifications of the spec's Stack reference> | none
(An asset is what the project holds with a path in the tree; a tool is a capability invoked from outside it — kept in the tree is an asset, callable only is a tool. Created assets live in the item's folder. Anything missing today is named on its line as a dependency: a `blocked-by` or an item of its own, before the go. A small item-only asset is a step of the plan; a reused one is its own item and a `blocked-by`; the plan says which. The marks are read against the spec's Stack Reference, on the Invokes line only: preferred — the reference names this tool for this purpose, from a guidebook's copied Stack section or from the map's own words, or the Stack section of a guidebook the destination draws on names it, cited as one copied by a map is, `(preferred — <guidebook-slug>)`; departure — the reference names another tool for the purpose and the plan calls this one, the reason given, proposed in the hand-back and decided by the acceptance; the intent's departure — the reference names another tool for the purpose and the intent's Constraints name this one, the Operator having asked for it, where, named in the hand-back and not proposed; no preference stated — the reference names nothing for the purpose, the reference is none, or no guidebook with a stack has been written; nothing is a departure where there was nothing to depart from. The tools on the Invokes line are separated by semicolons, each tool's mark the last parenthesis of its entry, a reason holding no semicolon. The plan carries no Reference line: the reference is the spec's.)

## Gates
- [ ] G1: <outcome of step 1, observable>
  VERIFY: <measurement | inspection | demonstration | review | reference example | automated check>
  CHECK: <command that fails if the outcome is not met>
  EXPECT: <success-only marker>
  EVIDENCE: pending
- [ ] G2: <a manual outcome no command can decide>
  VERIFY: <the review criteria>
  APPROVER: <the approval authority, where established>
  EVIDENCE: pending
- [ ] G<n>: the document agrees with its folder referent (the reality gate)
  VERIFY: automated check
  CHECK: node <audit skill>/scripts/check-referent.mjs --document <path> --referent <path> [--allow <path>]
  EXPECT: OK referent
  ALLOWED: <path> — <reason>
  EVIDENCE: pending
- [ ] G<n>: the test the builder leaves for the risky logic passes (optional)
  VERIFY: automated check
  CHECK: <the builder's test, run as it was left>
  EXPECT: <its success marker>
  EVIDENCE: pending
- [ ] G2: …
(One gate per acceptance criterion at least; manual gates only where no
command can decide. Every gate names its verification kind in `VERIFY:`
— measurement, inspection, demonstration, review, reference example, or
automated check — and a manual gate its `APPROVER:` where established.
Never a numerical threshold the intent did not give. Lint the ledger:
node <unlazy>/scripts/gate-lint.mjs — it accepts both keys.
The reality gate: the plan of an item with a folder referent carries it, written in the plan's Gates by `/roadwork-specplan` — the document the item's product, the referent the spec's folder; no per-item checker is needed for it; each `--allow` path and its reason on an `ALLOWED:` line under the gate, one per path.
The optional gate: taken only where the spec writes risky logic — a branch, a loop, a parser, money or security — and struck otherwise; the make's default is unchanged.)

## Batching and governance
<a list: where each change goes; who approves>

## Concerns that block the build
<a list: the spec's areas of concern that must be resolved before step 1>
```

Gates are written to be run with the unlazy checker; copy the `Gates`
section into a `GATES.md` when the build starts. Write the lint result
into the plan's status line.

## 3c. Plan verification round — fresh eyes, once

After the plan is drafted, dispatch **seven fresh sub-agents in
parallel**, one question each, given only `spec.md` and `plan.md` and
its question, with the same brief. The seven questions, verbatim:

**Where the host runs workflows**, the seven run as one workflow in the same form as the spec's — one agent per question, given `spec.md` and `plan.md`, the same shape and cap, each dispatched as the host's `reader` agent (its instruction file `.claude/agents/reader.md`) on the family `subagent-reader` names at the effort the session agent judges, the round run as sub-agents instead where the workflow route cannot name the host's agent, the record the session agent's from the journal, sub-agents the fallback. The plan's round is its own run: the plan does not exist when the spec's round runs; both rounds share one run only on a re-run.

1. Coverage both ways — does every acceptance criterion have at least one gate, and does every gate trace to a criterion? List the orphans in each direction.
2. Honest oracles — can each CHECK actually fail? Name any oracle that cannot fail, any EXPECT that copies a supplied number, and any manual gate a command could decide.
3. Order and landing — does each step need only earlier steps, and does every change land where the batching rule allows, nothing shipping alone? List the violations.
4. Ownership and blockers — are the concerns that block the build named before step one, and does any step touch a path outside what the item owns, and is every Dependencies entry named before step one, as a dependency and not as an area of concern? List each.
5. Stack — does the plan name every asset it reuses or creates and every tool it invokes, and is each one missing today a named dependency or item, and is every tool on the Invokes line marked against the spec's Stack reference, every departure reasoned?
6. Output style — read also the section "Output style" of the constitution, the file the Prerequisites found. Which lines of plan.md break a limit of that section? Leave out what the section leaves alone. List each with its line and the limit it breaks.
This reader is given the constitution's path as a third file.
7. Intent outcomes — would meeting every gate make each intent outcome observably true? List each outcome no gate would show.
This reader is given `intent.md` and `plan.md` only, in place of the two files above, never `spec.md`.

Wait for all seven; incorporate or reject each finding with a reason;
record `## Verification round <date> (plan)` at the end of `plan.md` with
the counts. One round per document.

## 3b. Ending the previous go (reconsideration only)

A reconsidered spec is proposed, not accepted, and the previous go ends:
clear the item's `in-process` and `gated` (the latter with its `**Gated cleared (<date>, by the reconsideration):** <what now holds>` line on the item file where it was set), remove its `working.md` line if present,
and set the item file's status line to "reconsidered <date>; the
previous go ended; awaiting acceptance and a new go". Say so in the
reply. Where the item file's last `**Rethink due` line has no `**Rethink done` line after it, append `**Rethink done (<date>, by /roadwork-specplan):** reconsidered`.

## 4. Hand back — concerns first

Order of operations: draft `spec.md` → gap round if needed → spec
verification round → incorporate → hand back the spec; draft `plan.md` →
plan verification round → incorporate → hand back both. The hand-back
reports each round's finding count and how many were incorporated, and
names every **requirement change**, every **proposed change to the
intent** and every **departure** the plan's Invokes line marks — a
proposed decision, decided by the acceptance; one marked the intent's
named, not proposed — before the concerns. It repeats the spec's `## Frozen parts` list and the reality gate's allowed paths, each with its reason, verbatim under the words "Left unexamined". Readiness: drafted is not approved;
approved is not ready for execution; "Execution requires separate
authorization."

Reply with the areas of concern first, each with its owner and the
decision it needs; then the requirements in one line each; then where
the files are; then `spec.md` and `plan.md`, shown as the constitution's part "The document before the offers" states, before the offers. In a reconsideration run, name the mode, the changelog
and every **requirement change** before the concerns. Ask the owner to review the spec against the idea: does
it solve the stated problem, and are the intent's open questions
answered or carried forward? **Do not build. Do not start `/unlazy` on
the plan** until the owner accepts the spec — a human makes that call,
consulting a technical lead for anything classed as higher risk. Record acceptance as a status line change in `spec.md` and `plan.md`, and in the same act write the Dependencies entries' keys as the rule's Frontmatter bullet says (`blocked-by` on both sides for an entry another item satisfies; `external` and the item file's `**External set**` line for an entry another party satisfies), then the observed-by tests, `node <spec skill>/scripts/observed-by.mjs run --item-dir <item folder> --record acceptance` run, its lines said in the hand-back (acceptance stands whatever they say), then, for each Dependencies entry another party acts on, its notice — the notice of the rule's section "Externalities and their notices", made by whatever means the agent chooses — its record written to a folder made by mkdtemp, never under the item — `what`, `who-acts` and `how-observed` from the entry's `D<n>. <what> — who acts: <party> — observed by: <check>` form split at the two ` — ` labels, its trailing tag left out; `atlas` from the `atlas` key of the item's destination's requirements file, `none` where none; `set-date` the clock as ISO 8601 UTC; `cleared-date` and `cleared-words` null — the notice made with that record, its one result line said in the hand-back — and stop there. Acceptance is not the go: the build starts only when the
Operator says build or runs `/roadwork-make` (ruling 2026-09-10, after the session agent
built on "spec accepted" alone). End by offering the next step as one offer — its sentence, its invocation line and its box (offer form)
— `/roadwork-make <ref> given spec accepted`, the acceptance and the go on one line, or `/roadwork-make <ref>` alone once the spec is accepted — as an offer, never by
invoking it (every skill in the chain ends this way: Roadwork conventions).
Directly above that offer, every area of concern its word settles is restated simply.
Then, where the roadwork folder holds no charter — no `charter.md` at its root — one offer — its sentence, its invocation line and its box: nothing waits on a charter, and the offer runs nothing — "The roadwork folder has no charter; nothing waits on one. Typing this makes one with you:":

`/roadwork-charter folder`

```
O<n>
```

Where the folder holds a charter, this offer is not printed. Over a missing charter nothing is asked or refused.
End with the back offers as `/roadwork-ingest` §5b computes them — up to four, most recent first, as offers only. Then the fact suffix, by the clock (the glossary's **Fact suffix** entry). As a checkbox list where the host has a question tool, blocks otherwise (the terms table's **Offer form** row).

In a chain of several invocations this hand-back is not printed at the unit's end: the run ends at the spec's acceptance, parked, and the chain hands back once (the constitution's part "The deferring chain").

**Files the make will touch.** After the two documents and before the restatement and the offers, under the heading "Files the make will touch", one list: every existing file the make will change and every file it will create, one line each — the path, then in parentheses at most eight words, verb first, what is done to that file, never why. The list is of the project's files the build changes or creates; the chain's own bookkeeping is left out — the item's folder and everything the lifecycle writes there (the item file, the spec's and plan's status lines, the ledger, `base.json`, the checker and its records), the register's `ordering.md` and `working.md`, and any folder a check makes outside the project; a product the build writes elsewhere in the register (a guidebook, a graduated document) is a project file and is listed. Where nothing remains, the list is the one line "none: the build writes only the chain's own records". Drawn from the spec's Design, the plan's "touches:" clauses, the Stack's "Creates:" line and the files the gates' commands name; a file no document names by path is listed by its function, one line per file where the plan knows them one by one, one line for a group otherwise ("Script(s) to sort and combine the data"). Before printing, compare the list to the plan's lines: every path a "touches:" clause, the "Creates:" line or a gate's command names is in it, the excluded bookkeeping apart. The list binds nothing and is printed, never written to a file; the make's hand-back and the archive round do not reprint it.

After writing, the files are saved in the register.

## Provenance

The spec and plan are logged with the skills and law in force at
writing (the skills by name, as installed in the project's
`.claude/skills/` on the date of writing). The prompt that produced them
is this skill as installed on that date. A non-interactive trigger — a job
firing when an intent is accepted, running this pass with the
organization's skills loaded and saving `spec.md` in the register — is
the intended end state; until it exists, run this skill by hand.
