---
name: roadwork-navsanity
description: Runs the sanity checks over one group, a route's waypoints among them, and fixes what the Operator agrees to.
when_to_use: Use when the user says /roadwork-navsanity <group>, "sanity-check this group", "is this group right".
argument-hint: <group>
---

## Prerequisites

The constitution's core, `roadwork-constitution.md`, is found by walking up from the working directory: at each folder, `.claude/rules/roadwork-constitution.md`; the first found is read whole, once, unless it is already in the working context. If no folder holds it, tell the Operator this vital information is missing and refuse to run this skill. Then follow its bullet "Before a skill acts". Beyond the core, this skill reads: `roadwork-destinations.md`.

## Sub-agents

As the constitution's bullet "Sub-agents and their models" states, its part "In every skill".

# roadwork-navsanity — the thorough check of a group

Roadwork conventions: `roadwork-constitution.md`, its terms table and its glossary (the Destinations
bullet). Takes one group name. Runs on any group — born of a destination by
`/roadwork-nav-to-destination` or hand-made. "Sanity skill should be Thorough" (Operator,
2026-09-10): every file, never a sample; report what is clean as well as
what is wrong. Every re-write is a proposal until the Operator says so;
"should not delete items only amend or add".

## 0. Resolve the group

A batch (`ref && ref`) is refused here: one group at a time.

Find every member in the register by the `group` key. Find the source: the destination path the
members cite (`destinations/<destination-slug>.prd.md`), else "hand-made: the members' own claims plus the group's
line in `ordering.md`". Refuse a group with no members, naming it.
Where the members' **Destination:** line names a job — a destination whose requirements file carries both `job-of` and `job-of-version` — its requirements are those of its version, read in `destinations/pre-mapped/<pre-mapped-slug>/<n>/prd.md`; wherever this skill reads the PRD, it reads that file.

## 1. Ensure the sanity todo

If `todo/<group>-sanity` does not exist in the owning home, file it
through `/roadwork-ingest` (notes = the group list): the group list with kinds
and homes, the requirement → item and item → source mappings, the
checklist. A hand-made group's sanity todo blocks only members **not yet
in process** (`in-process` empty); a destination's group blocks every member
(that is `/roadwork-nav-to-destination`'s doing). Never create it before reading the
group. A destination's sanity todo, `todo/<destination-slug>-sanity`, at
`todo/<destination-slug>/<destination-slug>-sanity/todo.md` or the same under
`archive/`, exists archived or not: it is never filed again, and a run, a
waypoint change and its line are written into it where it sits.

## 2. Read everything — with sub-agents for breadth

Every member's item file, `intent.md`, `plan.md`, `spec.md`, `GATES.md`
if any; the PRD if any; the sanity todo's `- **Waypoints:**` part, where it
carries one, and the item file of every work item under the destination's
two folders, `archive/` included; the group's block in the register's
`ordering.md`; every `blocking` / `blocked-by`
among members and to items outside the group.

Thoroughness is breadth, and breadth is what sub-agents are for:
dispatch one sub-agent per sub-register — as one workflow where the host runs workflows, one agent per sub-register, each reporting its facts in one shape (file, line, one sentence each; no cap — a reader lists what it finds), each dispatched as the host's `reader` agent (the constitution's Sub-agents bullet; its instruction file `.claude/agents/reader.md`) on the model family the settings key `subagent-reader` names, its default where empty, at the effort the session agent judges for the run; where the host runs none, or the run is declined, sub-agents as before; the findings stay yours — to read its members and report
facts (files present, frontmatter values, citations, ordering lines), and
for a large group one per check type in step 3 to gather that check's
evidence — in parallel, each with a narrow brief and the file paths it
owns. Sub-agents find; they never judge, never write, never talk to the
Operator. Every finding in step 3 is yours, made from their reports and
your own reading; a report you did not read is not a check that ran.
Record in the run which checks were gathered by sub-agent.

## 3. The check types — six, a seventh over cohorts, an eighth over waypoints

Each ends "clean" or a numbered finding with the file it points at
(evidence gathered by sub-agent where step 2 dispatched one; the finding
itself is yours):

1. **Completeness** — every requirement (the PRD's; or, hand-made, each
   member's own claims and the group's ordering line) maps to an item or
   is named "deliberately dropped: <why>".
