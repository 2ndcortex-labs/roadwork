---
name: roadwork-verify-and-archive
description: Verifies one built item against its gates and archives it on the Operator's word.
when_to_use: Use when the user says /roadwork-verify-and-archive <ref>, "archive <item>", "done with <item>", "ship it" for an item.
argument-hint: <ref> [&& <ref> …]
---

## Prerequisites

The constitution's core, `roadwork-constitution.md`, is found by walking up from the working directory: at each folder, `.claude/rules/roadwork-constitution.md`; the first found is read whole, once, unless it is already in the working context. If no folder holds it, tell the Operator this vital information is missing and refuse to run this skill. Then follow its bullet "Before a skill acts". Beyond the core, this skill reads: `roadwork-destinations.md`, `roadwork-externalities.md`.

## Sub-agents

As the constitution's bullet "Sub-agents and their models" states, its part "In every skill".

# roadwork-verify-and-archive — verify and archive one item

Roadwork conventions: `roadwork-constitution.md`, its terms table and its glossary. Takes **one**
reference (`todo/<item-name>`, `feature/<item-name>`, `main/<kind>/<item-name>`)
— or a **batch** of them, `<ref> && <ref>` (roadwork
register rule) — and acts in the register. **Started or
not, built or not** — an item with no `working.md` entry, no `GATES.md`,
a half-met ledger, or one that only apparently was built may be archived on
the Operator's word: "make sure /roadwork-verify-and-archive allows the operator to archive an
item never (apparently or otherwise) built" (Operator, 2026-09-10). The
`disposition` key records how. Never `spark/`: a spark converts through
`/roadwork-ingest`, which moves it. A **cohort member** whose cohortmeister
is open is not archived alone — offer `/roadwork-verify-and-archive <CM>` instead.

## 1. Evaluate — findings, not decisions

Read the item folder whole. Produce a numbered list of findings:

- **Concerns:** every area of concern in `spec.md` not marked resolved,
  and every open question in `intent.md` or `spec.md` still open.
- **Gates:** every gate in `GATES.md` not met or abandoned, from
  `gate-check --status` (never from the checkboxes alone); if no
  `GATES.md` exists, say the item was never built here. A review gate accepted on the invocation's line (`… given G<n> accepted`) is recorded met in `GATES.md` first, its EVIDENCE the Operator's word, dated.
  That record is written by one run of the make skill's script, `node <make skill>/scripts/record.mjs word --item-dir <item folder> --gate G<n> --label "Gate accepted" --words "<their words>"`.
- **Gated:** for an item whose `gated` key is set — a build stopped from outside — one finding, `**Gated:** <the key's text>`, put to the Operator as the question whether to archive over the wait, the options archive as is (the wait recorded on the item file, the key emptied by the act), wait for the gate, or do not archive, the recommendation this skill's by the gate's state; this skill clears nothing itself.
- **Dependents:** every item in the register whose `blocked-by` names this
  one, and whether archiving would unblock it.
- **Externalities:** for an item whose `external` is set, one finding per entry the key names with the status read's answer for it (the rule's section "Externalities and their notices"), the answer newest first and the newest element for the entry's `what` telling its state: cleared, open, unmatched, unknown or no status URL; an entry cleared on the item gets none; a finding is put to the Operator as every finding is; this skill clears nothing and posts nothing.

## 2. Interview — the Operator makes the call

**A batch:** one evaluation across the items (§1 per item); one combined round
with the findings numbered per item (`<item>.<n>`); the Operator's answers
cover every item — an item answered "do not archive" (or named as excluded)
stays open and in process; §3 then archives every covered item in
one archiving act, and §4 offers once.

Before asking, append `**Archive interview (<date>):**` to the item file
with the findings of §1 in bullets — the section marks the item "archiving
open" for the back offers until the disposition is written. Put each finding to the Operator as one numbered question with your
recommendation (archive as is / archive with the shortfall recorded / wait /
do not archive), in the roadwork-intentify round form, closed as `/roadwork-intentify` §2 closes a round, and **wait**.
Ask for the disposition if the Operator has not said it: `shipped`,
`withdrawn`, `superseded by <ref>`, `decided`, or `abandoned` (work
started or claimed but not carried through — the shortfall is recorded,
not hidden). The round closes with two offers in the offer form, in this order — `archive, <disposition>`, the recommended disposition, every finding's recommendation taken; `archive, <disposition> except:`, its text kept in its box, the same, the findings that differ listed after the colon, per item in a batch (`<item>.<n>`) — then one offer per other disposition the findings allow, the word alone; the word is the archive's, the act follows it. Directly above the first offer, each finding the word answers is restated simply. A disposition typed with the invocation (`archive, shipped` and the reference) is the round's answer. Do not archive on silence.

## 3. Archive — one act, on the Operator's word

For one work item that is no cohortmeister, the places below that need no judgement are written by one run of the make skill's script, `node <make skill>/scripts/record.mjs archive --item-dir <item folder> --disposition <disposition> --resolution "<the resolution>" --words "<their words>"`; the resolution sentence, and the reasons of the ordering's other lines, which the script names, stay the session agent's.

- Item file: status line "archived <date> — <disposition>: <resolution in
  one or two sentences, the Operator's words where they decided>";
  unresolved findings the Operator chose to archive over — unmet gates, an
  unbuilt plan — are listed there, dated.
- Frontmatter: `in-process: ""`; `gated: ""`; `disposition: "<shipped | withdrawn |
  superseded by <ref> | decided | abandoned>"` — the only writer of this
  key.
