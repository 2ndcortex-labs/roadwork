---
name: roadwork-atlas
description: Makes one atlas from the Operator's vision, intent and architecture, and their charter where given, the highest-order thing above a destination; validates its core documents, and makes one by interview when asked.
when_to_use: Use when the user says /roadwork-atlas, "new atlas", "here are the vision, the intent and the architecture", "validate the atlas", "interview the vision".
argument-hint: "[<atlas-slug> <vision> <intent> <architecture> [<charter>] | <atlas-slug> scope | <atlas-slug> status <active | pending | suspended> | <atlas-slug> validate | <atlas-slug> interview <vision | intent | architecture> [passage: <words naming it>]]"
---
## Prerequisites

The constitution, `roadwork-constitution.md`, must be in the working context before this skill acts — the whole document, verbatim: its rule bullets, its guidance sections (the hierarchy, the offers, the back offers, the fact suffix, the externalities), its terms table and its glossary; a mention of the file, a summary of it, or a loaded fragment does not count. If it is not, find the file by walking up from the working directory: at each folder, look for `.claude/rules/roadwork-constitution.md`; stop at the first found, or at the filesystem root. Read that one file with the Read tool, once. If no folder on the way holds it, tell the Operator this vital information is missing and refuse to run this skill. Do not read it again in the same session unless a compaction has removed it or even altered it.

The settings file, `config.json` at the register's root, must be read before this skill acts — the constitution's bullet "The settings file": one run of the config skill's script with no argument, `node <config skill>/scripts/config.mjs`, its lines held in the working context for the run — every key with its value, a secret as "set, <n> characters" or "empty", never its value. The file is read by the script and by nothing else, never opened or printed directly. A key this skill needs that reads "empty" takes the default the schema names for it; a key without a default is not asked for here — the config skill's empty-keys prompt asks it. Where a compaction has removed the lines, read them again before acting, as with the constitution.

Before any sub-agent is dispatched, every `subagent-<type>` value this run may use is checked against the dispatching host: the family must be one the host resolves — a vendor the host serves, a family still offered, spelled as the host knows it. A value the host does not resolve — another vendor's family on a host that serves one vendor, a family retired or renamed, a release number where a family name belongs, a misspelling — is reported to the Operator in one line naming the key, the value and what is wrong with it, with the config skill's line to set it right, and this skill stops before dispatching; it never substitutes a family of its own choosing, never falls back to the default over a set value, and never dispatches on the other keys while one is wrong. An empty key is not wrong: it takes its default. The check is the session agent's reading of the host's model list where the host exposes one, and otherwise the dispatch's own refusal, reported the same way and before any further dispatch.

## Sub-agents

- Six sub-agent types are defined in the constitution's bullet "Sub-agents and their models" — reader, finder, explorer, researcher, builder, reviewer — and this skill may dispatch any of them; the three categories there describe the types, they do not limit which a skill uses. Where a step of this skill needs a type the constitution does not name, the step defines it in place — its purpose, what it is given, what it returns, what it may and may not do, and the `subagent-<type>` key it reads for its model family, a key the config skill's schema must carry before the type is dispatched — and the definition holds for this skill alone until the constitution adopts it.
- The type of each dispatch is the session agent's determination at the time of invocation, from what the task asks for — a document read against a question, a fact looked up, files found, outside sources compared, a deliverable built, a change checked — unless a step of this skill names the type itself, in which case that step's type is used. Each dispatch is made as the host's agent of that type's name, so the type's instruction file under `.claude/agents/` (`reader.md`, `finder.md`, `explorer.md`, `researcher.md`, `builder.md`, `reviewer.md`) is its standing instructions and the brief carries the task only.
- The model family of each type is the value of its `subagent-<type>` key in `config.json`, read under Prerequisites — a family name the dispatching host resolves, Anthropic's or another vendor's, the newest release of that family assumed at dispatch; a key read "empty" takes the default the config skill's schema names. This skill names no model family and no release itself.
- The effort of each dispatch is the session agent's judgement at the time of invocation, set from the task's difficulty — the depth of reading or building the brief asks for, how much a miss would cost — and set explicitly on every dispatch; no fixed level is prescribed here.
- A sub-agent's return is evidence, not a decision: the session agent reads every finding and claim, accepts or rejects each one by its own judgement, records the disposition and the reason, and reverifies a builder's claim of done by the gates before relying on it. A finding is never incorporated because a sub-agent produced it, nor dropped without the reason said.
- The session agent is the only dispatcher; a sub-agent never dispatches another, never speaks to the Operator, and never approves an oracle.

# roadwork-atlas — an atlas, ingested from the Operator's three documents and their charter where given

Roadwork conventions: `roadwork-constitution.md`, its terms table and its glossary (the Atlases bullet). An atlas is one folder, `atlases/<atlas-slug>/`, in the register's `atlases/`: the highest-order thing in the register, above the destination — what several destinations serve. An atlas spans its own goals and its own architecture of the work, so that context stays discrete. Neither a repository nor a type of work decides where an atlas ends: its goals and its architecture of the work do. Website builds and SEO on those websites are two atlases. It holds the Operator's three documents — `vision.md`, `intent.md`, `architecture.md` — verbatim, handed over or made by interview on the Operator's asking (§4f), their `charter.md` verbatim where given (the atlas's terms, optional), and one file this skill writes, `atlas.md`. A destination names the atlas it serves by its frontmatter key `atlas`, one atlas per destination, asked by `/roadwork-destination`; this skill never writes a destination. Ingest only: no interview and no update, except the round of scoping questions and the kind asked when an atlas is made (§3), the scope call that asks it again (§4c), the status call that writes the record's status line alone (§4d), the record's validated line, written where §4e says, and a core document made by interview on the Operator's asking (§4f) — a changed document may still be replaced by hand, a charter also through `/roadwork-charter`; a retired atlas moves whole to `atlases/archive/` by hand; there is no archive skill. The pages do not yet group destinations by atlas; that is a later item's. It suggests the atlas's destinations in `atlas.md` (§3b, §4b) and offers each as a destination interview; it never makes one.