2. **Provenance** — every item traces to its source: the PRD cited by
   path with requirement numbers, or a stated reason; the Operator's
   notes present verbatim.
3. **Shape** — kind (todo vs feature) and home right; frontmatter
   well-formed, all seven keys; the group name on every member; no item name
   collision within the register.
4. **Dependencies** — `blocking` and `blocked-by` agree on both sides;
   no cycle; every named
   blocker exists; the sanity todo blocks what it should.
5. **Order** — the block respects the dependencies; parallel items sit
   adjacent; within the block `main` items sit before `secondary` before `side`, dependencies permitting; the block is placed sensibly in the loose ordering — the destinations' blocks by `bucket-list-priority` descending, equal priorities by judgement, a block out of place reported, the order informed and never rewritten by the keys; every line's
   reason still holds.
6. **Scope** — no member duplicates another or an open item elsewhere;
   nothing too large to build as one or too small to stand alone.
7. **Cohorts** — for every cohort in the group (members sharing an
   `onroad-cohort`): the rubric re-applied, dependency above all — no
   edge between members in either direction, none through an open item
   outside; disjoint ownership; one cohortmeister per cohort, every member
   in its `blocking` and naming it in `blocked-by`; the CM's plan in the
   PLAN form; cohorts last in the block.
8. **Waypoints** — run where the sanity todo carries the `- **Waypoints:**`
   part with at least one line: a route. A waypoint's work items are every
   work item under the destination's two folders, `archive/` included, whose
   `**Waypoint:** <name>` line names it, compared exact after trimming; the
   sanity todo and a cohortmeister count under none.
   - Each waypoint no work item names is reported by its name, as an empty waypoint.
   - Each open work item of the destination, not the sanity todo and not a cohortmeister, with no Waypoint line, or naming a waypoint not in the list, is reported by its reference, as uncovered; the sanity todo and a cohortmeister are never reported uncovered.
   - An archived work item with no Waypoint line is not reported and counts under no waypoint.
   - A work item whose dependency sits under a later waypoint is noted in one bullet, `<reference> (<its waypoint>) waits on <reference> (<the later waypoint>); noted, nothing changes`.
   - The note changes nothing: no dependency is rewritten and no order is enforced from a waypoint.
   - On a plain breakdown, no Waypoints part, this check type prints `not a route` and nothing else.

## 4. Ten checkup questions — one round

Put these to the Operator in the roadwork-intentify round form, closed as `/roadwork-intentify` §2 closes a round, each with the
relevant findings attached and a recommendation, closed after the questions with three offers in the offer form, in this order: `go with recos` — every recommendation taken; `go with recos except:`, its text kept in its box — the questions that differ answered after the colon; `/roadwork-verify-and-archive todo/<group>-sanity given go with recos and group is right` — every recommendation taken, the group right, the sanity todo archived in the same turn; the pieces are the ten answers by number, typed, in no box — then **wait**:

1. Does the group cover everything the source asks, or is something
   missing?
2. Is anything in the group not asked for by the source?
3. Are the deliberately dropped requirements right to drop?
4. Is each item the right kind, todo or feature?
5. Is each item's Paths line right, where it carries one?
6. Are the dependencies right — anything blocked that should not be, or
   free that should be blocked?
7. Is the order right — what must come first, what may run in parallel?
8. Is any item too big to build as one, or too small to stand alone?
9. Should any item belong to another group as well, and is the group's
   name right?
10. What does the source imply that the split missed — constraints,
    non-functional requirements, external dependencies?
11. Are the cohorts right — anything in a cohort that depends on
    something else, or two members that would write the same files?

The Waypoints check's findings — an empty waypoint, an uncovered work item,
a note — are attached to question 7, the order, with your recommendation of
a waypoint change of §5 where one would mend them; a note asks for nothing.

## 5. Re-write — on the Operator's word, per change

Apply only what the Operator said yes to, one change at a time:

- **Amend** an item: its reading, "not decided" list, frontmatter, or
  cross-notes — never its verbatim notes.
- **Add** an item through `/roadwork-ingest`, in the group.
- **Re-point** `blocking` / `blocked-by` on both sides, `blocker`
  re-derived.
- **Re-order** the block ("can re-order"), each moved line's reason
  re-derived.

