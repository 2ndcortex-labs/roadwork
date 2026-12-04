---
name: roadwork-nav-to-destination
description: Navigates one destination into a group of items with a sanity todo last.
when_to_use: Use when the user says /roadwork-nav-to-destination <destination-slug>, "navigate to this destination", "break this destination into items".
argument-hint: <destination-slug>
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

# roadwork-nav-to-destination — a destination becomes a trustworthy group of items

Roadwork conventions: `roadwork-constitution.md`, its terms table and its glossary (the Destinations
bullet). Input: only a destination slug — the destination is
`destinations/<destination-slug>.prd.md` in the register's
`destinations/`, made by
`/roadwork-destination`. Anything else — a path, a pasted document, no
argument — is refused in one line, with the offer of `/roadwork-destination
<slug>` (which saves a document as `destinations/<slug>.source.md` and
interviews it into a destination). Output: a
group of items, a block in `ordering.md`, and a sanity todo. "Always
creates a sanity todo … to allow operater to validate prd group"
(Operator, 2026-09-10).

## 1. Read the destination

A batch (`ref && ref`) is refused here: one destination at a time; a
non-slug argument refused as above.

**A pre-mapped destination, before anything else.** A destination whose
requirements file carries the `pre-mapped-state` key is pre-mapped: it is
never navigated, and holds no work items. The navigation is refused, nothing
is written — no work item, no line in `ordering.md` — and the reply reads:

```
Refused: <destination-slug> is a pre-mapped destination; only its jobs are navigated.
```

**A job, before anything else.** A destination whose requirements file carries both `job-of` and `job-of-version` is a job, navigated as any destination.
- It never tests the pre-mapped destination's state: an open job is navigated, its pre-mapped destination withdrawn or not.
- Read the job's two files; its `## What differs` part holds the job's own facts.
- Read the version's documents in `destinations/pre-mapped/<pre-mapped-slug>/<n>/`, `<n>` the `job-of-version`: `intent.md`, `prd.md`, `map.md`.
- Never read the draft: the version's `prd.md` requirements are the job's requirements, and the version's `map.md` its map.
- Levels are read from the version's requirements, as for any destination.
- A document lacking from that folder stops the navigation; nothing is written, and the reply names the first lacking:

```
Refused: version <n> of <slug> lacks <file>; the job <job-slug> is not navigated.
```
In that line, `<slug>` is the pre-mapped destination's.

One key set without the other, one absent or empty, reads as an ordinary destination, navigated as one; the reply says so in one line, `<slug>` here the half-set destination's own slug:

```
<slug> names half a job pointer; it reads as an ordinary destination.
```

**The atlas's status, before any decomposing.** Read the status of the
atlas the destination's `atlas` key names, as the constitution's bullet
"Atlases" says. A destination under no atlas, or under an atlas that is not
open, is touched by no status. Where the atlas is not active — pending or
suspended — no work item is filed: the navigation is refused, nothing is
written, and the reply reads:

```
Refused: the atlas <atlas-slug> is <status>; no work item is filed for <destination-slug>.
```

**O1** — Typing this shows the atlas's checklist, then activates it on your word:

`/roadwork-atlas <atlas-slug> status active`

```
O1
```

Under an active atlas the navigation proceeds as below.

**The intent above.** The destination is the level above every item this
skill files, and its intent, `destinations/<destination-slug>.intent.md`, is read
first — before the PRD, before anything is written — because the group is cut
from the PRD's requirements but judged against what the destination is for; the
sanity todo records the reading on its **Destination intent read:** line, and
every filed item says on its Destination line that the intent was read;
one level up is the minimum, not a limitation: the atlas's intent the destination's
names may be read as well, and with it that atlas's charter, where the atlas's
folder holds `charter.md`. A destination without an intent file (made before
the destination skill wrote one): the sanity todo's line reads
`none — the destination has no intent file`, the reply says so in one line and
offers `/roadwork-destination <destination-slug>` (its update interviews the intent
first), and the navigation proceeds — the reading is enforced by nothing.
Whether the atlas has a charter is the file's presence in its folder.
Whether the charter bears on the group is the session agent's reading by
meaning, with no threshold and no script; in doubt, the skill says so in one
line and the Operator decides; no requirement is dropped and nothing is refused
on the charter's account. This skill never rewrites, edits, moves or interviews
a charter, the folder's or the atlas's.
Where it reads further up than the destination, it reads the folder's charter
first — `charter.md` at the roadwork folder's root, its presence deciding —
before the atlas's charter, as it reads an atlas's. The rules on both charters
are the constitution's bullet "Charters". Where the two differ, the atlas's
holds for work under that atlas; following it is no departure. A departure from
the folder's charter is said in one line of the reply, with its reason. Where
the folder holds none, the sanity todo records `; folder charter: none`;
nothing is asked or refused over the missing charter, and the hand-back offers
the charter skill once (§7).
Then the PRD, `destinations/<destination-slug>.prd.md`, whole.