## 1. Resolve the invocation

A batch (`ref && ref`) is refused here: one atlas at a time.

- **bare** (no argument): the list of §2. Writes nothing.
- **`<atlas-slug>` with three named parts, or four**: a kebab-case slug of the Operator's, then the three parts, each named for what it is. On the invocation line: `vision: <path or URL>`, `intent: <path or URL>`, `architecture: <path or URL>`, in any order. Pasted in the message: each part introduced by a line at column zero reading `## vision`, `## intent` or `## architecture`, running to the next such line or the message's end, saved without that introducing line. An optional fourth part, the charter, is named the same way: `charter: <path or URL>` on the line, or a pasted part introduced by `## charter`. Path, URL and paste mix freely across the parts; one way per part. A required part may instead be given as `<part>: interview` — `vision: interview`, `intent: interview` or `architecture: interview` on the invocation line — and that document is made by interview at the making (§3, §4f); the charter is never given so. A call with the required three and no charter makes the atlas without one. The ingest of §3.
- **`<atlas-slug>` alone**: the slug of an open atlas — the derivation of §3b and the section of §4b written into its `atlas.md`, nothing else touched; a slug of no open atlas refused with one line; under a suspended atlas refused by status, below.
- **`<atlas-slug> scope`**: the slug of an open atlas, then the word `scope` (never read as a second slug) — the round asked on that atlas and its answers written into its `atlas.md` (§4c), nothing else touched; a scope call on a slug of no open atlas is refused with one line, as the slug call refuses, nothing written; under a suspended atlas refused by status, below.
- **`<atlas-slug> status <active | pending | suspended>`**: the slug of an open atlas, then the word `status` and one of the three statuses — the word `status` is never read as a second slug; the status call of §4d.
- **`<atlas-slug> validate`**: the slug of an open atlas, then the word `validate` — the word `validate` is never read as a second slug; the validating call of §4e, which writes the record's validated line and nothing else; a slug of no open atlas refused with one line, nothing written; under a suspended atlas it prints its result and writes nothing, below.
- **`<atlas-slug> interview <vision | intent | architecture>`**: the slug of an open atlas, then the word `interview` and one core document's name — the word `interview` is never read as a second slug; the interview call of §4f, which re-makes that document whole, or makes it where the atlas's folder lacks it. With `passage: <words naming it>` after the document's name, that passage alone is interviewed (§4f). A slug of no open atlas is refused with one line, nothing written; under a suspended atlas refused by status, below.
- **anything else** — a part without its name, a second slug, a part named twice: refused with one line saying what this skill takes; nothing written.

**Under a suspended atlas.** The slug call, the scope call and the interview call read the atlas's status as the constitution's bullet "Atlases" says (its parts "Where a status is read from" and "How a status is read"). Under a suspended atlas each is refused, asks no question, and nothing is written — the interview call in the scope call's form; the reply reads:

```
Refused: the atlas <atlas-slug> is suspended; the atlas's record is not changed.
```

**O1** — Typing this shows the atlas's checklist, then activates it on your word:

```
/roadwork-atlas <atlas-slug> status active
```

Under a pending or an active atlas the three calls act as written. The bare call and the status call are never refused by status, and a making has no status to read. The validating call is never refused by status either: under a suspended atlas it prints its result as §4e gives it, writes nothing, and says so in one line, `The atlas <atlas-slug> is suspended; nothing is written.`

## 2. The bare call — the atlases

Read the register's `atlases/` — `archive/` excluded — and print a count line (`open atlases: <n>`) and then one line per atlas: its slug; `kind: <kind>` where its `atlas.md` carries a kind line, the kind the text after `**Kind:** ` up to the line's last ` (the Operator,`, a kind line without ` (the Operator,` read whole; `status: <status>`, the status its record's status line holds, read as the constitution's bullet "Atlases" says; its description as its `atlas.md` carries it; and the open destinations (`destinations/`, `archive/` excluded) whose `atlas` key names it, read at the call — "no destination" when none names it. An atlas without a kind line prints its line with no `kind:` clause. An earlier atlas, one with no status line, prints `status: active`; a status line whose value is none of the three prints `status: pending (status line unreadable)`. With no atlas — the empty case — the count line alone. A bare call writes nothing.

## 3. Ingest — every part held before anything is written

Read every part before writing anything: a path by the host's file read, its bytes as given; a URL by the host's `WebFetch` tool, asked for the page's text whole and verbatim, nothing summarised — what it returns is the text as fetched; a pasted part from the message, its lines as given. Hold every part given, three or four, before anything is written, then test the slug: kebab-case, and in none of `atlases/`, `atlases/archive/`, `destinations/`, `destinations/archive/` (a slug is never reused, and a destination's slug is never an atlas's).