- Move the folder whole into its destination folder's `archive/`, the sibling of its items.
- `ordering.md`: strike the item's line; a group block left empty is
  struck with it; re-derive the one-clause reason of every line that
  named the archived item or whose state it changed (reason upkeep is part
  of this act — Operator, 2026-09-10, from roadwork-sanity's first run).
- `working.md`: remove the item's line if present.
- Every item in the register whose `blocked-by` names this one: remove the
  reference, re-derive `blocker` on this item's former blockers if any,
  and say which items became unblocked.
- **A cohortmeister archives by cascade:** every member still in its
  `blocking` archives with it in the same act — `shipped` where the
  member's ledger is ALL MET (its folder to `archive/`, its lines struck,
  its `onroad-cohort` kept as the record of how it was built), the CM
  itself `decided`; a member not ALL MET is not archived but reverted (see
  `/roadwork-make` §3b) and reported.
- **Shipped specs graduate.** An item archived `shipped` has its `spec.md`
  copied whole into the register's `docs/context/<item-name>.md`, under one
  added first line and a blank line:
  `_Decision record: <ref>, graduated <date>, disposition shipped; the item's spec.md verbatim below._`
  Verbatim — the verification rounds with it. The skill judges nothing; it
  applies one test: a `spec.md` carrying a line that begins `_Not yet
  specified` is a placeholder and graduates nothing. No other disposition
  graduates, and item names are never reused, so a record is never
  overwritten. The copy is written in the same act.
- Save in the register.

**After the act, the waypoint's test.** Once the whole act is done, and before the destination's test below, the skill tests the waypoint of each archived work item that carries a `**Waypoint:** <name>` line — once per waypoint, however many of its work items the act archived. It reads the route from the destination's sanity todo, `todo/<destination-slug>/<destination-slug>-sanity/todo.md` or the same under `archive/`, its `- **Waypoints:**` part; no route, no test. Only a name listed in that part is tested, compared exact after trimming; a Waypoint line naming no listed waypoint is tested for nothing and told nothing. A waypoint's work items are every work item under the destination's two folders, `archive/` included, whose Waypoint line names it. The waypoint is now reached where every one of them is archived — its folder under `archive/` — whatever the disposition; one no work item names is not reached. The test writes nothing, and nothing in the act waited on it: an archive is never refused or delayed because of a waypoint, an earlier waypoint still open included.

**After the act, the destination's test.** Once the whole act is done — a batch and a cascade test once, after the whole act — the skill tests the destination of each archived item, the folder it was archived under; `unnavigated` is never tested. A tested destination is now done where it is built — only struck group blocks in `ordering.md` cite it — holds no open work item (a folder directly under `todo/<destination-slug>/` or `feature/<destination-slug>/`, `archive/` left out, its `disposition` empty) and is not pre-mapped: the tests of the bare `/roadwork-destination` and the inventory page; a job is tested as any destination. The test writes nothing and moves no file of a destination.

## 4. Offer the next step — ordering- and group-aware

Read the register's `ordering.md` top to bottom — its blocks placed by `bucket-list-priority` and its items by `road-level` (the navigation's §5), so nothing is re-sorted here. Candidates are open items
not in process whose `blocked-by` is empty or names only built items
(all gates met) and whose `external` is empty. Offer, as one offer — its sentence, its invocation line and its box (offer form):

1. the top-most candidate in the archived item's group(s), if any;
2. else the top-most candidate overall;

with the skill that item is ready for (an item with a non-empty
`disposition` is archived and never a candidate): placeholder `intent.md` →
`/roadwork-intentify <ref>`; accepted intent and placeholder spec →
`/roadwork-specplan <ref>`; accepted spec → `/roadwork-make <ref>`; already in process
→ `/roadwork-verify-and-archive <ref>` when its gates are met. Say why the top of the list
was skipped when it was. Offer only — never invoke.

**The telling.** Where a tested destination (§3) is now done, the hand-back prints the telling once per destination, as the constitution's Destinations bullet gives it: the line `<destination-slug> is built: every work item of it is archived.`; directly under it, only where a pointer exists, `Still pointing at it: <pointers>.`, the pointers read as `/roadwork-destination` §9 reads them; then `Typing this archives <destination-slug> (to move its intent, requirements document and source to the archive):`, opening with its id, then its invocation line and its box:

`/roadwork-destination <destination-slug> archive`

```
O<n>
```

The telling's offer follows the next-step offer and precedes the back offers, its id the next after the next-step offer's. It is an offer only: this skill never archives a destination, and nothing waits on the offer.

**The waypoint's telling.** Where a tested waypoint (§3) is now reached, the hand-back prints, once per waypoint, the line `Waypoint reached: <name>, of <destination-slug>.`; directly under it, only where a work item of the waypoint was archived with a disposition other than `shipped`, the line `Not shipped under it: <reference> (<disposition>), …`, each such work item by its reference, plain, no backticks, with its disposition, joined with `, `; then the acceptance in one box, opening with its id: "Typing this records your acceptance of <name> (to add one dated line; nothing waits on it):" and the box `/roadwork-destination <destination-slug> waypoint <name> accepted:`, ending at the colon for the Operator to complete with their words, or the client's as relayed. The waypoint's telling follows the next-step offer and precedes the destination's telling, its ids in printing order. The Operator is told, not asked: no acceptance is waited on or reminded of, and a waypoint may be reached and never accepted.

End with the back offers as `/roadwork-ingest` §5b computes them — up to four, most recent first, as offers only. Then the fact suffix, by the clock (the glossary's **Fact suffix** entry). As a checkbox list where the host has a question tool, blocks otherwise (the terms table's **Offer form** row).

## Never

Never archive without the Operator's word; never touch `spark/`; never strike an ordering line
for an item that stays open; never invoke the next skill; never archive a destination — its telling offers the call.
Never refuse, delay or block an archive because of a waypoint; never write a waypoint's acceptance — its telling offers the call; never a `blocked-by`, `blocking` or `external` written from a waypoint.