Read it whole. Its requirements are its numbered list (the fixed form
`/roadwork-destination` writes); where a destination made by hand lacks one,
number them yourself and say so. A
requirement is one thing the programme must deliver.

**The guidebooks the destination draws on.** Then, before anything is
decomposed, run
`node <guidebook skill>/scripts/guidebooks.mjs drawn --destination <destination-slug>`
and read every file it prints, whole: the guidebooks the requirements
file's `Guidebooks drawn on:` line names. The sanity todo records them on
its **Guidebooks read:** line. A line `<slug> — archived` or
`<slug> — no such guidebook` is said in one line, that guidebook is not
read, and the navigation goes on. An item cut in a way that departs from a
guidebook read is said in one line, with its reason, in the read-back of §3.
A guidebook is enforced by nothing: no step blocks, refuses or warns
because no guidebook exists or none is drawn on; `drawn` printing `none`,
no guidebook is read, the line reads `none` and the navigation proceeds.

**The map, before decomposing.** Then read the destination's map, whole,
before anything is decomposed: `maps/<destination-slug>.md`, or the map the
requirements file's **Map:** line names; a job reads its copied map, the
version's `map.md`. Note its `## Process` steps and, where it has one, its
`## Waypoints` section. A destination with no map has none to read; say so
in the read-back of §3, and the navigation proceeds. The map proposes; it
enforces nothing (the constitution's bullet "Waypoints").

## 2. Decompose

One item per coherent deliverable: a new capability is a **feature**; a
fix, chore, decision to take, or finding to trace is a **todo** (the road plans test (the terms table's **Road plans** row): done once, or reused when built). For each
item: title in the PRD's words, kind, the paths it is relevant to ("ord seeds
whatever it is relevant to" — its Paths line, where the PRD names them), the requirement numbers it
covers, and its dependencies on other items where the PRD's own ordering
words imply them. Where an existing open item already covers a
requirement, cite it instead of filing a duplicate. Where the paths are in
doubt, mark the item "paths: ask" — "can confirm with operator if any
doubt".

**A job's items.** A job is decomposed along the copied map's Process steps, the version's `map.md`.
- Each step's work becomes items, with the job's own facts from `## What differs` on them.
- Every item's notes name the step it sits under: "under step <n> of the copied map".
- `<n>` is the step's number in the copied Process; an unnumbered step takes its position, counted from 1.
- Each item carries the Destination line of the job and the Map line `<pre-mapped-slug>` (§4).
- Each item covers requirement numbers of the version, as any item covers its destination's.
- The group, its name and its sanity todo are the job's own, by the job's slug.

**A route or a plain breakdown.** A navigation is a route of waypoints or a
plain breakdown; both are whole navigations. A waypoint is a named state
where part of the destination is usable or checkable; the work items are the
travel to it, and a waypoint is never itself worked.
- Where the map lists waypoints in its `## Waypoints` section, propose those, in the map's order, names as the map gives them.
- Otherwise propose a waypoint for each map step whose end is a state someone can use or check; the session agent judges the fit.
- A step that does not fit as a named state gives no waypoint; the read-back names the steps passed over.
- A job draws its waypoints from its copied map the same way.
- Where the destination has no map, propose a plain breakdown and no waypoint.
- In a route every waypoint has at least one work item, and every work item has exactly one waypoint; propose no empty waypoint.
- The sanity todo and a cohortmeister carry no waypoint and count under none.
- A waypoint adds no dependency: no `blocked-by`, `blocking` or `external` is written from one.
- A name is one line, no backtick and no ` — `; a work item may read the same title as a waypoint and is not it.

## 3. Read back — once

One message: the numbered requirements as you read them; the route, before
the proposed items — each proposed waypoint in order, numbered, with its
work items under it — or the words `plain breakdown`, with the map read or
`no map`; where map steps were passed over, one line naming them; then one
line inviting corrections: "Correct, strike or name waypoints here, with a
map or without; a route you name is written as any." The proposed
items (title, kind, home, requirement numbers, dependencies); the
proposed order; every "home: ask" as a question with your
recommendation; then the two questions — anything to add to the notes?
any comments on the reading? Wait once. Fold what comes back ("answers
not required"); a "no" or silence means proceed as proposed. What is
written follows their answer, folded in this order:
1. A strike first: the struck waypoint is dropped, its work items moved to the waypoint the Operator names for them, else to the next waypoint in the order, or the one before where it was last.
2. Then each waypoint the Operator names, with a map or without, placed where they say: it receives the work items whose state it names, by the session agent's assignment unless the Operator assigns them, at least one, taken from any waypoint.
3. A named waypoint for which no work item fits is not written; the hand-back says so in one line.
4. No waypoint is left without a work item; waypoints named for a destination with no map make a route as any.

The hand-back of §7 says which work items moved between waypoints, and why.

Close with three blocks in this order: `go with recos` — nothing to add,
proceed as proposed; `go with recos except:` — proceed except as listed
after the colon; `no, no` — the pair alone, the proposals answered by
hand.

## 4. File every item through `/roadwork-ingest`

For each item, in dependency order, follow `/roadwork-ingest` §1–§4 exactly (the
one item form; this skill adds nothing to it), with:

- notes = the destination's words for that item, verbatim, opened by the
  citation: `From <home>/destinations/<destination-slug>.prd.md,
  requirements <n, n>:` ("prd doc name with path included in every
  derived feature and todo");
- the line **Destination:** `<destination-slug>` (the destination's intent read) under the item's owner
  line — the item's one destination, the group's, its intent read at §1; no frontmatter key;
- on a route, the line `**Waypoint:** <name>` directly under the Destination
  line and above the Map line — the waypoint the item travels to, its name
  bare, as the route names it, no backticks; exactly one per work item; no
  frontmatter key; a plain breakdown writes no Waypoint line, and neither
  does the sanity todo;
- the line **Map:** `<map-slug>` under it when the destination names one —
  inherited by every item of the group; no frontmatter key;
- the filer's reading and the numbered "not decided" list as `/roadwork-ingest` requires; an answer by number
  lands on the derived item's file as `/roadwork-ingest` records it — the same heading, the pairs,
  each answer a summary that loses no meaning, a question back carried in its
  pair (Operator, 2026-09-23);
- frontmatter: `group: [<destination-slug>-<YYYY-MM-DD>]` (today's date;
  one group per destination), `road-level` (`main`, `secondary` or `side` — the item's level within the destination, the session agent's reading of the requirement's weight, put in the read-back of §3 for the Operator's correction, changeable by hand after),`blocked-by` = the items it depends on **plus the
  sanity todo's reference** (filled in at step 6), `blocking` on the
  other side, `blocker` re-derived;
- The item file carries its `**Paths:**` line as `/roadwork-ingest` §3 gives it, when the source names paths.
- For a job: the citation names both files by path, `From <home>/destinations/<job-slug>.prd.md, requirements <n, n> of <home>/destinations/pre-mapped/<pre-mapped-slug>/<job-of-version>/prd.md:`.
- For a job: those requirement numbers are the version's.
- For a job: the notes end with `under step <n> of the copied map`.
- For a job: the lines are **Destination:** `<job-slug>` and **Map:** `<pre-mapped-slug>`, on a route the Waypoint line between them.
- the item's folder under `<kind>/<destination-slug>/`; an existing item cited from `unnavigated/` — or from another destination's folder, on the Operator's word [proposed: a re-navigation's move, the same act] — is moved there in the same act, moved whole.

A navigation should generally exist immediately after a destination is established. Where unnavigated items exist — filed before the navigation existed — they should helpfully inform the navigation, to a degree: read them for the requirements they already answer, cite them, never file them twice (the Operator, 2026-09-18).

## 5. The block in `ordering.md`

In the register's `ordering.md`, one line for the sanity todo, carrying
the destination (`— destination: <destination-slug>`), with the group's
indented block beneath it — the items in execution order
(dependencies first, then `road-level` — `main` before `secondary` before `side` — then your judgment, parallel items adjacent; the block among the other destinations' by `bucket-list-priority` descending, informing the judgement that places it) — placed
whole where you judge the programme belongs. "Section in ordering.md to order group
execution."

On a route the block runs: the sanity todo's line first, heading it as
above; then the work items waypoint by waypoint, in the route's order; inside
each waypoint, dependencies first, then `road-level`, then your judgment.
Cohorts, where a later step files them, sit last in the block, as the
constitution's bullet "Cohorts" says: each cohortmeister with its members
under it; the waypoint-by-waypoint order covers the rest. The listing is an
order of reading and enforces nothing: a work item whose dependency sits
under a later waypoint is listed under its own waypoint, its `blocked-by`
unchanged. A plain breakdown's block is ordered as the paragraph above says.

## 6. The sanity todo — created last

`todo/<destination-slug>-sanity` in the destination's home, filed through `/roadwork-ingest` with
notes = the group list; its `todo.md` carries, after the notes:

- **Destination intent read:** `destinations/<destination-slug>.intent.md`, <date> — the
  reading of §1, recorded; or `none — the destination has no intent file`.
  Where §1 read the atlas's intent, the line adds `; folder charter: charter.md, <date>`
  or `; folder charter: none`, then `; charter: atlases/<atlas-slug>/charter.md`,
  <date>, or `; charter: none`; where it read no further up than the destination,
  the line carries no charter part. A sanity todo with no folder part stays in
  form; no skill rewrites it.
- **Guidebooks read:** the guidebooks read at §1, slugs in
  backticks, comma-separated, or `none`.
- **Group:** every reference with kind and home.
- **Waypoints:** on a route only, directly after **Group:**, the line
  `- **Waypoints:**` alone, then the route as a numbered list, one line per
  waypoint in its order, `<n>. <name> — <reference>, <reference>`, its work
  items' references; the sanity todo itself is under none. A plain breakdown
  writes no such part.
- **Requirement → item:** each numbered requirement and the item(s)
  covering it, or "deliberately dropped: <why>".
- **Item → requirements:** each item and its numbers.
- **Checklist** (for `/roadwork-navsanity` and the Operator): completeness —
  every requirement covered or dropped on purpose; no item without a source;
  kinds and homes right; dependencies consistent (both sides agree, no
  cycle, nothing points up); order workable; group name on every member; on
  a route, every waypoint with a work item and every work item under one
  waypoint.

**A job's map copy.** A job's sanity todo gains one part, placed above the group list — here the `- **Group:**` line, not the notes as a whole: after **Guidebooks read:** and before **Group:**.
- Its heading line, on its own line: `Map copy: <pre-mapped-slug>, version <n>, copied <YYYY-MM-DD>`, the date today's.
- Under it, the text of that version's `map.md`, unchanged, byte for byte, inside one fenced block.
- The fence is a run of backticks longer than any run in the map; the same run closes it.
- The requirement-to-item mapping cites that version's requirement numbers, one sub-bullet per requirement, opening with its number.
- No skill writes to that part again: nothing changes the copy, a new version included.
- Nothing else of the sanity todo changes for a job: its other parts are any sanity todo's.

Frontmatter: `group` the same; `road-level: main`; `blocking` = every other item in the
group; `blocker: yes`. Then write the sanity todo's reference into every
other item's `blocked-by`. It archives only on the Operator's word, through
`/roadwork-verify-and-archive`; "sanity check also for completness" — `/roadwork-navsanity` works
it. Nothing in the group starts before it is verified and archived.

## 7. Save and hand back

Save in the register. Reply with: the destination's path; the group name; the group list
with kinds and homes; the route — each waypoint in order, by name, with its
work items — or the words `plain breakdown`; where the Operator's corrections
moved work items between waypoints, which moved and why, and any named
waypoint not written for want of a fitting work item, in one line; the requirement → item mapping's gaps, if any; the
block's place in `ordering.md`; the sanity todo's reference. End with the
offer, one offer — its sentence, its invocation line and its box (offer form), never invoked: `/roadwork-navsanity <group>` (until that
skill exists: the Operator reads the sanity todo and archives it by
`/roadwork-verify-and-archive`), and the top-most unblocked item in `ordering.md` with its
skill as the next logical item now. Then, where §1 recorded
`; folder charter: none`, one offer — its sentence, its invocation line and its box: nothing waits on a charter,
and the offer runs nothing — "The roadwork folder has no charter; nothing waits on one. Typing this makes one with you:":

`/roadwork-charter folder`

```
O<n>
```

Where the folder holds a charter, or §1 read no further up than the
destination, this offer is not printed. Then the fact suffix, by the clock (the glossary's **Fact suffix** entry). As a checkbox list where the host has a question tool, blocks otherwise (the terms table's **Offer form** row).

The specs this skill writes follow `/roadwork-specplan` §0a — the
Operator's spec-writing guidelines — and get its verification rounds.

## Never

Never build; never interview beyond the one read-back (each item's
`/roadwork-intentify` is its own); never file an item outside `/roadwork-ingest`'s form;
never read a PRD from anywhere but `destinations/`; never make or amend a destination (that is `/roadwork-destination`); never create the sanity todo
first; never archive, move, or strike anything; never a file or folder for a
waypoint, never a waypoint without a work item, and never a `blocked-by`,
`blocking` or `external` written from a waypoint.