**The intent it serves.** Nothing sits above an atlas, so the intent read before anything is written is the atlas's own `intent.md`: the part given as `atlases/<atlas-slug>/intent.md` is read as the intent it serves — this atlas's own — as given, before `atlas.md` is written, and `atlas.md`'s dated making line records the reading. The Operator's word — whatever the invocation carries beyond the slug and the named parts (the charter one of them) — is read as intent where it adds to the document and recorded verbatim in that making line, `none` where no word was given; it is never replacing or editing `intent.md`, which is saved as given, and where the word contradicts the document the reply says so and the document stands. Every part given is still held before anything is written; one level up is the minimum, not a limitation, and an atlas, having no level above, reads its own intent and stops — the destinations under it read that intent as the level above them.

The skill refuses the whole call — one line naming the cause, nothing written: no folder, no file, nothing saved — when:
- a required part is missing, or a part is given twice (on the line and pasted, or twice either way);
- a charter is given that cannot be read, by any cause below, or a charter is given twice;
- a path does not exist, or is not a text file;
- a URL does not answer, answers with an error, or returns an empty body or a body with no text;
- the slug is taken — an atlas or a destination, open or archived — or is not kebab-case.

**A missing part.** A required part missing, neither given nor named as `<part>: interview`, refuses the call as above: its one line stays, the refused call asks no question and writes nothing. Under that line, one offer per missing part, each one sentence and one box; the box is the call as typed with `<part>: interview` added. Where two parts are missing, each box adds its own part only, and the Operator may type both additions in one call. For example:

```
Refused: vision missing; nothing is written.
```

**O1** — Typing this makes the vision with you by interview, then the atlas (to make the atlas `<atlas-slug>` with the documents given):

```
/roadwork-atlas <atlas-slug> intent: <as typed> architecture: <as typed> vision: interview
```

**Parts given as interview.** A part given as `<part>: interview` is made by the interview of §4f during the making. The parts given by path, URL or paste are read and the refusals tested first; a refused call interviews nothing.
- The interviews run in the order vision, intent, architecture, whichever of them are given as `interview`, one after another.
- Each interview reads the folder's charter, the charter given, the parts held and the documents confirmed before it.
- Each `confirm` holds that document; nothing is written until every part is held and the round is answered, as for any part.
- Each confirmed document is held, and printed whole in the reply, until every part is held; a lost session loses no answer the Operator can paste back.
- An interview ended by the Operator ends the making: nothing is written, and the reply says so in one line.
- Once every part is held, validating, then the round with its kind question, then the atlas, follow as at any making.
- The record's source line for such a part reads `made by interview, <date>`.

**Validating, before the round.** Once every part is held and no refusal applies, and before the round, the skill validates the three documents held, as §4e says: the folder's charter is `charter.md` at the roadwork folder's root, the atlas's own is the charter given in the call. A refused call validates nothing.
- Its result is printed in the reply above the round's questions, in §4e's printed form.
- Nothing is written yet: the result becomes the record's validated line when the atlas is written (§4).
- A finding refuses nothing and changes nothing else of the making: the round, the kind and the atlas follow as written, the atlas pending.

**The round — four scoping questions and the kind.** Once every part is held, no refusal applies and validating has run, the skill asks the Operator one round, in one message: the four scoping questions, then the kind question, in `/roadwork-intentify`'s round form (its "Format each round"). Nothing is written until the Operator has answered every question of the round: no folder, no file. A refused call asks nothing. The set of scoping questions is open to more; this skill asks these four.

The agent's part, before the round is printed:
- For each scoping question, it recommends an answer from the documents given, marked `(the agent's reading of the documents)`.
- Where the documents do not say, it recommends `not known yet`.
- For "Already housed?" it reads the `atlas.md` of every atlas in `atlases/` and `atlases/archive/` and names in its recommendation any whose work covers this one.
- For the kind, it may recommend one suggested kind, marked the same way; where none fits, it recommends none and says so.

The round prints, in this order, each scoping question with its why on the line directly above it:

```
Why: two sets of goals means two atlases.
❓ **Q1** - **One outcome?** Does all the work meant for this atlas serve one set of goals?

➡️ <the recommended answer> (the agent's reading of the documents)

---

Why: work done two ways mixes context.
❓ **Q2** - **One way of working?** Is all of it done one way, under one architecture of the work?

➡️ <the recommended answer> (the agent's reading of the documents)

---

Why: several like jobs point to repeating work.
❓ **Q3** - **One job or several?** Is this one job, or several like jobs?

➡️ <the recommended answer> (the agent's reading of the documents)

---

Why: an existing atlas may already cover this.
❓ **Q4** - **Already housed?** Does an existing atlas already cover this work?

➡️ <the recommended answer, naming any atlas that covers the work> (the agent's reading of the documents)

---

❓ **Q5** - **Which kind?** One kind for this atlas, one line of text, any words. The suggested kinds: project-build, recurring-work, maintenance, dev-ops, audit, accounting. Any word of Operator is also valid.

➡️ <one suggested kind> (the agent's reading of the documents) | none of the suggested kinds fits; type the kind (the agent's reading of the documents)
```

Then the round closes with two boxes, each after one sentence: typing the first takes every recommendation as given; typing the second, completed after its colon with the short names whose answers differ and those answers, takes the rest.

```
go with recos
```

```
go with recos except:
```

