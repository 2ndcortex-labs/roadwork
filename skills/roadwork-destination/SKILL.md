---
name: roadwork-destination
description: Makes, updates or receives a destination — its intent and its product requirements document, the pair a group of items is navigated from; proposes an atlas's destinations on the Operator's call; records a waypoint's acceptance on the Operator's call.
when_to_use: Use when the user says /roadwork-destination, "new destination", "where are we going", "here is a PRD", "update the destination".
argument-hint: "[<new-slug> [pre-mapped] <description> | <new-slug> job of <pre-mapped-slug> <description> | <existing-slug> [approve | withdraw | archive | waypoint <name> accepted: <words>] | <atlas-slug> propose | <path>]"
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

# roadwork-destination — a destination, made with the Operator

Roadwork conventions: `roadwork-constitution.md`, its terms table and its glossary (the
Destinations bullet). A destination is two files beside each other in the
register's `destinations/`: `<destination-slug>.intent.md` — what is wanted
and why, in the Operator's words, in the item intent's form (the form
`/roadwork-intentify` §3 writes), interviewed and written first — and
`<destination-slug>.prd.md`, the product requirements document written from
it, in a fixed form; `/roadwork-nav-to-destination <destination-slug>` later
turns the pair into a group of items. This skill makes, updates or
receives the two files; on a proposing call it writes an atlas's suggested
destinations section (§8). A done destination — built, or never navigated —
has its files moved together to `destinations/archive/` by the archive call,
`/roadwork-destination <destination-slug> archive`, on the Operator's word (§9).
A waypoint, an arrival point within a destination, once reached, may be
accepted by the acceptance call,
`/roadwork-destination <destination-slug> waypoint <name> accepted: <words>`,
a record only (§10; the constitution's bullet "Waypoints").
A pre-mapped destination is repeating work defined once: its intent, its
requirements and its map, approved together by the Operator's word (§7),
never navigated or built itself (the Destinations bullet, its group
"Pre-mapped destinations").
A job is a destination that points at one pre-mapped destination and the
version it started from, and holds only what differs (the Destinations
bullet, its group "Jobs").

## 1. Resolve the invocation

A batch (`ref && ref`) is refused here: one destination at a time.

- **bare** (no argument): the list of §2. Writes nothing.
- **`<new-slug> <initial description>`**: a kebab-case slug not yet in
  `destinations/` or `destinations/archive/` of any home (a slug is never
  reused) and not an atlas slug, open or archived (`atlases/`,
  `atlases/archive/` — refused as taken), followed by the Operator's words — the interview of §3, the two files
  of §4.
- **`<existing-slug>`**: a slug already in `destinations/` — the update
  of §4, both files read back.
- **`<new-slug>` with a document** — a pasted document in the message, or
  a path to one: the entrance of §5, then the interview shortened.
- **a document with no slug**, or a path alone: propose a slug in the
  Operator's words and ask once; on their word proceed as above.
- **`<new-slug> pre-mapped <initial description>`**: a new pre-mapped
  destination — the slug tested as for `<new-slug>` above, then the interview
  of §3 and the two files of §4 in the pre-mapped form. The word `pre-mapped`
  in second place is never read as the description's first word.
- **`<new-slug> pre-mapped` with a document**: the entrance of §5, then as
  the line above.
- **`<existing-slug> approve`**: the approve call of §7, on a pre-mapped
  destination only.
- **`<existing-slug> withdraw`**: the withdraw call of §7, on an approved
  pre-mapped destination only.
- **`<existing-slug> archive`**: the archive call of §9, on one open
  destination; its refusals are §9's, each one line. The word `archive` alone
  in second place is never read as an update's words or as a new destination's
  description: any slug before it goes to §9, whose step 2 refuses a slug that
  names no open destination.
- **`<existing-slug> waypoint <name> accepted: <words>`**: the acceptance
  call of §10, resolved before any update. The word `waypoint` in second
  place is never read as an update's words or as a new destination's
  description: any slug before it goes to §10, an archived destination's
  included, its files in `destinations/` or `destinations/archive/`; the name
  runs from after `waypoint ` to ` accepted:`, the words are everything after
  `accepted:`. Its refusals are §10's, each one line.
- **`<new-slug> job of <pre-mapped-slug> <description>`**: a new job — the
  slug tested as for `<new-slug>` above, then the job's tests below, the
  interview of §3 in the job's form and the two files of §4 in the job's form.
  The words `job of` in second place are never read as the description's first words.
- **`<atlas-slug> propose`**: the slug of an open atlas (`atlases/`,
  `archive/` excluded), then the word `propose`, alone — the proposing of §8.
  The word `propose` alone in second place is never read as a description.
  Where the first word is no open atlas's slug, the call is refused, nothing
  is written, and the reply is one line:

  ```
  Refused: no open atlas <slug>; nothing is written.
  ```

  An atlas's slug followed by any other words but `archive` stays refused as
  taken, as `<new-slug>` says; followed by `archive` alone it goes to §9, as any
  slug does.

**Making a job, the tests.** In this order; on a refusal nothing is written and nothing is asked. In the lines, `<slug>` is the slug after `job of`.
1. Its requirements file, `destinations/<slug>.prd.md`, must carry the `pre-mapped-state` key; an ordinary destination or no file is refused:

   ```
   Refused: <slug> is not a pre-mapped destination; the job <new-slug> is not made.
   ```
2. Its state must read `approved`; `not approved` or `withdrawn` is refused, the state in the line:

   ```
   Refused: the pre-mapped destination <slug> is <state>; the job <new-slug> is not made.
   ```

   A state that is none of the three is named not approved in that line.
3. The version `<n>` is the number in its `pre-mapped-current` key: the version current at its making, kept for good.
4. The version's folder, `destinations/pre-mapped/<slug>/<n>/`, must hold `intent.md`, `prd.md` and `map.md`; the first lacking is named:

   ```
   Refused: version <n> of <slug> lacks <file>; the job <new-slug> is not made.
   ```
5. The job's atlas is the `atlas` key of the version's `prd.md`; its status is read as at the **Atlas** answer (§3).
   - Under a suspended atlas a job is refused like any destination.
   - The refusal is the suspended-atlas line below, the job's slug in it, with its **O1** offer.
   - Under a pending or an active atlas, or under none, the interview of §3 goes on.

**The two calls on an ordinary destination.** A requirements file without
the `pre-mapped-state` key is an ordinary destination's. On one, the approve
call and the withdraw call are each refused, nothing is written, and the
reply reads, naming the call's word:

```
Refused: <destination-slug> is not a pre-mapped destination; nothing is <approved | withdrawn>.
```

An update of an ordinary destination never adds the pre-mapped keys. Asked
to add them, the skill says this one line and writes nothing:

```
An ordinary destination is not turned into a pre-mapped one; make a new one with pre-mapped.
```

**At an update, the atlas's status.** Before anything is read back, read
the status of the atlas the destination's `atlas` key names, as the
constitution's bullet "Atlases" says. Under a suspended atlas no setup is
done: the update is refused, nothing is written, and the reply reads:

```
Refused: the atlas <atlas-slug> is suspended; the destination <destination-slug> is not made or updated.
```

**O1** — Typing this shows the atlas's checklist, then activates it on your word:

`/roadwork-atlas <atlas-slug> status active`

```
O1
```

Under a pending or an active atlas, or under no atlas, the update proceeds;
a new destination's atlas is tested at its **Atlas** answer (§3).
An update that sets or changes the `atlas` key to a new atlas has that
atlas's status read as at the **Atlas** answer, and is refused the same way
when that atlas is suspended.

## 2. The bare call — the destinations

Read the register's `destinations/` — `archive/` excluded — and print a count
line (`open destinations: <n>`) and then one line per
destination: its slug, the opening of its first paragraph in the session
agent's words, and its state, one of three — **navigated** when a group
`<destination-slug>-<date>` has an unstruck block in the register's
`ordering.md`, **built** when only struck group blocks there cite it, **not
navigated** when no group block cites it; the inventory page's tests, its
`built, every item archived` and `not yet navigated`.

**The telling.** A destination is done when it is built or not navigated,
holds no open work item — a folder directly under `todo/<destination-slug>/`
or `feature/<destination-slug>/`, `archive/` left out, its `disposition`
empty — and is not pre-mapped. Under each done destination the list prints
the telling, in place of a lone navigation offer, in this order, each
sentence before a box opening with its bold id, one sequence across the
reply (offer form):

1. The telling's line, one plain line: `<destination-slug> is built: every work item of it is archived.` for a built one; `<destination-slug> has no work items: it was never navigated.` for one not navigated.
2. Directly under it, only where a pointer exists (§9's three kinds, read live): `Still pointing at it: <pointers>.`
3. For one not navigated, the navigation first: "Typing this turns `<destination-slug>` into a group of items with its sanity todo:", its invocation line and its box:

   `/roadwork-nav-to-destination <destination-slug>`

   ```
   O<n>
   ```
4. Then `Typing this archives <destination-slug> (to move its intent, requirements document and source to the archive):`, its invocation line and its box:

   `/roadwork-destination <destination-slug> archive`

   ```
   O<n>
   ```

A destination not navigated that holds an open work item is not done: it
keeps the lone navigation offer, the sentence, invocation line and box of step 3, and no
telling. A navigated destination is offered nothing here. A second bare call
prints the same tellings; the list writes nothing and runs neither offer.

A pre-mapped destination — its requirements file carries the
`pre-mapped-state` key (§4) — prints, in place of the navigation state,
`pre-mapped · <state>`, the state `not approved`, `approved` or `withdrawn`.
Where `pre-mapped-current` holds a number, the line continues
`, version <n>`. Where the state is approved and the draft differs from the
current version, compared as §7 says (a draft file missing counts as
differing), the line ends ` · draft changed`. No item counts follow: it
holds no work items. A pre-mapped destination is never offered the navigation, and never told as done. A state value that
is none of the three reads as not approved, and the list says so in one line
under it:

```
The pre-mapped destination <destination-slug> has an unreadable state; it reads as not approved.
```

A job — its requirements file's `job-of` and `job-of-version` both set (§4) — prints as any destination, then:
- After its navigation state, the line adds ` · job of <pre-mapped-slug>, version <n>`, from those two keys.
- It is told as any destination: not navigated, with no open work item under its own slug, it takes the telling, the navigation first.
- One key set without the other, one absent or empty, reads as an ordinary destination.
- Such a destination prints as ordinary, with no job words, and the list says so in one line under it:

```
<slug> names half a job pointer; it reads as an ordinary destination.
```

With no destination in any home — the empty case — print the counts and
two offers: work on an existing destination (none, so omitted) or start a
new one, `/roadwork-destination <new-slug> <description>`. A bare call
writes nothing.

## 3. The interview — the intentify pattern

Read back the Operator's description as given (verbatim), then your
reading of it, marked as yours, and ask the two questions — anything to
add? any comments on the reading? Then the rounds of `/roadwork-intentify`
§2, closed as `/roadwork-intentify` §2 closes a round: the design tree, the frontier asked whole each round, every question
numbered with your recommendation, the facts found by you, never asked;
the decisions the Operator's.

**The intent first, and the atlas before it.** The **Atlas** node is asked
first: where the destination serves an atlas, that atlas's intent document,
`atlases/<atlas-slug>/intent.md` (every atlas has one — the atlas skill saves
its three documents at creation, and the charter where given), is read before the destination's intent is written —
it is the level above this destination, and the destination's intent names
it on its Atlas line. A destination serves the atlas's intent, so its own intent is written knowing it; one level up is the minimum, not a limitation. The atlas's `architecture.md` is read there too, after its intent, for the Stack node below.
**The folder's charter first.** The skill reads the folder's charter first — `charter.md` at the roadwork folder's root, its presence deciding — before the atlas's charter, or before the intent where no atlas is named: for a destination under no atlas it is the only terms. The rules on both charters are the constitution's bullet "Charters". Where the two charters differ, the atlas's holds for work under that atlas; following it is no departure. A destination that departs from the folder's charter is a departure, said and recorded as one (§4); nothing is refused for it. Where the folder holds none, the intent records `Folder charter: none.`, nothing is asked or refused over the missing charter, and the hand-back offers the charter skill once (§6).
Where the atlas's folder holds `charter.md`, the atlas's terms, it is read after the atlas's intent and the folder's charter, and before the destination's intent is written; whether the atlas has a charter is the file's presence in its folder, never `atlas.md`'s source line. Whether the charter rules this destination out, or the destination departs from it, is the session agent's reading by meaning, with no threshold and no script; in doubt, the skill says so in one line and the Operator decides. This skill never rewrites, edits, moves or interviews a charter, the folder's or the atlas's. A destination the charter rules out is a departure: it is said and recorded as one, and no skill refuses it.
Then the intent's root nodes, in the
order `/roadwork-intentify` §2 gives them — Problem, Proposed outcome,
Affected users and systems, Constraints, Open questions — and only then the
PRD's nodes: the PRD is written from the intent, never the other way. One
interview, one frontier per round; one confirm writes both files. The root
nodes for a destination, in that order:

- **Atlas** — which atlas does this destination serve, if any? The open
  atlases listed by slug with their description and their status (as the bare
  `/roadwork-atlas` lists them); 'none' always an answer; a suspended atlas
  answered is refused by status, as below; no atlas yet, the
  question is not asked and the key is written empty; a slug that is no
  open atlas is refused and the question asked again. Asked at creation
  always, §5's entrance included; one atlas per destination — a
  destination serving two is two destinations. The answer is the `atlas`
  key of §4; no atlas is made here. Where an atlas is named, its `architecture.md` is read after its intent — the path, the read date and one line in the session agent's words naming what it describes are the Stack section's Architecture line; no atlas, or the file absent or empty, "none read" with the reason. Where its folder holds `charter.md`, the charter is read after its intent too, and the reading is recorded on the intent's Atlas line (§4).

  **At the Atlas answer, the atlas's status.** The answer's atlas has its
  status read as the constitution's bullet "Atlases" says. Under a suspended
  atlas no setup is done: the destination is refused there, the interview
  stops, nothing is written, and the reply reads:

  ```
  Refused: the atlas <atlas-slug> is suspended; the destination <destination-slug> is not made or updated.
  ```

  **O1** — Typing this shows the atlas's checklist, then activates it on your word:

  `/roadwork-atlas <atlas-slug> status active`

  ```
  O1
  ```

  Under a pending or an active atlas the interview goes on.

  **A pre-mapped destination under no atlas.** At a pre-mapped making, where
  the answer is none, or no atlas exists to ask about, the skill says this
  one line and goes on; nothing is refused:

  ```
  A pre-mapped destination under an atlas is strongly preferred; <destination-slug> is made under none.
  ```
- **Problem** — what is wrong or missing, for whom, how often, at what
  cost; evidenced.
- **Proposed outcome** — the state of the world when the destination is
  reached, as anyone would observe it; what is explicitly out.
- **Affected users and systems** — who and what changes; who must be told.
- **Constraints** — the law that binds, the project's standards, what must
  not change.
- **Open questions** — what stays unknown after this interview, and who can
  settle it.
- **The destination** — the state of the world when it is reached, in one
  line, then bullets; for whom.
- **Requirements** — each one thing the programme must deliver, numbered; mandatory, preference or possibility kept distinct. What must not be done is not a requirement: it goes to the Out section and to the intent's constraints, which bind every work item under the destination.
- **Stack** — which guidebooks does this destination draw on, and what does it change in their stacks? One round, two questions. Every guidebook in `guidebooks/`, never a file under `guidebooks/outgoing/` or `guidebooks/archive/`, listed as the bare `/roadwork-guidebook` lists them — slug, opening words, `architectures: …` — each mark standing after the guidebook's list line: `written for this` on a guidebook naming this destination or its atlas, the atlas being the one the **Atlas** answer names where this interview asks it; `fits` on one whose Architectures line the session agent reads as fitting the architecture read, none marked `fits` where none was read. A marked guidebook is recommended; a mark never limits the choice. Before the round the marked guidebooks are read, each file whole; a chosen one not yet read is read when chosen. At a creation the round is the same. The Operator chooses any number of the listed guidebooks, names any other guidebook on their word — an archived one by its slug, one not yet made by name, said as such — or answers "none". Then the destination's own extensions or modifications of the chosen stacks, in the Operator's words, or "none" — "none" by itself where no guidebook was chosen. The guidebooks are never changed by the choice; the intent never carries a stack.
- **Out** — what is not part of this destination.
- **Success** — how anyone sees the destination is reached.
- **Bucket-list priority** — one integer, 1 to 10, 10 the highest: where this destination sits among the others; the Operator's number, asked, never derived.
- **Crossings** — open items, sparks and other destinations
  this one touches; read, never written into.
- **Map** — is a map wanted for this destination? "no" always an answer.
  A yes makes no map here: §6 offers `/roadwork-map <destination-slug>`.
  At a pre-mapped making it is not asked: its map is one of its three, made
  by `/roadwork-map`'s own call, which §6 offers.

A requirement or a stack change that departs from a guidebook read is said in one line, with its reason, in the round where it arises. Drawing on a guidebook written for another atlas is no departure: no reason and no line is asked. A guidebook is enforced by nothing: no step blocks, refuses or warns because no guidebook exists or none is drawn on.

Stop when the frontier is empty; say so and ask the Operator to confirm. Where the destination departs from the atlas's charter or the folder's, the confirm message says so in one line per departure, with its reason; nothing is refused for it, and no question is added for it. Offer `/roadwork-nav-to-destination <destination-slug> given confirm` in its own block and `confirm` in another; on the pair, write both files as on `confirm` alone, then run the navigation skill in the same turn. A pre-mapped destination is never navigated: its confirm message offers `confirm` alone, and carries no guidebook line. Any other confirm message also carries one offer — its sentence and its box holding its text, being one the Operator completes, the line saying guidebooks for this destination may be made before it is navigated, once its files are written, and that nothing waits on it — "Guidebooks for this destination may be made before it is navigated; nothing waits on it. Typing this makes one with you:":

```
/roadwork-guidebook <guidebook-slug> <description>
```

Do not write either file until they confirm.

**A job's interview — only what differs.** A job is interviewed in this form alone, in place of the read-back's questions, the rounds and the nodes above.
- Read the version's three documents in `destinations/pre-mapped/<pre-mapped-slug>/<n>/`, never the draft.
- Read back the Operator's description verbatim and your reading of it, marked as yours; ask nothing about them.
- Then one round. Each part of the version's intent is quoted: its heading and every bullet, in its words.
- The parts, in the intent's order: Problem, Proposed outcome, Affected users and systems, Constraints, Open questions.
- Under each quoted part, ask "What differs for this job?", with your recommendation from the description.
- What differs is the job's own facts: the client, the dates, the inputs, its priority, for example.
- The answer "no difference" leaves the part out of the job's intent; "nothing" does the same.

Two more questions close the round:
- The priority is one question of the round; the recommendation is the `bucket-list-priority` of the version's `prd.md`.
- Last, ask "Is there a fact of this job that fits no part above?"
- Such a fact is kept under Constraints.
- Nothing else is asked: not the atlas, the map, the stack, the crossings or the requirements.
- Reading the folder's charter, as for any destination, asks nothing.

**Telling a fact from a changed requirement.** Read each answer against the version's numbered requirements, by meaning.
- An answer changes a requirement where it contradicts one or removes one.
- An answer adds a requirement where it states an outcome the product must meet that none of them states.
- Such an answer is not written.
- Name the requirement by its number and words, say the two ways on, then ask again.
- The two ways on, in one sentence: "A change to the requirements is an ordinary destination of its own, or a new version of `<pre-mapped-slug>`."
- In doubt, say so in one line; the Operator decides.
- An answer still changing or adding a requirement at the confirm is left out of both files.
- The rest is written.

When every question is answered, ask the Operator to confirm. Offer `/roadwork-nav-to-destination <job-slug> given confirm` in its own block and `confirm` in another, as above; the confirm message carries no guidebook line.

## 4. Write the destination — two files, the fixed forms

On confirm, two files in the owning home, the intent first.
`destinations/<destination-slug>.intent.md`, in this form and no other:

```
# Intent: <title in the Operator's words>
Author: the Operator, interviewed by the session agent. Status: accepted <date> (<the confirm as typed>).
Destination: <destination-slug> (`destinations/<destination-slug>.prd.md`). Interview: <date>. Atlas: <atlas-slug> — its intent (`atlases/<atlas-slug>/intent.md`) read <date> as the level above[; its charter (`atlases/<atlas-slug>/charter.md`) read <date> | ; charter: none] | none. Map: <map-slug> | none. Folder charter: charter.md read <date>.
[Departs from the charter: <what> — <the reason>]
[Departs from the folder's charter: <what> — <the reason>]

## Problem
<what is wrong or missing, for whom, evidenced — two to six bullets>

## Proposed outcome
<bullets: the observable end state; what is explicitly out>

## Affected users and systems
<bullets: who and what changes; who must be told>

## Constraints
<bullets: the law that binds, stated as constraints on this destination; what must not change>

## Open questions
<bullets: what the interview left open, and who settles it — or "none">
```

The Atlas line's charter part follows its intent part: `; its charter (`atlases/<atlas-slug>/charter.md`) read <date>` where the atlas's folder holds `charter.md`, `; charter: none` where it holds none. A destination that names no atlas keeps its Atlas line `none`, with no charter part. The line `Departs from the charter: <what> — <the reason>` stands under the header lines, one per departure, only where the destination departs from the charter.

The line beginning `Destination:` ends with the folder's charter part, after the Map part, as the last thing on that line: `Folder charter: charter.md read <date>.` where the roadwork folder's root holds `charter.md`, `Folder charter: none.` where it holds none — under an atlas and under no atlas alike. The line `Departs from the folder's charter: <what> — <the reason>` stands under the header lines, beside the atlas's form, one per departure, only where the destination departs from the folder's charter; following the atlas's charter where the two differ is no departure. An intent with no folder part stays in form until this skill's update writes it whole again, which then writes the part; no skill rewrites an intent for the folder part alone.

Then `destinations/<destination-slug>.prd.md`, written from the intent, in
this form and no other (its frontmatter gains no key for the intent: the
pair is by slug, as the source file's is):

```
---
bucket-list-priority: <1–10, 10 the highest>
atlas: ""
---
# Destination: <title in the Operator's words>
_Destination, made <date> by /roadwork-destination; open until built._

<the destination: one line, then bullets>

**Map:** `<map-slug>` (optional — the map the destination's items follow; inherited by every item of the group)

## Stack
Architecture: <path>, read <date> — <one line> | none read — <reason>
Guidebooks read: `<slug>`, `<slug>`, … | none
Guidebooks drawn on: <slug>, <slug>, … | none
Changes to the guidebooks' stacks: <the extensions or modifications, stated> | none

## Requirements
1. <one thing the programme must deliver>
2. …

## Out
- <what this destination excludes>

## Success
<bullets of what is seen when it is reached>

## Changelog
- <date>: made, from <destination-slug>.intent.md.
```

The Stack section is written from the Stack node; the frontmatter gains no key for it. Its `Guidebooks read:` line names the guidebooks read whole at the Stack round, slugs in backticks, comma-separated, or `none`; its `Guidebooks drawn on:` line names the guidebooks the Operator chose.

The `atlas` key holds the slug of the one open atlas the destination serves, or stays empty (`""`); it is written by this skill alone, from the **Atlas** answer of §3.

**A pre-mapped destination's requirements file.** At a pre-mapped making the
requirements file gains two header keys after `atlas` and an empty
`## Approvals` part before `## Changelog`; nothing else differs, and the
intent gains no key:

```
---
bucket-list-priority: <1–10, 10 the highest>
atlas: ""
pre-mapped-state: not approved
pre-mapped-current: ""
---
…
## Approvals

## Changelog
- <date>: made, from <destination-slug>.intent.md.
```

- `pre-mapped-state` holds one of three states:
  - `not approved` — a draft; no job is made from it. Written `pre-mapped-state: not approved` at the making.
  - `approved` — its current version is approved.
  - `withdrawn` — withdrawn by the Operator's word; no job is made from it.
- `pre-mapped-current` holds the current version's number; it stays empty (`""`) until the first approval.
- A requirements file without the `pre-mapped-state` key is an ordinary destination's.
- A state value that is none of the three reads as not approved; the skill says so in §2's one line.
- `## Approvals` holds one line per act, oldest first, written by §7's two calls alone:
  - an approval: `- version <n> — approved <date>, the Operator: "<their words>"`
  - a withdrawal: `- withdrawn <date>, the Operator: "<their words>"`
- The making writes the two header keys; after it, §7's two calls alone change them and write `## Approvals`, never an update.

**A job's two files.** On confirm, the intent first. Both hold the pointer line, exactly:

```
Job of <pre-mapped-slug>, version <n>; all else is as that version says.
```

`destinations/<job-slug>.intent.md`, the pointer line opening it under its title, then only the parts that differ:

```
# Intent: <title in the Operator's words>
Job of <pre-mapped-slug>, version <n>; all else is as that version says.
Author: the Operator, interviewed by the session agent. Status: accepted <date> (<the confirm as typed>).
Destination: <job-slug> (`destinations/<job-slug>.prd.md`). Interview: <date>. Folder charter: charter.md read <date>.

## <a part of the version's intent, under its own heading, only where it differs>
<bullets: what differs for this job, in the Operator's words>
```

- The Destination line ends with the folder's charter part, written at the making, as for any destination's intent above.
- Where the copied `atlas` key names an atlas, the Destination line carries `Atlas: <atlas-slug>` with its charter part before the folder part, as in any destination's intent.
- A part answered "no difference" or "nothing" has no heading.
- A fact fitting no part stands under `## Constraints`.

Then `destinations/<job-slug>.prd.md`, in this form and no other:

```
---
bucket-list-priority: <1–10, 10 the highest>
atlas: "<the atlas key of the version's prd.md>"
job-of: <pre-mapped-slug>
job-of-version: <n>
---
# Destination: <title in the Operator's words>
Job of <pre-mapped-slug>, version <n>; all else is as that version says.

## What differs
- <one fact of the job, one line each, written from the job's intent>

## Changelog
- <date>: made, from <job-slug>.intent.md, as a job of version <n> of <pre-mapped-slug>.
```

- `job-of` holds the pre-mapped destination's slug; `job-of-version` holds the version's number.
- The `atlas` key is copied from the version's prd.md, `""` where it is empty; it is never asked.
- A job's header never carries pre-mapped-state or pre-mapped-current.
- It holds no Requirements, Out, Success or Stack part, and no Map line: it repeats nothing of the version.
- Its requirements are its version's; its map is its version's `map.md`.
- Nothing is written into the pre-mapped destination or its version folder.

**An update** (`<existing-slug>`): it runs on the Operator's invocation or as a step of a work item's plan. Words that say what should change, and name no skill and no trigger phrase, are an instruction to do work: they are filed as a work item, never answered by running this skill on the agent's own initiative, because a change to a made thing is work by default (the constitution's bullets "How work enters" and "Steps and tools"). A skill's name or trigger phrase inside an instruction to change something does not invoke this skill: words invoke it only when they ask for the skill's own act, and in doubt the agent asks once. Read both files back whole. Where a requirement says only what must not be done, as one of a destination made before requirements were things to deliver alone may, the read-back names it by its number and asks, one question per such requirement, whether it stays or moves to the Out section and the intent's constraints; nothing moves without the Operator's word. One moved is struck ("~~n.~~ moved <date>: to Out and the intent's constraints"), the date the update's, and never renumbered. On every update, whether or not the Stack round is held, run `node <guidebook skill>/scripts/guidebooks.mjs drawn --destination <destination-slug>` and read every file it prints, whole; an `archived` or `no such guidebook` line is said in one line, and that guidebook is not read. Where the update holds the Stack round, and there alone, the `Guidebooks read:` line in the requirements file's Stack section is written from the guidebooks read whole at it, with the update's rewrite on confirm. The update reads the folder's charter again, first, where the roadwork folder's root holds `charter.md`; on confirm, the rewritten intent's Destination line ends with the folder's part, with the date of that reading, or `Folder charter: none.` Where the destination names an atlas whose folder holds `charter.md`, given at its creation or placed by hand since, the update reads the charter again. On confirm, where the destination names an atlas (the one this update sets, if it sets the key), it rewrites the Atlas line's charter part with the date of that reading, or `; charter: none` where that atlas's folder holds none; a destination naming no atlas keeps its Atlas line `none`. Then ask what
changes and interview only that — the intent revisited as well as the PRD; the **Atlas** question asked only when the key is empty, the **Map** question only when the file carries no Map line; the **Stack** node asked when the Operator names the stack among what changes, when the update sets or changes the `atlas` key — the architecture read then as at creation — and when the file carries no Stack section, "none" an answer each time, the section written from its answers. A destination that has a PRD and no intent (one made before this form) is interviewed for its intent first — the intent's five nodes, the atlas's intent read as above where the PRD's `atlas` key names one — and its intent written; the PRD is left as it is unless the Operator changes it. Then rewrite the changed file whole on confirm
and append one dated line under the PRD's `## Changelog` that names what changed in each file; the intent's status line gains `; updated <date>` when the intent changed. The
requirements keep their numbers; a dropped one is struck ("~~n.~~ dropped
<date>: <why>"), never renumbered, so that items citing numbers stay true.

**An update of a pre-mapped destination** changes its draft, as for any
destination; a new version is made by this update, the map skill's update,
and then §7's approve call.
- An update writes neither header key, no `## Approvals` line and no version folder; the requirements file is rewritten with both kept as they stand.
- An update of one not approved, or withdrawn, leaves its state as it is.
- After an update of an approved one, the reply says in one line that the draft differs from the current version, which stays current until the approve call's word:

  ```
  <destination-slug>: the draft differs from version <n>, which stays current until you approve the draft.
  ```
- Under a suspended atlas the update is refused by §1's refusal, unchanged.

**An update of a job.** In place of the update of an ordinary destination (**An update**, above), an update of a job (`<existing-slug>`, its requirements file carrying both keys) reads back what differs and changes only that.
- It is invoked as an ordinary destination's update is; nothing else of that update runs.
- It runs no `guidebooks.mjs drawn`.
- It changes what differs, the changelog and the status line; every other line of both files stays as it stands.
- Read both files back whole, and the version's intent in `destinations/pre-mapped/<pre-mapped-slug>/<n>/intent.md`.
- Ask what changes, in the job interview's form (§3), quoting the version's intent for each part asked.
- Each answer is tested against the version's requirements as §3 says; one changing or adding a requirement is not written.
- It never tests the pre-mapped destination's state: an open job runs on, the pre-mapped destination withdrawn or not.
- Under a suspended atlas a job's update is refused by §1's refusal, as any update.
- The two keys and the pointer line never change by an update.
- The atlas, map, stack and charter questions are not asked.
- On confirm, rewrite the changed parts and `## What differs`.
- Add one dated `## Changelog` line, and `; updated <date>` to the intent's status.

## 5. A document arrives

When the Operator pastes a document or names a path — a PRD written
elsewhere, a brief, a page of notes — save it first, verbatim, as
`destinations/<destination-slug>.source.md` in the owning home (a header
line above it: `_Source of <destination-slug>, received <date>; verbatim._`).
Then the interview of §3, shortened to what the source leaves open: read
back your reading of the source into the four parts and, where the source names a stack, its Stack section — the architecture, the guidebooks, the changes, the source's prose mapped onto the three lines, a named guidebook that resolves to no file said and asked — the Stack node asked where the source names none, ask the two
questions, then only the rounds the gaps need — the intent's nodes among
them. The intent is written from the shortened interview, never copied from the source; the `.prd.md` is written as
§4, from the intent; its first changelog line names the intent and the source; the source file stays as it is
beside them and moves with them to `archive/`. With `<new-slug> pre-mapped`
and a document, the same entrance; the requirements file takes §4's
pre-mapped form, and the atlas answer none takes §3's preference line.

## 6. Save and hand back

Save in the register. Reply with: the destination's
path (and the source's, if any); its title and the count of requirements; the guidebooks drawn on and whether the recommendation was taken;
the crossings found; then the destination, shown as the constitution's part "The document before the offers" states — the intent first, then the PRD — before the offers. End with the offers, each one offer — its sentence, its invocation line and its box (offer form), never invoked. When the
interview answered yes to **Map**, this one first, never made here — Typing this makes the map of this destination with you:

`/roadwork-map <destination-slug>`

```
O1
```

Then, always, the navigation offer:

`/roadwork-nav-to-destination <destination-slug>`

```
O<n>
```

A pre-mapped destination takes other offers in this place: never the
navigation offer. Where its map, `maps/<destination-slug>.md`, does not exist
yet, the map offer above comes first, whatever the **Map** answer. Once the
three exist — the intent, the requirements and the map — the approve call is
offered: "Typing this shows the three with their dates and any mismatch seen,
then approves them together on your word:":

`/roadwork-destination <destination-slug> approve`

```
O<n>
```

A job takes the navigation offer alone in this place: never the map offer, since none is made for a job, and no guidebook line.

Then, except for a pre-mapped destination, which is never navigated, and a job, one offer — its sentence and its box holding its text, being one the Operator completes: guidebooks for this destination may be made before it is navigated; nothing waits on it — "Guidebooks for this destination may be made before it is navigated; nothing waits on it. Typing this makes one with you:":

```
/roadwork-guidebook <guidebook-slug> <description>
```

Then, where the roadwork folder holds no charter — no `charter.md` at its root — one offer — its sentence, its invocation line and its box: nothing waits on a charter, and the offer runs nothing — "The roadwork folder has no charter; nothing waits on one. Typing this makes one with you:":

`/roadwork-charter folder`

```
O<n>
```

Where the folder holds a charter, this offer is not printed. Over a missing charter nothing is asked or refused.

Then the back offers as `/roadwork-ingest` §5b computes them — up to
four, most recent first, as offers only. Then the fact suffix, by the clock (the glossary's **Fact suffix** entry). As a checkbox list where the host has a question tool, blocks otherwise (the terms table's **Offer form** row).

## 7. Approve and withdraw — a pre-mapped destination

The making writes a pre-mapped destination's two header keys (§4). After
it, two calls alone change those keys and write its `## Approvals` part. On an ordinary destination each
is refused as §1 says. A batch is refused, as §1 says.

**What is kept, and how two are compared.**
- The draft is the destination's own three files: `destinations/<destination-slug>.intent.md`, `destinations/<destination-slug>.prd.md` and `maps/<destination-slug>.md`.
- Each approved version is a folder, `destinations/pre-mapped/<destination-slug>/<n>/`, holding `intent.md`, `prd.md` and `map.md`.
- Those are copies of the three, taken byte for byte at the approval; no skill writes into a version folder after it.
- The draft equals a version only where all three are equal: the intent and the map byte for byte, and the requirements by their body.
- Two requirements files are compared by their body: the file less its header block and its `## Approvals` part.
- So an update changing the requirements alone makes the draft differ from the version.
- The header block runs between the two `---` lines that open the file; `## Approvals` runs to the next `## ` heading.

**The approve call**, `/roadwork-destination <destination-slug> approve`, in this order:

1. The atlas's status, where the `atlas` key names an open atlas, read as the constitution's bullet "Atlases" says. Under a suspended atlas the call is refused with §1's refusal and its **O1** offer, unchanged; nothing is written. Under a pending or an active atlas, or under none, go on.
2. The three tested, in the order intent, requirements, map. One missing: the call is refused, nothing is written, and the reply names the first part missing:

   ```
   Refused: the pre-mapped destination <destination-slug> lacks its <intent | requirements | map>; nothing is approved.
   ```
3. The three shown, one line each: the file's path and the date of its last change. For the requirements file and the map, that date is the newest dated line of its `## Changelog` part; for the intent, the date of its `accepted` status.
4. The mismatches the agent sees, read by meaning, one line each, or `none seen`. A mismatch is one of four:
   - A requirement no fact of the intent supports.
   - A fact of the intent no requirement serves.
   - A requirement no step of the map's Process serves.
   - A step of the map's Process that serves no requirement.

   A mismatch never blocks the word: the Operator decides, knowing it.
5. The word asked, in a box, with its sentence: "Typing this approves the three together as the next version:"

   ```
   approve
   ```

   Any other reply writes nothing; the skill says so in one line, `Nothing is approved; the approve call may be made again.`, and the call may be made again.

On the word `approve`, first the no-write case: where the state is approved
and the three equal the current version's, all three as compared above,
nothing is written, and the reply is this one line:

```
<destination-slug> is already approved as version <n>; nothing is written.
```

Otherwise, in this order:
1. The version number: the last approved number plus one — the highest `version <n>` of `## Approvals` — or 1 where there is none.
2. The header written: `pre-mapped-state: approved`, `pre-mapped-current: <n>`.
3. The approval line added at the end of `## Approvals`: `- version <n> — approved <date>, the Operator: "<their words>"`, their words the whole message that gave the word.
4. The three then copied, byte for byte, into `destinations/pre-mapped/<destination-slug>/<n>/`, as `intent.md`, `prd.md` and `map.md`; the copy of the requirements file carries steps 2 and 3.

A withdrawn one is approved as a new version even where the three are unchanged. Earlier version folders are never touched.

**The withdraw call**, `/roadwork-destination <destination-slug> withdraw`:
- It is taken under every atlas status, suspended included; no status refuses it, and the atlas's status is read only after the write, below.
- On one never approved — its state reads not approved — it is refused, and nothing is written:

  ```
  Refused: <destination-slug> has no approved version; nothing is withdrawn.
  ```
- On one already withdrawn, nothing is written, and the reply is this one line:

  ```
  <destination-slug> is already withdrawn; nothing is written.
  ```
- On an approved one, the skill restates what a withdrawal does, then asks the word.
- The restatement: the state becomes withdrawn, and no job is made from it; its versions stay as they are; it returns only as a new version, approved again.
- The word, in a box, with its sentence: "Typing this withdraws the pre-mapped destination:"

  ```
  withdraw
  ```
- On the word: `pre-mapped-state: withdrawn` is written, and `- withdrawn <date>, the Operator: "<their words>"` added at the end of `## Approvals`.
- `pre-mapped-current` is kept, and no version folder changes.
- After the write, where the `atlas` key names an open atlas that reads active, whose record expects repeating work, and for which no pre-mapped destination counts now — each read as the atlas skill reads it, its §3 and §4d — this one line follows; no status changes:

  ```
  The atlas <atlas-slug> is active and expects repeating work; no pre-mapped destination naming it is approved now. Its status is unchanged.
  ```
- Any other reply writes nothing; the skill says so in one line, as at the approve call.

**The hand-back.** After either call, written or not, the reply names the
destination, its state and its current version; then the back offers and the
fact suffix, as §6 says.

## 8. The proposing

`/roadwork-destination <atlas-slug> propose` proposes the destinations of one open atlas from its vision, intent and architecture, on the Operator's call alone. The proposing asks the Operator nothing and validates nothing; it reads the three documents as they stand. It writes no destination, no map and no work item: it writes the section of §8b into `atlases/<atlas-slug>/atlas.md`, and nothing else. The record's form is the atlas skill's (its section 4).

**The atlas's status, first.** Before deriving, the atlas's status is read from its record as the constitution's bullet "Atlases" says (its part "How a status is read"): no status line reads active. Under a pending or an active atlas the proposing runs as written. Under a suspended atlas nothing is derived or written, no question is asked, and the reply is one refusal line, then one offer:

```
Refused: the atlas <atlas-slug> is suspended; its destinations are not proposed.
```

**O1** — Typing this shows the atlas's checklist, then activates it on your word:

`/roadwork-atlas <atlas-slug> status active`

```
O1
```

### 8a. Derive the suggested destinations

**The charters first, the folder's charter first.** At a proposing, before any suggestion is derived, the skill reads the folder's charter first — `charter.md` at the roadwork folder's root, its presence deciding — and then the atlas's own. Where the atlas's folder holds `charter.md`, the skill reads it next: the charter given at the atlas's making or placed by hand since. Whether an atlas has a charter is the file's presence in its folder, never `atlas.md`'s source line. The rules on both charters are the constitution's bullet "Charters". The skill suggests no destination either charter rules out: an architecture heading whose work the folder's charter or the atlas's rules out is left out of the suggestions and named on the section's `ruled out by the charter:` line (§8b); in §8, "the charter" is either charter. Where the two charters differ, the atlas's holds for work under that atlas; following it is no departure. A departure from the folder's charter is said in one line of the reply, with its reason, as one from the atlas's is. A destination the Operator makes anyway is theirs to make, and no skill refuses it. Whether a charter rules a heading's work out is the session agent's reading by meaning, with no threshold and no script; in doubt, the skill says so in one line and the Operator decides. The skill never interviews, rewrites, edits or moves a charter; making one, receiving one later and changing one are `/roadwork-charter`'s. With no charter in the atlas's folder, the section records `charter: none`; with none at the roadwork folder's root, it records `folder charter: none`, nothing is asked or refused over the missing charter, and the hand-back offers the charter skill once (§8c). The derivation then runs as below.

Derived after `atlas.md` is read; nothing is interviewed, and the Operator rewrites the section by hand or at a destination's interview. First the taken: every destination, open or archived, whose `atlas` key names this atlas, each with the architecture's `## ` headings the session agent reads its requirements file as covering. Then the suggestions: the remaining headings, less those the charter rules out, grouped into broad categories of the vision's work, each a destination one could pursue start to finish — never an item, never a section split between two; for each, a kebab-case slug (`^[a-z0-9]+(-[a-z0-9]+)*$`) in the documents' words that is no open, archived or taken destination's; one paragraph opening `serves the atlas `<atlas-slug>``, written from the vision's and the architecture's words; the headings it covers; what it needs from no other suggestion. Then the independence test, pairwise: for each suggestion, which others it would wait on; any is a failed set — the shared prerequisite becomes its own suggestion, or is named as out of band in the `stands alone:` line, and the set is re-derived until every `waits on:` reads none. Then the covering test: every heading of `architecture.md` cited exactly once across the taken, the suggestions and the `ruled out by the charter:` line; a heading a taken destination covers is listed with it, even where the charter rules it out; a heading no suggestion and no taken destination cites, and the charter does not rule out, or two suggestions cite, is a failed set, re-derived; a heading two taken destinations cite is listed under both and named in the covering line, nothing re-derived for it; the taken, with the headings the charter rules out, covering every heading leaves no suggestion, and the section says so in its one bullet's place, naming the charter where its `ruled out by the charter:` line stands. No count is fixed.

### 8b. The suggested destinations section

Written into `atlas.md` after the description, whole, and replaced whole on a re-derivation — the section runs from its heading to the file's end, so the file carries it once:

```
## Suggested destinations
_Derived by /roadwork-destination, <date>; proposals, not destinations — the Operator may rewrite or strike any; a destination is made only by /roadwork-destination._
folder charter: charter.md read <date>
charter: atlases/<atlas-slug>/charter.md read <date>
covering: every section of the architecture assigned once[; covered twice by taken destinations: <heading>]
ruled out by the charter: <heading>, <heading>
taken: `<destination-slug>`[ (archived)] — covers: <heading>, <heading>
- `<slug>`
  <the paragraph, opening `serves the atlas `<atlas-slug>``>
  covers: <heading>, <heading>
  stands alone: <what it needs from no other suggestion>
  waits on: none
```

(The `folder charter:` line always, directly above the `charter:` line, reading `folder charter: none` where the roadwork folder's root holds no `charter.md`; a section with no `folder charter:` line stays in form until its next derivation writes it whole again, which then writes the line; no call rewrites the section for that line alone. The `charter:` line always, reading `charter: none` where the atlas's folder holds no charter; the `ruled out by the charter:` line only where either charter rules out a heading no taken destination covers, and the covering line then reads "every section of the architecture assigned once or ruled out by the charter"; the `taken:` lines zero or more, before the bullets; the bullets one or more, or the one line `- no suggestion: the taken destinations cover every section` in their place, reading `- no suggestion: the taken destinations and the charter cover every section` where the `ruled out by the charter:` line stands; the headings' text as in `architecture.md`; the section is written whole and replaced whole, so `atlas.md` carries it once; the folder keeps its files, no file per suggestion.)

### 8c. The hand-back

The reply shows the section as written, as the constitution's part "The document before the offers" states. Then one offer per suggestion, in printing order: **O<n>** — typing this starts the destination interview from the suggestion (to make the destination `<slug>` under the atlas `<atlas-slug>`): its invocation line `/roadwork-destination <slug> <the paragraph>` on one line, and its box holding its id; a `no suggestion` section offers none.

Then the listing offer, the next id — "Typing this lists the destinations; updating one by its slug asks which atlas it serves:"

`/roadwork-destination`

```
O<next>
```

Then, where the roadwork folder holds no charter, the charter offer, as §6 prints it. Then the back offers as `/roadwork-ingest` §5b computes them — up to four, most recent first, as offers only. Then the fact suffix, by the clock (the glossary's **Fact suffix** entry). As a checkbox list where the host has a question tool, blocks otherwise (the terms table's **Offer form** row).

## 9. Archive — a destination with nothing left to do

`/roadwork-destination <destination-slug> archive` archives one destination on the Operator's word: the call as typed is the word, and no second word is asked. It is the one call by which this skill moves a destination's files (the constitution's Destinations bullet).

**Done, and the telling.**
- A destination with nothing left to do is done, in one of two states: built, every work item of it archived, and not navigated, never given a work item (§2's tests).
- A destination holding an open work item is never told as done, and a pre-mapped destination is never told as done.
- A job is told and archived as any destination is, its work items under its own slug.
- The telling comes at three moments only: the archive step's hand-back, the inventory page and §2's bare list; no other hand-back prints the telling, this skill's other calls among them.
- Roadwork runs neither offer itself, and no step is refused or blocked because a destination is done and unarchived.
- No word keeps a done destination open; none is asked or recorded, and a done destination left open is told again, the same way, at each of the three moments.

**The pointers**, things still pointing at the destination, read live by the session agent from three sources:
- An idea: an open `spark/<item-name>/idea.md`, `spark/archive/` left out, whose last **Destination** line names the destination, read as the inventory page reads it; named as the idea `spark/<item-name>`.
- The map: the file `maps/<destination-slug>.md` exists, `maps/archive/` left out; named as its map `maps/<destination-slug>.md`.
- A guidebook: a file in `guidebooks/`, `archive/` and `outgoing/` left out, that the bare `/roadwork-guidebook` lists as written for the destination; named as the guidebook `<guidebook-slug>`.

They print as one line, `Still pointing at it: <pointers>.`, joined with `, `: ideas, then the map, then guidebooks, each kind by slug; no line where none exists. No pointer refuses the archive: the call names them and archives.

**The act, in this order.** On a refusal the reply is that one line and nothing is written: every refusal is one line and writes nothing.
1. A batch is refused, by §1's batch line, unchanged: one destination per call.
2. Resolve the slug: a requirements file `destinations/<destination-slug>.prd.md`. A slug whose requirements file stands only in `destinations/archive/` is refused, already archived:

   ```
   <destination-slug> is already archived; nothing is written.
   ```

   Any other slug names no open destination and is refused:

   ```
   No open destination is named <slug>; nothing is archived.
   ```
3. A pre-mapped destination, its requirements file carrying the `pre-mapped-state` key whatever its value, is refused; this call does not archive one:

   ```
   <destination-slug> is pre-mapped; this call does not archive a pre-mapped destination.
   ```
4. The call is refused where an open work item of the destination exists, as §2 reads one, each named by its reference, joined with `, `, each in code:

   ```
   <destination-slug> holds open work items: <references>; nothing is archived.
   ```
5. Refused where `destinations/archive/` already holds a file of the destination's name, its intent, requirements document or source:

   ```
   destinations/archive/ already holds a file of <destination-slug>; nothing is moved.
   ```
6. Append the dated line under the requirements document's `## Changelog`, the Operator's words being the invocation as typed; a requirements document without a Changelog section gains one at its end:

   ```
   - <date>: archived on the Operator's word: "<the invocation as typed>".
   ```
7. Move each file that exists — the intent, the requirements document, the source — as files, to `destinations/archive/` under its own name; a file the destination lacks is not moved, and its absence refuses nothing.
8. Hand back.

No step overwrites or deletes a file. The call changes nothing else: the map stays in `maps/`, retired separately; logbook entries stay in place; the work-item folders stay where they are; no file of an atlas is rewritten; no idea, guidebook or order line is rewritten.

**The hand-back.** It names each moved file by its new path, `destinations/archive/<destination-slug>.<intent | prd | source>.md`. Then `Still pointing at it: <pointers>.`, the pointers as read before the move, where a pointer exists. Where the map exists, one line says the map stays and is retired separately, by hand. One line says an archived destination returns only by moving its files back by hand: this call offers no way back. It ends with the back offers and the fact suffix, as §6 says.

## 10. Accept a waypoint — a record only

`/roadwork-destination <destination-slug> waypoint <name> accepted: <words>` records the acceptance of one reached waypoint, on the Operator's word: the call as typed is the word, and no second word is asked. A waypoint is an arrival point within the destination, a named state where part of it is usable or checkable; the acceptance is a record, and nothing waits on it (the constitution's bullet "Waypoints").

**The tests, in this order.** On a refusal the reply is that one line and nothing is written.
1. A batch is refused, by §1's batch line, unchanged: one acceptance per call.
2. The words: the text after `accepted:`, trimmed, with one pair of surrounding quotes taken off, is not empty. Where it is:

   ```
   Refused: no words after accepted:; nothing is written.
   ```
3. The route: the destination's sanity todo, found wherever it sits — `todo/<destination-slug>/<destination-slug>-sanity/todo.md` or the same under `archive/`, whether the destination's files are in `destinations/` or `destinations/archive/` — carries the `- **Waypoints:**` part with at least one line. Where it does not:

   ```
   Refused: <destination-slug> has no route; nothing is written.
   ```
4. The name, compared exact after trimming, matches the name of a line of that part — the text between `<n>. ` and ` — `. Where it does not:

   ```
   Refused: <name> is not a waypoint of <destination-slug>; nothing is written.
   ```
5. The waypoint is reached: every work item under the destination's two folders, `archive/` included, whose `**Waypoint:** <name>` line names it is archived — its folder under `archive/` — whatever the disposition, and at least one does. Where it is not:

   ```
   Refused: <name> of <destination-slug> is not reached; nothing is written.
   ```

**The line.** Append one line at the end of the sanity todo, wherever it sits, archived or not, and write nothing else — no header key, no other file:

```
**Waypoint accepted (<YYYY-MM-DD>, the Operator):** "<their words>" — <name>
```

- The date is today's; `<their words>` are the words after `accepted:`, whole, with one pair of surrounding quotes taken off.
- Where those words say they are a client's, relayed by the Operator — the client's words in quotes, with the Operator's own words beside them outside the quotes — the quoted words alone are recorded between the quotes, followed by `, the client's as relayed`: `**Waypoint accepted (<YYYY-MM-DD>, the Operator):** "<their words>", the client's as relayed — <name>`.
- A second acceptance of one waypoint adds a second line; none is rewritten or removed.

**The hand-back.** It prints the line written. Nothing is offered for the waypoint; it ends with the back offers and the fact suffix, as §6 says. The call refuses, delays or blocks no step of any work item.

## Never

Never decompose a destination into items (that is
`/roadwork-nav-to-destination`); never navigate; never build; never write a
destination the Operator did not confirm; never renumber a requirement;
never write into an item, a spark or another destination, save §10's one acceptance line in the sanity todo; never accept a waypoint not reached, and never ask for, remind of or wait on an acceptance; never archive without the Operator's call; never archive over an open work item; never archive a pre-mapped destination; never move a destination's files but by §9's call; never a frontmatter key on any item; never copy a source into the intent; never a sweep over existing destinations — each gains its intent on the Operator's invocation, one at a time; never a pre-mapped key on an ordinary destination; never a write into a version folder after its approval; never a write by a job into its pre-mapped destination; never propose unasked; never make a destination, a map or a work item at a proposing; never validate at a proposing.
