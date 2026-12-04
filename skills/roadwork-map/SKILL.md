---
name: roadwork-map
description: Makes or updates the map to one destination, the way there, with the Operator.
when_to_use: Use when the user says /roadwork-map, "new map", "how do we get there", "here is how we used to do it", "update the map".
argument-hint: "[<destination-slug> <description> | <existing-slug>]"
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

# roadwork-map — a map, made with the Operator

This skill is a tool beside the lifecycle: it runs on the Operator's invocation or as a step of a work item's plan, and an agent never picks it as the way to do work it was asked for.

Roadwork conventions: `roadwork-constitution.md`, its terms table and its glossary (the
Maps bullet). A map is one file, `maps/<destination-slug>.md`, in the register's
`maps/`. It is the way to one destination, one map per destination: what
process, what stack, what judgements, what inputs — and, most helpfully,
how it was done before agents were in the picture. A destination says
what is wanted; a map says how it is reached. A map draws on the
register's guidebooks — standardized knowledge bases, `/roadwork-guidebook`'s —
by copying their relevant parts in, never by pointing at them alone.
`/roadwork-intentify` and `/roadwork-specplan` read the map an item names;
no skill enforces one. A retired map moves to `maps/archive/` by hand;
there is no archive skill.

## 1. Resolve the invocation

A batch (`ref && ref`) is refused here: one map at a time.

- **bare** (no argument): the list of §2. Writes nothing.
- **`<new-slug> <initial description>`**: the destination's own slug — an
  open `destinations/<destination-slug>.prd.md` — not yet in `maps/` or
  `maps/archive/` of any home (a slug is never reused), followed by the
  Operator's words — the interview of §3, the file of §4. A slug that is not an open destination's, or whose destination already has a map, is refused with the reason printed; `the-lifecycle` is the one map that keeps a name of its own, `dogfood-roadmap`'s. A destination
  already has a map when `maps/<destination-slug>.md` exists or its
  **Map:** line names one. A pre-mapped destination's slug is taken, for the
  making of its map and its update, as any open destination's: it is never
  navigated, yet its map is one of its three, made by this skill's own call.
  A job's slug is refused in every making form, a pasted document or a path included: a destination whose requirements file carries both keys,
  `job-of` and `job-of-version`, has no map of its own. Nothing is written, and the reply reads:

  ```
  Refused: <slug> is a job of <pre-mapped-slug>, version <n>; its map is that destination's, and none is made for a job.
  ```

  One key set without the other reads as an ordinary destination, and nothing is said of it.
- **`<existing-slug>`**: a slug already in `maps/` — the update of §4.
- **`<new-slug>` with a document** — a pasted document in the message, or a
  path to one: the entrance of §5, then the interview shortened; a job's slug is refused as above.
- **a document with no slug**, or a path alone: propose a slug in the
  Operator's words and ask once; on their word proceed as above.

**The atlas's status.** Before a map is made or updated, read the status of
the atlas the map's destination names by its `atlas` key, as the
constitution's bullet "Atlases" says. Under a suspended atlas no setup is
done: the call is refused, nothing is written, and the reply reads:

```
Refused: the atlas <atlas-slug> is suspended; the map of <destination-slug> is not made or updated.
```

**O1** — Typing this shows the atlas's checklist, then activates it on your word:

`/roadwork-atlas <atlas-slug> status active`

```
O1
```

Under a pending or an active atlas, or under no atlas, the call proceeds.

## 2. The bare call — the maps