**The answers.** Every question is answered before the atlas is written; "not known yet" is an answer, recorded as given.
- A reply that leaves a question out — a typed list missing one — is asked for that question alone; nothing is written meanwhile.
- A session that ends before every answer is in leaves nothing written.
- `go with recos` takes each recommendation; where the agent recommended no kind, the kind stays unanswered and is asked again.
- An answer the Operator typed is recorded as typed.
- A recommendation taken is recorded as the Operator's word, then the recommendation's text marked as the agent's reading: `"go with recos" — <the recommendation's text> (the agent's reading)`.
- A kind is one line of text, any words; an atlas carries one kind. The kind line holds the kind's text alone, typed or taken from a recommendation; the `"go with recos"` form records the four scoping answers only. The kind describes only: no skill acts on the kind, and nothing behaves differently by it.

**Two atlases, or already housed.** Once every answer is in, and before anything is written, the agent reads the answers by meaning, with no threshold and no script.
- If it reads the answers as pointing to two atlases, it says so in one line and recommends a split into two atlases, each made by its own call.
- If it reads an existing atlas as covering the work, it names that atlas in one line and recommends against a new atlas.
- In doubt on either, it says so in the same line. Where both hold, both lines are printed, one after the other.
- The lines read `Two atlases: <the reading, one clause>. Recommended: split this into two atlases, each made by its own call.` and `Already housed: <atlas-slug> covers this work — <the reading, one clause>. Recommended against a new atlas: use <atlas-slug>.`, each ending `In doubt: <why>.` where the agent is in doubt.

In either case two boxes follow, each after one sentence: typing the first writes the atlas as answered; typing the second writes nothing and ends the call.

```
make the atlas
```

```
stop
```

The Operator decides; the skill refuses nothing. In no other case is a second word asked: with neither line, the atlas is written as answered.

Then derive the description: at most two sentences, in the session agent's words, from `vision.md` alone — what the atlas gathers and what the world looks like when it is reached. The title is the text of the first line of `vision.md` that opens `# `, else the slug. The description is printed in the reply, marked derived (§5), never passed off as the Operator's; the Operator may rewrite it in `atlas.md` by hand.

## 3b. Derive the suggested destinations

**The charters first, the folder's charter first.** At a making and at a slug call, before any suggestion is derived, the skill reads the folder's charter first — `charter.md` at the roadwork folder's root, its presence deciding — and then the atlas's own. Where the atlas's folder holds `charter.md`, the skill reads it next: at a creation, the charter given; at a slug call, the charter given then or placed by hand since. Whether an atlas has a charter is the file's presence in its folder, never `atlas.md`'s source line. The rules on both charters are the constitution's bullet "Charters". The skill suggests no destination either charter rules out: an architecture heading whose work the folder's charter or the atlas's rules out is left out of the suggestions and named on the section's `ruled out by the charter:` line (§4b); in §3b and §4b, "the charter" is either charter. Where the two charters differ, the atlas's holds for work under that atlas; following it is no departure. A departure from the folder's charter is said in one line of the reply, with its reason, as one from the atlas's is. A destination the Operator makes anyway is theirs to make, and no skill refuses it. Whether a charter rules a heading's work out is the session agent's reading by meaning, with no threshold and no script; in doubt, the skill says so in one line and the Operator decides. The skill never interviews, rewrites, edits or moves a charter; making one, receiving one later and changing one are `/roadwork-charter`'s. With no charter in the atlas's folder, the section records `charter: none`; with none at the roadwork folder's root, it records `folder charter: none`, nothing is asked or refused over the missing charter, and the hand-back offers the charter skill once (§5). The derivation then runs as below.

Derived after `atlas.md` is written (a creation) or read (a slug call); nothing is interviewed, and the Operator rewrites the section by hand or at a destination's interview. First the taken: every destination, open or archived, whose `atlas` key names this atlas, each with the architecture's `## ` headings the session agent reads its requirements file as covering. Then the suggestions: the remaining headings, less those the charter rules out, grouped into broad categories of the vision's work, each a destination one could pursue start to finish — never an item, never a section split between two; for each, a kebab-case slug (`^[a-z0-9]+(-[a-z0-9]+)*$`) in the documents' words that is no open, archived or taken destination's; one paragraph opening `serves the atlas `<atlas-slug>``, written from the vision's and the architecture's words; the headings it covers; what it needs from no other suggestion. Then the independence test, pairwise: for each suggestion, which others it would wait on; any is a failed set — the shared prerequisite becomes its own suggestion, or is named as out of band in the `stands alone:` line, and the set is re-derived until every `waits on:` reads none. Then the covering test: every heading of `architecture.md` cited exactly once across the taken, the suggestions and the `ruled out by the charter:` line; a heading a taken destination covers is listed with it, even where the charter rules it out; a heading no suggestion and no taken destination cites, and the charter does not rule out, or two suggestions cite, is a failed set, re-derived; a heading two taken destinations cite is listed under both and named in the covering line, nothing re-derived for it; the taken, with the headings the charter rules out, covering every heading leaves no suggestion, and the section says so in its one bullet's place, naming the charter where its `ruled out by the charter:` line stands. No count is fixed.

## 4. Write the atlas — the fixed form

The folder `atlases/<atlas-slug>/` with the three documents — `vision.md`, `intent.md`, `architecture.md` — and the charter where given, as `atlases/<atlas-slug>/charter.md`, each saved as given (a path's or a pasted part's bytes unchanged) or as fetched (a URL's text as the `WebFetch` tool returned it), and `atlas.md` in this form and no other:

```
# Atlas: <title>
_Atlas, made <date> by /roadwork-atlas; its intent.md read as the intent it serves; the Operator's word: "<verbatim>" | none; open until retired._

**vision.md:** <the path as given | pasted | <URL>, fetched <date>, as the `WebFetch` tool rendered it | made by interview, <date>>
**intent.md:** <the same, for its own source>
**architecture.md:** <the same, for its own source>
**charter.md:** <the same, for its own source> | none given at creation
**Kind:** <kind> (the Operator, <date>)
**Status:** pending (set at making, <date>)
**Validated:** <date> — clean | <n> findings: <finding>; <finding>[; charter boundaries not checked]

_Description derived from vision.md by /roadwork-atlas, <date>; the Operator may rewrite it._
<the description: at most two sentences>

## Scope
_Asked by /roadwork-atlas, <date>; the Operator's answers, in their words._
- **One outcome?** <the answer>
- **One way of working?** <the answer>
- **One job or several?** <the answer>
- **Already housed?** <the answer>

Changes:
- <date>: <kind | the question's short name> — before: <the earlier value>
```

The kind and the scope section, as the round of §3 answered them:
- The kind line is `**Kind:** <kind> (the Operator, <date>)`, `<kind>` the kind's bare text, never the `"go with recos"` form.
- The kind line stands directly after the `**charter.md:**` line; a record without that line takes the kind line after its last source line. Its date is the day the current kind was given.
- The section `## Scope` stands after the description and before `## Suggested destinations` (§4b), which follows it.
- Its first line carries the date of the atlas's first round; then the four bullets, `- **<the question's short name>** <the answer>`, in the round's order, each answer as §3 records it.
- The kind line and the four bullets always hold the current values.
- The list headed `Changes:` is absent until the first change (§4c); at a making the section ends after the four bullets.
- The round and the kind change no document of the Operator's: the three documents and the charter are saved as given, or as confirmed at an interview (§4f), and never touched by the round.
- An earlier atlas, made before the kind, has no kind line and no scope section; it reads unchanged until a scope call names it (§4c).

The status line, as the constitution's bullet "Atlases" states it:
- A making writes `**Status:** pending (set at making, <date>)`: the atlas is pending until the Operator's status call activates it (§4d).
- A status call writes `**Status:** <status> (the Operator, <date>: "<their words>")`, in §4d's terms.
- The status line stands directly after the kind line.
- A record without a kind line takes the status line after its last source line; a kind line added later stands before it.
- The record holds one status line; it holds the current status, and no history of earlier ones.
- The record's first line, its dated making line ending "open until retired", dates the making and is no status; no call rewrites it.
- An earlier atlas, made before the status, has no status line and reads as active; only a status call that changes its status writes one.

The validated line, the latest result of validating (§4e):
- Clean: `**Validated:** <date> — clean`.
- With findings: `**Validated:** <date> — <n> findings: <finding>; <finding>`, each finding in its printed form, joined by `; `.
- Where neither charter exists, the line ends `; charter boundaries not checked`.
- It stands directly after the status line; a record without one takes it after the kind line; a record without both, after its last source line.
- A making writes it with the result validating printed before the round (§3).
- The record holds one validated line, rewritten in place; it holds the latest result and no history.
- A record without the line has never been validated; it reads as before, and no call but those §4e names writes one.

A core document's source line reads `made by interview, <date>` where the interview of §4f made it, whole; after a passage re-make it reads `<the earlier source>; a passage re-made by interview, <date>`. No other call rewrites a source line.

One atlas per call; the three documents, the charter where given, made by `/roadwork-charter` or placed by hand, `atlas.md`, and the kept copies under `earlier/` (§4f), and nothing else in the folder. A charter made by `/roadwork-charter` or placed by hand later leaves the `**charter.md:**` line reading `none given at creation`; no call rewrites it, and the Operator may edit it by hand.

## 4b. The suggested destinations section

Written into `atlas.md` after the description, whole, and replaced whole on a re-derivation — the section runs from its heading to the file's end, so the file carries it once:

```
## Suggested destinations
_Derived by /roadwork-atlas, <date>; proposals, not destinations — the Operator may rewrite or strike any; a destination is made only by /roadwork-destination._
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

## 4c. The scope call — the round on an open atlas

`/roadwork-atlas <atlas-slug> scope` asks the round of §3 on an open atlas, an earlier atlas among them, and writes its answers into that atlas's `atlas.md`; nothing is written before the answer. Step by step:
1. Resolve the slug: an atlas in `atlases/`, `archive/` excluded; any other slug is refused with one line (§1), nothing written. Under a suspended atlas the call is refused by status, in the form §1 gives, with its sentence and its box; nothing is written.
2. Read its `atlas.md`, its three documents, its charter where the folder holds one, and the `atlas.md` of every other atlas in `atlases/` and `atlases/archive/`.
3. Ask the round of §3, in its form, closed by `go with recos` and `go with recos except:`.
4. Where the record holds a kind or an answer, that current value, as the record holds it, is the recommendation, marked `(the agent's reading: the current answer)`.
5. Where it holds none — an earlier atlas's first scope call — the agent recommends from the documents, as at a making.
6. "Already housed?" leaves the atlas itself out of the atlases it reads.
7. Take the answers as §3 takes them: a question left out is asked again, nothing written meanwhile.
8. Say the lines on two atlases and on an atlas that covers the work as at a making, with two differences, since the atlas exists: the already-housed line reads `Already housed: <atlas-slug> covers this work — <the reading, one clause>.`, with no recommendation against a new atlas; the two-atlases line reads `Two atlases: <the reading, one clause>. The split is yours to make — the new atlas by its own `/roadwork-atlas` call, a changed document replaced by hand: <the two atlases, one clause>.`; each ends `In doubt: <why>.` where the agent is in doubt. Print no `make the atlas` and no `stop` boxes, and ask no second word: step 9 follows the round's answers.
9. On the answer, write the kind line and the scope section of §4 into the record, and nothing else: no other line changes, the status line included, no suggestion is derived, no document is touched. An earlier atlas gains no status line by a scope call.

How a change is kept:
- A current value taken again — by `go with recos`, or left out of a `go with recos except:` list — is unchanged and stays as the record holds it.
- A new value is recorded as §3 records it, and the value it replaces gains one line at the end of the list headed `Changes:`, in this form: `- <date>: <kind | the question's short name> — before: <the earlier value>`.
- A change to the kind is named `kind`; a change to an answer by the question's short name, for example `One outcome?`.
- The list opens, after a blank line below the four bullets, at the first change; it grows by one line per change, and no line is ever removed.
- An unchanged kind or answer gains no line.
- An earlier atlas's first scope call has no earlier value, so it writes no `Changes:` line.
- The scope section's first line keeps the date of the first round; the kind line takes the date of the kind's latest change.

## 4d. The status call — active, pending or suspended

`/roadwork-atlas <atlas-slug> status <active | pending | suspended>` sets an open atlas's status, on the Operator's word alone; what each status allows is the constitution's bullet "Atlases". Any change between the three is allowed at any time. The call is taken under every status, suspended included. It writes the record's status line and nothing else — after the checklist, the status line and the validated line: no other line changes, no suggestion is derived, no document is touched. A call for pending or suspended does not validate. Step by step:
1. Resolve the call: a slug of no open atlas (`atlases/`, `archive/` excluded), or another word than the three after `status`, is refused in one line, nothing written.
2. Read the current status as the constitution's bullet "Atlases" says: no status line reads active.
3. A status line whose value is none of the three reads as pending, and the skill says so in one line: `The atlas <atlas-slug> has an unreadable status line; it reads as pending.`
4. A call naming the status the atlas already has writes nothing and says so in one line: `The atlas <atlas-slug> is already <status>; nothing is written.` An unreadable status line is not a status the atlas has: a call for pending on it writes the line.
5. An earlier atlas already reads as active, so a call for active on it writes nothing and says so in that same line.
6. A call for pending or suspended writes the status line in that call; no checklist and no second word are asked.
7. A call for active validates the three documents as §4e says, then shows the checklist below before anything is written, then asks one word by two boxes.

**The status line it writes.** Its form and place are §4's:
- The form: `**Status:** <status> (the Operator, <date>: "<their words>")`, the date the day of the write.
- "Their words" is the Operator's whole message, as typed, the call included.
- An offer's id typed alone records the offer's box, then `typed as O<n>`: `"<the box's text>, typed as O<n>"`.
- After the checklist, the line holds the call and the word, joined by ` — `: `"/roadwork-atlas <atlas-slug> status active — activate"`.
- A record holding a status line has it rewritten in place, the first where it holds two; a record without one gains it where §4 places it.

**The checklist.** A call for active validates, then shows the checklist before anything is written, from pending and from suspended alike. Each line reads met or unmet:
- `core documents present and validated` — met when the folder holds `vision.md`, `intent.md` and `architecture.md`, none of them empty, and validating finds nothing.
- `kind recorded` — met when the record holds a kind line.
- `scoping answers recorded` — met when the record's `## Scope` section holds an answer under each of its questions.
- `folder charter read` — met where the folder's charter was read at the call, or the folder holds none; the call reads `charter.md` at the roadwork folder's root for this line, its presence deciding.

The questions are those §4 writes into the scope section, four today; "not known yet" is an answer there and counts as one. The checklist's lines are open to more; this skill shows these four. It prints:

```
Checklist for the atlas <atlas-slug>, now <status>:
- core documents present and validated: <met | unmet>
- kind recorded: <met | unmet>
- scoping answers recorded: <met | unmet>
- folder charter read: <met | unmet>
```

Above the checklist, §4e's result line is printed, `Validated <date>: clean` or `Validated <date>: <n> findings`; where the first line is unmet, the findings are printed under the checklist, one line each in §4e's forms. Where neither charter exists, the line `Charter boundaries not checked: no charter exists.` follows, met or unmet; it is no finding, and leaves the line met.

Then two boxes, each after one sentence: typing the first activates the atlas as it stands; typing the second writes nothing and ends the call.

```
activate
```

```
stop
```

The answer:
- `activate` writes the status active and the validated line, whatever lines are unmet; `stop` writes neither, and nothing else.
- The validated line holds the result validating printed before the checklist, in §4's form and place.
- So a suspended atlas's record gains its validated line only with the word that activates it.
- The checklist never blocks and never refuses: the Operator decides, knowing what is missing.
- The record is unchanged until the word; a session that ends before it leaves nothing written.

The status call replies with the status line and, after `activate`, the validated line as written, or the one line saying why nothing was written, then the offers of §5 that apply to it: the folder's charter offer where the folder holds none, the back offers and the fact suffix.

## 4e. Validating — the core documents read for their parts

Validating reads the three core documents — `vision.md`, `intent.md`, `architecture.md` — for presence, for text, and for their parts; it reads the vision against the charters, and the documents against each other. It reads only whether each part is there: it never grades quality, and it gives no score, grade or rank. It changes no core document and no charter. A finding refuses nothing and changes no atlas's status.

**When it runs**, and at no other time:
- At every making, once every part is held, before the round (§3).
- On the validating call, `/roadwork-atlas <atlas-slug> validate`, below.
- At a call for active, before the checklist is printed (§4d).
- On the interview call, at once after a core document is made or re-made by interview; at a making, the validating before the round is that one, run once, after every part is held.
- The slug call, the scope call and a status call for pending or suspended do not validate, and print no result.

**What it reads, in order:** the three documents — those held at a making, the folder's files otherwise — then the folder's charter, `charter.md` at the roadwork folder's root, then the atlas's own, `atlases/<atlas-slug>/charter.md` (at a making, the charter given in the call). A charter's presence decides; each charter is read whole.

**The parts**, by document:

| Document | Part | Read for |
|---|---|---|
| `vision.md` | the problem | what is wrong or missing |
| `vision.md` | the target user | whom the work serves |
| `vision.md` | the desired future outcome | the state wanted when the work is done |
| `intent.md` | the design principles | the convictions made specific to this work |
| `intent.md` | the trade-offs | technical or creative choices and what each gives up |
| `intent.md` | the explicit non-goals | what the work will not do |
| `architecture.md` | languages | what the work is written or made in |
| `architecture.md` | frameworks | the structures it is built on |
| `architecture.md` | hosting | where it runs or is kept |
| `architecture.md` | data layers | where its data lives |
| `architecture.md` | operational baselines | how it is kept running |

**How a part is read** — the session agent's reading, by meaning, with no threshold and no script:
- A part is found where the document says something on it, under any heading or none.
- A part the document says does not apply is found, and is no finding.
- A part's heading with nothing under it says nothing on the part.
- A missing or empty document is one finding; its parts are not listed.
- A contradiction is plain where one document states a thing and another states its opposite; nothing subtler is looked for.
- The vision is outside a charter's boundaries where it conflicts with a term that charter states; a charter's boundaries are its terms as written.
- Where only one charter exists, the vision is read against that one.
- Where neither charter exists, the boundaries are not checked.

**The findings**, one line each, the reason after the dash:
- `<document>: missing — <where it was looked for>`
- `<document>: empty — it holds no text`
- `<document>: <part> not found — it says nothing on <what the part is read for>`
- `<document> against <document>: <the contradiction, one clause>`
- `vision.md against <the folder's charter | the atlas's charter>: <the term and what conflicts, one clause>`

Where neither charter exists, one more line, which is no finding:

```
Charter boundaries not checked: no charter exists.
```

**The printed result:** first `Validated <date>: clean` or `Validated <date>: <n> findings`, then the findings, one per line, then the not-checked line where it applies. The record's validated line (§4) holds the same result.

**The validating call**, `/roadwork-atlas <atlas-slug> validate`, step by step:
1. Resolve the slug: an atlas in `atlases/`, `archive/` excluded; any other slug is refused with one line (§1), nothing written.
2. Read the atlas's status as the constitution's bullet "Atlases" says.
3. Validate, reading as above, and print the result.
4. Under a pending or an active atlas — or one with no status line — write the record's validated line, in §4's form and place, and nothing else: no other line changes, no suggestion is derived, no document is touched.
5. Under a suspended atlas, print the same result, write nothing, and say so in one line: `The atlas <atlas-slug> is suspended; nothing is written.`

The validating call replies with its result and the validated line as written, or the line saying nothing is written, then the back offers and the fact suffix.

## 4f. The interview — a core document made with the Operator

The skill makes a core document by interview when the Operator asks, and only then: a part given as `<part>: interview` at a making (§3), or the interview call, `/roadwork-atlas <atlas-slug> interview <vision | intent | architecture>`. An interview makes one document; it changes no other document, and never makes, reads back, changes or moves a charter. It runs in `/roadwork-intentify`'s pattern, as `/roadwork-charter`'s interview does: a read-back, then rounds, then a confirm.

**The interview, for one document**, step by step:
1. Read first: the folder's charter, `charter.md` at the roadwork folder's root, then the atlas's own, then every core document there or held in the call — at a making, the parts held and the documents confirmed before this one; at the interview call, the atlas's folder.
2. The read-back: the Operator's words of the call; for a re-make, the document as it stands, whole and verbatim. Name by path what step 1 read, with your reading of it marked as yours. The read-back asks no question; the first round follows it in the same reply.
3. The rounds ask the document's parts, one question a part, in the order of §4e's table, in `/roadwork-intentify`'s round form (its "Format each round"): a ❓ line per question, naming its part, then exactly one ➡️ recommendation.
4. Each recommendation is drawn from the charters and the documents already there — for a re-make, the document's current words on that part first — and marked `(the agent's reading)`. Where nothing read bears on a part, the recommendation says so and proposes no words: the part is the Operator's to say.
5. `does not apply` is written only when the Operator says so, and the document then says so under that part. A part the Operator leaves without words is written as its heading with no text under it, and validating reports it not found.
6. Close each round as `/roadwork-intentify` closes an ordinary round, with `go with recos` and `go with recos except:`. A further round asks only what an answer left open. A part left without words is not left open, and is not asked again.
7. When no question is left, print the document whole, then one sentence and one word in its own box:

```
confirm
```

8. On `confirm` the document is written — at a making, held until the atlas is written, and validated with the others before the round, not at its confirm (§3).

An answer other than `confirm`:
- Words that change a part are taken; that part is asked again, and the document printed again with the same box.
- Words that end the interview write nothing, and the reply says so in one line: `The interview ended; nothing is written.`
- Nothing is written before `confirm`.

**An interviewed document's form:**
- Its first line: `# Vision: <atlas-slug>`, or `# Intent: <atlas-slug>`, or `# Architecture: <atlas-slug>`.
- Then one `## <part>` section per part, in the order of §4e's table, the part's name with its first letter capital, for example `## The target user` or `## Data layers`.
- Under each heading, the Operator's answers, word for word; a recommendation the Operator took is their answer and is written as recommended, without its mark; a part left without words keeps its heading, with nothing under it.
- Nothing else: no line of the skill's and no date.

**The interview call — a re-make, whole:**
1. Resolve the slug: an atlas in `atlases/`, `archive/` excluded; any other slug is refused with one line (§1), nothing written.
2. Under a suspended atlas the interview call is refused in the scope call's form (§1); nothing is written and no question is asked.
3. Run the interview above on the named document.
4. On `confirm`, before the write, copy the document as it stood, byte for byte, to `atlases/<atlas-slug>/earlier/<document>.<date>.md`, `<document>` its name without `.md` — for example `earlier/vision.<date>.md`.
5. A second copy of that document on one day ends `.<date>-2.md`, a third `-3`, and so on; no copy is ever overwritten or removed.
6. Write the document; rewrite that document's source line in the record as `made by interview, <date>`.
7. Validate at once, as §4e says, and rewrite the record's validated line; no other line of the record changes.

**The interview call — a passage re-make**, with `passage: <words naming it>` after the document's name:
- A passage is a section or a paragraph of the document, found by the session agent's reading of the Operator's words.
- Where the words fit no passage, or more than one, ask which, in one plain question, before any round; nothing is written meanwhile.
- The read-back prints the document whole and verbatim, as for a whole re-make.
- Only that passage is interviewed. Where the Operator's words already give the passage's new text, those words are the answer and no round is asked, as `/roadwork-charter` does.
- Print the document whole with the new text in place, every other line as it stood; the confirm runs as for a whole document.
- On `confirm`, keep the earlier copy as in steps 4 and 5 above, then replace that passage's lines with the new text and no other line.
- The source line becomes `<the earlier source>; a passage re-made by interview, <date>`; then validate at once, as in step 7.

**A document the atlas lacks.** On an open atlas whose folder lacks the named document, the interview call makes it: the read-back is the Operator's words of the call, and nothing is copied to `earlier/`. The document is written on `confirm`; its source line reads `made by interview, <date>`, rewritten in place, or added with the other source lines in their order where the record has none; then it is validated at once. A passage call for a document the folder lacks is refused with one line, nothing written.

The interview call replies with the document as written, printed whole, the validating result, the record's changed lines, then the back offers and the fact suffix; an ended interview replies with its one line, then the same offers.

## 5. Save and hand back

Save in the register. Reply with: the folder's path; the sources, one line each, the charter's source with the other three, or `none given at creation`; the description, marked derived; then `atlas.md` printed whole and verbatim, before the offers, so the reply shows the kind and the answers. A scope call replies with the atlas's `atlas.md` printed whole and verbatim, then the offers below less the offers per suggestion, since it derives none.

The section of §4b is printed whole and verbatim after `atlas.md`'s body — a slug call prints the section alone, the atlas file otherwise unchanged. Then, before the listing offer, one offer per suggestion in printing order: **O<n>** — typing this starts the destination interview from the suggestion (to make the destination `<slug>` under the atlas `<atlas-slug>`): and the block `/roadwork-destination <slug> <the paragraph>` on one line; a `no suggestion` section offers none.

Then the listing offer, **O<n+1>** — "Typing this lists the destinations; updating one by its slug asks which atlas it serves:"

```
/roadwork-destination
```

Then one line with one box, **O<n+2>**: guidebooks for this atlas may be made before its destinations; nothing waits on it — "Guidebooks for this atlas may be made before its destinations; nothing waits on it. Typing this makes one with you:":

```
/roadwork-guidebook <guidebook-slug> <description>
```

Then, at a making, one line with one box, **O<n+3>**: the atlas is pending, and only the Operator's status call activates it — "The atlas `<atlas-slug>` is pending; nothing is filed or built under it until it is active. Typing this shows the atlas's checklist, then activates it on your word:":

```
/roadwork-atlas <atlas-slug> status active
```

Then, where the roadwork folder holds no charter — no `charter.md` at its root — one line with one box, the next id: nothing waits on a charter, and the offer runs nothing — "The roadwork folder has no charter; nothing waits on one. Typing this makes one with you:":

```
/roadwork-charter folder
```

Where the folder holds a charter, this offer is not printed. Over a missing charter nothing is asked or refused: the call goes on as written.

Then the back offers as `/roadwork-ingest` §5b computes them — up to five, most recent first, as offers only. Then the fact suffix, by the clock (the glossary's **Fact suffix** entry). As a checkbox list where the host has a question tool, blocks otherwise (the terms table's **Offer form** row).

## Never

Never interview, except the round of scoping questions and the kind, at a making and at a scope call, which changes no document, and a core document made by interview on the Operator's asking (§4f), which changes no other document; never make a core document by interview on the agent's own initiative; never update an atlas, except the scope call's kind line and scope section, the status call's status line, the validated line where §4e says, and a core document re-made by interview, its source line and its kept copy under `earlier/` (a changed document may still be replaced by hand, a charter also through `/roadwork-charter`; the scope call writes those two and nothing else); never delete or overwrite a kept copy, or any document of the Operator's but by a re-make that keeps it first; never grade a document; never write the status line but at a making, which writes it pending, or on the Operator's status call (§4d), and never into an earlier atlas but by a status call that changes its status; never interview, rewrite, edit or move a charter, the folder's or the atlas's; never archive or move an atlas (retirement to `atlases/archive/` is by hand); never write a destination or its `atlas` key (that is `/roadwork-destination`'s); never a second atlas in one call; never write anything on a refusal.