Every amended or added item gains a dated
`**Cross-items (<date>, written by /roadwork-navsanity run on <group>):**`
line naming the change. **Never delete** an item, withdraw one, strike an
ordering line, or touch `spark/`: a duplicate or a dead item is reported
and left to the Operator and `/roadwork-verify-and-archive`.

**The waypoint changes — on the Operator's word, one at a time.** Five
changes, taken in the round or on the Operator's word in any later message
naming one; each writes one line at the end of the sanity todo, wherever it
sits, archived or not:
`**Waypoint change (<YYYY-MM-DD>, the Operator):** "<their words>" — <what changed>`,
their words whole, today's date. A waypoint is reached when every work item
naming it is archived, whatever the disposition; one no work item names is
not reached (the constitution's bullet "Waypoints").

- **Add** — a name, its place in the order, and at least one work item moved to it: its line joins the part at that place, the numbers re-run, each moved item's Waypoint line rewritten to it.
- **Rename** — the part's line and the Waypoint line of every work item naming it, archived ones included, rewritten to the new name.
- **Reorder** — the part's lines and numbers change; no work item's line changes.
- **Strike** — its line leaves the part, the numbers re-run; its work items move to the waypoints the Operator names, their Waypoint lines rewritten; an empty waypoint moves nothing.
- **Move** — one work item's Waypoint line, not the sanity todo's and not a cohortmeister's, which are never given one, changes to another listed waypoint, written directly under its Destination line where it had none; the part's references follow.
- A work item filed after the navigation is named into the route by a move; until then this check reports it uncovered.
- Striking the last waypoint removes the part and every Waypoint line: the navigation is then a plain breakdown.

Refusals, each one line, writing nothing — no file changes and no change line:
- A reached waypoint is never renamed: "Refused: <name> is reached; a reached waypoint is never renamed."
- A reached waypoint is never struck, gains no work item and loses none; a strike, or a move into or out of it, is refused the same way, naming the change.
- An add that moves no work item, a move or strike that would take a waypoint's last work item without striking it, or a strike leaving a work item under no waypoint, is refused, saying what is missing.
- A name holding a backtick or ` — `, or already in the list, is refused, saying why.

A waypoint change writes the `- **Waypoints:**` part, the Waypoint lines it
names and its change line, and nothing else: no `**Cross-items**` line, and
the Group line and the requirement and item mappings are not touched.
No waypoint change writes `blocked-by`, `blocking` or `external`, and none
rewrites the order file: the block's order is the order of reading, kept by
the re-order above where the Operator asks.

## 6. Record the run

In the sanity todo, a dated section `## Run <n> — <date>`: the six check
results (clean or findings), the seventh's and the eighth's where they ran —
the eighth's `not a route` on a plain breakdown — the ten answers verbatim, and every change
made as `- change: <ref> — <what>`; a waypoint change is recorded by its own
`**Waypoint change**` line, as §5 says. The sanity todo is the group's audit
trail; the skill may run again, each run its own section.

Save in the register.

## 7. Hand back

Reply with: the source; the six results in one line each, then the
seventh's where it ran and the eighth's — on a route its findings and notes,
each empty waypoint by name and each uncovered work item by reference; on a
plain breakdown `not a route`; the changes
made; what remains open. A reply to a waypoint change names the change
made, or its refusal in one line. End with the offer, one offer — its sentence, its invocation line and its box (offer form), never invoked:
`/roadwork-verify-and-archive todo/<group>-sanity given group is right` — the word recorded in the run's section before the archive skill runs — or, once said, `/roadwork-verify-and-archive todo/<group>-sanity` alone;
otherwise the change awaiting their word or the next run; plus the
top-most unblocked item in `ordering.md` with its skill. Then the fact suffix, by the clock (the glossary's **Fact suffix** entry). As a checkbox list where the host has a question tool, blocks otherwise (the terms table's **Offer form** row).

## Never

Never delete, withdraw, or strike a work item or an order line — a waypoint
is struck only by §5's change, on the Operator's word; never act without the Operator's
word; never build; never archive (that is `/roadwork-verify-and-archive`); never touch
`spark/`; never a second interview beyond the ten questions; never rename or
strike a reached waypoint, or move a work item into or out of one; never a `blocked-by`, `blocking` or
`external` written from a waypoint, and never a step refused or delayed
because of one.