Read the register's `maps/` — `archive/` excluded — and print a count line
(`maps: <n>`) and then one line per map: its slug, its opening
words (the map's own), and the count of open items whose
**Map:** line names it. No navigation state: a map is never done. With no
map in any home — the empty case — print the counts and the offer to start
one, `/roadwork-map <new-slug> <description>`. A bare call writes nothing.

## 3. The interview — the intentify pattern

Read back the Operator's description as given (verbatim), then your
reading of it, marked as yours, and ask the two questions — anything to
add? any comments on the reading? Then the rounds of `/roadwork-intentify`
§2, closed as `/roadwork-intentify` §2 closes a round: the design tree, the frontier asked whole each round, every question
numbered with your recommendation, the facts found by you, never asked;
the decisions the Operator's.

Before the first round, run `node <guidebook skill>/scripts/guidebooks.mjs drawn --destination <destination-slug>` for the destination the map is the way to, and read every file it prints, whole: the guidebooks the requirements file's `Guidebooks drawn on:` line names. A map that keeps a name of its own runs it for its destination. A line `<slug> — archived` or `<slug> — no such guidebook` is said in one line, that guidebook is not read, and the map goes on. Where `drawn` prints `none`, no guidebook is read. If `drawn` prints a refusal, say it in one line and proceed as with `none`; nothing is blocked. A step, a stack or a judgement that departs from a guidebook read is said in one line, with its reason, in the round where it arises. A guidebook is enforced by nothing: no step blocks, refuses or warns because no guidebook exists or none is drawn on.

The root nodes for a map:

- **The destination it reaches** — which destination this is the way to; in one line, then bullets.
- **Guidebooks** — which of the register's guidebooks apply, listed as the
  bare `/roadwork-guidebook` prints them; "none" always an answer; for each
  that applies, whether whole or in parts, and which parts serve which
  section.
- **Before agents** — how it was done by hand, by whom, with what record.
- **Process** — the steps in order.
- **Waypoints** — asked once, after the Process: which states along the
  process are waypoints — named states where part of the destination is
  usable or checkable — each named in the Operator's words, one line, no
  backtick and no ` — `, with the step after which it is reached; your
  recommendation drawn from the steps whose end someone can use or check;
  "none" is an answer and writes no section.
- **Stack** — the destination's requirements file's Stack section read first (`destinations/<destination-slug>.prd.md`; a map that keeps a name of its own reads its destination's) and read back — the guidebooks drawn on and the changes to their stacks, or that the file names none, or carries no Stack section; a named guidebook that resolves to no file, or carries no Stack section, said and asked; then one round of two questions: which guidebooks beyond those the file names this map draws on for its stack, every open guidebook listed as the bare `/roadwork-guidebook` lists them, "none" an answer, one named on the Operator's word copied like the file's, after them, and named on the `Changes of this map:` line as added on the Operator's word; and the map's own extensions or modifications of the copied stacks, "none" an answer. Where no guidebook is drawn on for the stack — the file names none, or carries no Stack section, and the Operator adds none — the map's own stack is asked in their place: the assets the steps use, what the project holds by path, and the tools they call on from outside the tree, in the Operator's words. The guidebooks are never changed by the choice.
- **Judgements** — the calls a person makes along the way, and on what.
- **Inputs** — what the way starts from and consumes.
- **Crossings** — open items, destinations and other maps this one
  touches; read, never written into.

Stop when the frontier is empty; say so and ask the Operator to confirm. Offer `/roadwork-intentify <ref> given confirm` in its own block — the reference §6 would offer — and `confirm` in another, or `confirm` alone when §6 would offer none or the destination is pre-mapped; on the pair, write the file as on `confirm` alone, then run the interview skill in the same turn.
Do not write the file until they confirm.

## 4. Write the map — the fixed form

On confirm, `maps/<map-slug>.md` in the owning home, in this form and no
other:

```
# Map: <title in the Operator's words>
_Map, made <date> by /roadwork-map; open until retired._

<the destination it reaches: one line, then bullets>

**Guidebooks:** `<slug>`, `<slug>` (whole), `<slug>` (drawn on by the destination)

## Before agents
<a list: how it was done by hand>

## Process
1. <step>
2. …

## Waypoints
1. <name> — reached after step <n>
2. …

## Stack
_From guidebook `<guidebook-slug>`, § Stack:_
<that guidebook's Stack section, verbatim>

Changes from the requirements file: <the text of the file's third Stack line after its label, verbatim> | none — the requirements file names no guidebook | none — the requirements file carries no Stack section
Changes of this map: <the map's own extensions or modifications; a guidebook added on the Operator's word named here> | none

## Judgements
<a list>

## Inputs
<a list>

## Changelog
- <date>: made.
```

The `## Waypoints` section is optional: written only where the Operator named
waypoints at the interview, directly after `## Process`, a numbered list in
the order the waypoints are reached, each line `<n>. <name> — reached after
step <n>`, the step a number of the Process. Where the answer was "none" the
section is not written. A map without it stays in form: it is read as
before, and no skill rewrites it to add one; the navigation draws waypoints
from its Process instead (the constitution's bullet "Waypoints"). The
section enforces nothing.

(The copied Stack sections and the first Changes line are separated by one blank line; the two Changes lines are adjacent; where the map's own stack stands in the copies' place it is a list, then one blank line, then the two lines.)

The **Guidebooks:** line names every guidebook read: every guidebook this map draws on, and every one the destination draws on that was read — "(whole)" after
one included by reference, which is done only when the entire guidebook
is relevant; "(drawn on by the destination)" after one the destination draws on and this map does not — and reads `none` when none.
An earlier map's mark "(read by reach)" is read as "(drawn on by the destination)"; no map is rewritten.
A part of a guidebook lands
inline in the section it serves — Process, Stack, Judgements or Inputs —
opening with the marker line ``_From guidebook `<guidebook-slug>`, § <section>:_``.
An excerpt is copied near-verbatim into the section it serves.

The Stack section's order is fixed: one copied Stack section per guidebook drawn on for the stack — the requirements file's first, in its order, then any the Operator added — each under its marker line, copied verbatim, the one section whose copy is exact; where no guidebook is drawn on for the stack, the map's own stack in its own words stands in the copied sections' place; then, after one blank line, the two Changes lines: `Changes from the requirements file:` carrying the text of the file's third Stack line (`Changes to the guidebooks' stacks:`) after its label, verbatim, or `none — the requirements file names no guidebook`, or `none — the requirements file carries no Stack section`; and `Changes of this map:` carrying the map's own extensions or modifications, a guidebook added on the Operator's word named there as added, or `none`. A guidebook copied here is named on the Guidebooks line as any excerpt's is.

**An update** (`<existing-slug>`): it runs on the Operator's invocation or as a step of a work item's plan. Words that say what should change, and name no skill and no trigger phrase, are an instruction to do work: they are filed as a work item, never answered by running this skill on the agent's own initiative, because a change to a made thing is work by default (the constitution's bullets "How work enters" and "Steps and tools"). A skill's name or trigger phrase inside an instruction to change something does not invoke this skill: words invoke it only when they ask for the skill's own act, and in doubt the agent asks once. Read the file back whole, run `drawn`
and read the files it prints as the paragraph before the root nodes says, ask what
changes and interview only that, then rewrite the file whole on confirm
and append one dated line under `## Changelog` saying what changed; the
Guidebooks line and the excerpts may be added or changed as any update.
The Stack node is asked when the Operator names the stack among what changes, and whenever the requirements file's `Guidebooks drawn on:` line names a guidebook of which the map's Stack section carries no excerpt — said at the read-back; "none" an answer each time.
The Process keeps its numbers; a dropped step is struck ("~~n.~~ dropped
<date>: <why>"), never renumbered, so that plans citing steps stay true.
The Waypoints node is asked at an update when the Operator names the
waypoints among what changes; an update may add, change or drop the
section. A navigation already made keeps its route: a map's change rewrites
no sanity todo and no work item.

The map of a pre-mapped destination — its requirements file carries the
`pre-mapped-state` key — is its draft map, changed by an update as any map.
- The update writes nothing in the requirements file and no version folder; the state stays as it is.
- An approved version's `map.md` is never changed for waypoints; the draft may gain a `## Waypoints` section, carried by the next version approved and by every job copied from it.
- After an update where the state is approved, the reply says in one line that the draft differs from the current version, which stays current until the approve call's word:

  ```
  <destination-slug>: the draft differs from version <n>, which stays current until you approve the draft.
  ```

## 5. A document arrives

When the Operator pastes a document or names a path — a procedure written
elsewhere, a runbook, a page of notes on how it used to be done — save it
first, verbatim, as `maps/<map-slug>.source.md` in the owning home (a
header line above it: `_Source of <map-slug>, received <date>; verbatim._`).
Then the interview of §3, shortened to what the source leaves open: read
back your reading of the source into the six parts and the guidebooks it
draws on, its stack mapped onto the Stack section's order — a named guidebook that resolves to no file said and asked, the Stack node asked where the source names none — ask the two
questions, then only the rounds the gaps need. The map is written as §4;
its first changelog line names the source; the Waypoints node is asked once, as in §3. The source file stays beside
it and moves with it to `archive/`.

## 6. Save and hand back

Save in the register. Reply with: the map's path
(and the source's, if any); its title and the count of its Process steps;
the crossings found; then the map, shown as the constitution's part "The document before the offers" states, before the offers. End with the offer, one offer — its sentence, its invocation line and its box (offer form), never invoked: the top-most
open item, not in process, whose file names a destination the map's
opening paragraph names —

`/roadwork-intentify <ref>`

```
O1
```

— else no offer. Where the map's destination is pre-mapped, the offer is
instead its approve call, once the three exist — the destination's intent,
its requirements and this map — "Typing this shows the three with their
dates and any mismatch seen, then approves them together on your word:":

`/roadwork-destination <destination-slug> approve`

```
O1
```

Then the back offers as `/roadwork-ingest` §5b computes
them — up to four, most recent first, as offers only. Then the fact suffix, by the clock (the glossary's **Fact suffix** entry). As a checkbox list where the host has a question tool, blocks otherwise (the terms table's **Offer form** row).

## Never

Never enforce a map (no skill checks one); never a second map for a
destination; never file, interview or spec an item (those are the
chain's); never write into an item, a destination, a guidebook or another
map; never renumber a step; never write a map the Operator did
not confirm; never archive or move a map; never a frontmatter key on any
item.
