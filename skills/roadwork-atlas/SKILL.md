---
name: roadwork-atlas
description: Makes one atlas from the Operator's vision, intent and architecture, and their charter where given, the highest-order thing above a destination; validates its core documents, and makes one by interview when asked.
when_to_use: Use when the user says /roadwork-atlas, "new atlas", "here are the vision, the intent and the architecture", "validate the atlas", "interview the vision".
argument-hint: "[<atlas-slug> <vision> <intent> <architecture> [<charter>] | <atlas-slug> scope | <atlas-slug> status <active | pending | suspended> | <atlas-slug> validate | <atlas-slug> interview <vision | intent | architecture> [passage: <words naming it>] | <atlas-slug> guidebooks <skip | guidebook-slug …>]"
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

# roadwork-atlas — an atlas, ingested from the Operator's three documents and their charter where given

Roadwork conventions: `roadwork-constitution.md`, its terms table and its glossary (the Atlases bullet). An atlas is one folder, `atlases/<atlas-slug>/`, in the register's `atlases/`: the highest-order thing in the register, above the destination — what several destinations serve. An atlas spans its own goals and its own architecture of the work, so that context stays discrete. Neither a repository nor a type of work decides where an atlas ends: its goals and its architecture of the work do. Website builds and SEO on those websites are two atlases. It holds the Operator's three documents — `vision.md`, `intent.md`, `architecture.md` — verbatim, handed over or made by interview on the Operator's asking (§4f), their `charter.md` verbatim where given (the atlas's terms, optional), and one file this skill writes, `atlas.md`. A destination names the atlas it serves by its frontmatter key `atlas`, one atlas per destination, asked by `/roadwork-destination`; this skill never writes a destination. Ingest only: no interview and no update, except the round of scoping questions and the kind asked when an atlas is made (§3), the scope call that asks it again (§4c), the status call that writes the record's status line alone (§4d), the record's validated line, written where §4e says, the guidebook offer's lines, written at a making and by the guidebooks call (§4g), and a core document made by interview on the Operator's asking (§4f) — a changed document may still be replaced by hand, a charter also through `/roadwork-charter`; a retired atlas moves whole to `atlases/archive/` by hand; there is no archive skill. The pages do not yet group destinations by atlas; that is a later item's. It derives and writes no suggestion: an atlas's destinations are proposed by the destination skill, its section 8, and this skill offers that call; it never makes a destination.

## 1. Resolve the invocation

A batch (`ref && ref`) is refused here: one atlas at a time.

- **bare** (no argument): the list of §2. Writes nothing.
- **`<atlas-slug>` with three named parts, or four**: a kebab-case slug of the Operator's, then the three parts, each named for what it is. On the invocation line: `vision: <path or URL>`, `intent: <path or URL>`, `architecture: <path or URL>`, in any order. Pasted in the message: each part introduced by a line at column zero reading `## vision`, `## intent` or `## architecture`, running to the next such line or the message's end, saved without that introducing line. An optional fourth part, the charter, is named the same way: `charter: <path or URL>` on the line, or a pasted part introduced by `## charter`. Path, URL and paste mix freely across the parts; one way per part. A required part may instead be given as `<part>: interview` — `vision: interview`, `intent: interview` or `architecture: interview` on the invocation line — and that document is made by interview at the making (§3, §4f); the charter is never given so. A call with the required three and no charter makes the atlas without one. The ingest of §3.
- **`<atlas-slug>` alone**: the slug of an open atlas — the slug call, below, which derives nothing and writes nothing; a slug of no open atlas refused with one line; under a suspended atlas refused by status, below.
- **`<atlas-slug> scope`**: the slug of an open atlas, then the word `scope` (never read as a second slug) — the round asked on that atlas and its answers written into its `atlas.md` (§4c), nothing else touched; a scope call on a slug of no open atlas is refused with one line, as the slug call refuses, nothing written; under a suspended atlas refused by status, below.
- **`<atlas-slug> status <active | pending | suspended>`**: the slug of an open atlas, then the word `status` and one of the three statuses — the word `status` is never read as a second slug; the status call of §4d.
- **`<atlas-slug> validate`**: the slug of an open atlas, then the word `validate` — the word `validate` is never read as a second slug; the validating call of §4e, which writes the record's validated line and nothing else; a slug of no open atlas refused with one line, nothing written; under a suspended atlas it prints its result and writes nothing, below.
- **`<atlas-slug> interview <vision | intent | architecture>`**: the slug of an open atlas, then the word `interview` and one core document's name — the word `interview` is never read as a second slug; the interview call of §4f, which re-makes that document whole, or makes it where the atlas's folder lacks it. With `passage: <words naming it>` after the document's name, that passage alone is interviewed (§4f). A slug of no open atlas is refused with one line, nothing written; under a suspended atlas refused by status, below.
- **`<atlas-slug> guidebooks <skip | guidebook-slug …>`**: the slug of an open atlas, then the word `guidebooks` — the word `guidebooks` is never read as a second slug — then the word `skip`, or the slugs of one or more guidebooks the roadwork folder holds; the guidebooks call of §4g, which answers the guidebook offer and writes the record's guidebook offer lines and nothing else; a slug of no open atlas refused with one line, nothing written; under a suspended atlas refused by status, below.
- **anything else** — a part without its name, a second slug, a part named twice: refused with one line saying what this skill takes; nothing written.

**The slug call.** It derives nothing and writes nothing. Under a pending or an active atlas, or one with no status line, the reply is one line, then one offer, the proposing offer:

```
The destinations of the atlas <atlas-slug> are proposed by the destination skill.
```

**O1** — Typing this proposes the destinations of the atlas `<atlas-slug>` from its core documents:

`/roadwork-destination <atlas-slug> propose`

```
O1
```

**Under a suspended atlas.** The slug call, the scope call, the interview call and the guidebooks call read the atlas's status as the constitution's bullet "Atlases" says (its parts "Where a status is read from" and "How a status is read"). Under a suspended atlas each is refused, asks no question, and nothing is written — the interview call in the scope call's form; the reply reads:

```
Refused: the atlas <atlas-slug> is suspended; the atlas's record is not changed.
```

**O1** — Typing this shows the atlas's checklist, then activates it on your word:

`/roadwork-atlas <atlas-slug> status active`

```
O1
```

Under a pending or an active atlas the four calls act as written. The bare call and the status call are never refused by status, and a making has no status to read. The validating call is never refused by status either: under a suspended atlas it prints its result as §4e gives it, writes nothing, and says so in one line, `The atlas <atlas-slug> is suspended; nothing is written.`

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

**A missing part.** A required part missing, neither given nor named as `<part>: interview`, refuses the call as above: its one line stays, the refused call asks no question and writes nothing. Under that line, one offer per missing part, each one sentence, one invocation line and one box; the invocation line is the call as typed with `<part>: interview` added. Where two parts are missing, each invocation line adds its own part only, and the Operator may type both additions in one call. For example:

```
Refused: vision missing; nothing is written.
```

**O1** — Typing this makes the vision with you by interview, then the atlas (to make the atlas `<atlas-slug>` with the documents given):

`/roadwork-atlas <atlas-slug> intent: <as typed> architecture: <as typed> vision: interview`

```
O1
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

**The round — five scoping questions and the kind.** Once every part is held, no refusal applies and validating has run, the skill asks the Operator one round, in one message: the five scoping questions, then the kind question, in `/roadwork-intentify`'s round form (its "Format each round"). Nothing is written until the Operator has answered every question of the round: no folder, no file. A refused call asks nothing. The set of scoping questions is open to more; this skill asks these five.

The agent's part, before the round is printed:
- For each scoping question, it recommends an answer from the documents given, marked `(the agent's reading of the documents)`.
- Where the documents do not say, it recommends `not known yet`.
- For "Already housed?" it reads the `atlas.md` of every atlas in `atlases/` and `atlases/archive/` and names in its recommendation any whose work covers this one.
- For "Repeating work expected?" it recommends `Yes` or `No` where the documents say, with its reading in one clause, and `not known yet` where they do not.
- Where the record holds no answer to it and the kind reads `recurring-work`, it may recommend `Yes`.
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

Why: repeating work is defined once, before any work starts.
❓ **Q5** - **Repeating work expected?** Will this atlas hold work that repeats, done again as jobs? Answer Yes, No or not known yet, then any words.

➡️ <Yes | No | not known yet>[ — <the reading, one clause>] (the agent's reading of the documents)

---

❓ **Q6** - **Which kind?** One kind for this atlas, one line of text, any words. The suggested kinds: project-build, recurring-work, maintenance, dev-ops, audit, accounting. Any word of Operator is also valid.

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
- A kind is one line of text, any words; an atlas carries one kind. The kind line holds the kind's text alone, typed or taken from a recommendation; the `"go with recos"` form records the five scoping answers only. The kind describes only: no skill acts on the kind, and nothing behaves differently by it.
- "Repeating work expected?" is answered `Yes`, `No` or `not known yet`, then any words. An answer opening with none of the three, in any case, is asked again, for that question alone; nothing is written meanwhile.
- The kind decides nothing on repeating work: the answer alone does.

**Reading the answer to "Repeating work expected?"** One reading, used everywhere:
- The answer's own text is the text after its `"go with recos" — ` opening, where it has one; otherwise the answer whole.
- Repeating work is expected only where that text's first word is `Yes`, in any case; a comma, a full stop or a dash after the word changes nothing.
- `not known yet` reads as not expected, as `No` does.
- A record with no answer to the question — an earlier record, with four bullets — reads as not expected.
- The checklist (§4d), the scope call (§4c) and the hand-backs (§5) read the answer this way and in no other.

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

The suggested destinations are not derived here: the destination skill derives and writes them on the Operator's call `/roadwork-destination <atlas-slug> propose`, its section 8.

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
**Guidebook offer:** made at the making, <date>

_Description derived from vision.md by /roadwork-atlas, <date>; the Operator may rewrite it._
<the description: at most two sentences>

## Scope
_Asked by /roadwork-atlas, <date>; the Operator's answers, in their words._
- **One outcome?** <the answer>
- **One way of working?** <the answer>
- **One job or several?** <the answer>
- **Already housed?** <the answer>
- **Repeating work expected?** <the answer>

Changes:
- <date>: <kind | the question's short name> — before: <the earlier value>
```

The kind and the scope section, as the round of §3 answered them:
- The kind line is `**Kind:** <kind> (the Operator, <date>)`, `<kind>` the kind's bare text, never the `"go with recos"` form.
- The kind line stands directly after the `**charter.md:**` line; a record without that line takes the kind line after its last source line. Its date is the day the current kind was given.
- The section `## Scope` stands after the description; the section `## Suggested destinations`, where one exists, follows it.
- A making writes no `## Suggested destinations` section.
- Its first line carries the date of the atlas's first round; then the five bullets, `- **<the question's short name>** <the answer>`, in the round's order, each answer as §3 records it.
- The kind line and the five bullets always hold the current values.
- The list headed `Changes:` is absent until the first change (§4c); at a making the section ends after the five bullets.
- An earlier record, made with four bullets, reads as not expected (§3) and gains the fifth bullet only at a scope call (§4c), directly after "Already housed?".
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

The guidebook offer's lines, the record of the offer of §5 and its answers:
- A making writes the offer line, dated the day of the making, and no answer line:

```
**Guidebook offer:** made at the making, <date>
```

- Where it stands: directly after the first of these the record holds.
  1. The validated line.
  2. The status line.
  3. The kind line.
  4. The last source line.
- Answer lines follow it, one per answer, oldest first, the latest at the end; only the guidebooks call writes one (§4g), a skip's or a naming's:

```
- <date>, the Operator: skipped — "<their words>"
- <date>, the Operator: named <guidebook-slug>[, <guidebook-slug>] — "<their words>"
```

- "Their words" is the Operator's whole message, as typed, the call included, as the status line records it (§4d).
- Silence is never a skip: a making not followed by the guidebooks call, or a reply that is not that call, leaves the record with no answer line.
- An earlier atlas, one whose record holds no offer line, gains it only with its first answer, written by the guidebooks call directly above that answer line, in this form:

```
**Guidebook offer:** not made at the making
```

- A guidebook written for the atlas writes nothing into the record: no skill writes a line for it, and the checklist's sixth line reads it from the listing at the call (§4d).
- No answer line is ever removed or rewritten; a later answer adds a line, and the offer line is never rewritten.
- The scope call, the status call and validating write no offer line and no answer line.

A core document's source line reads `made by interview, <date>` where the interview of §4f made it, whole; after a passage re-make it reads `<the earlier source>; a passage re-made by interview, <date>`. No other call rewrites a source line.

One atlas per call; the three documents, the charter where given, made by `/roadwork-charter` or placed by hand, `atlas.md`, and the kept copies under `earlier/` (§4f), and nothing else in the folder. A charter made by `/roadwork-charter` or placed by hand later leaves the `**charter.md:**` line reading `none given at creation`; no call rewrites it, and the Operator may edit it by hand.

## 4c. The scope call — the round on an open atlas

`/roadwork-atlas <atlas-slug> scope` asks the round of §3 on an open atlas, an earlier atlas among them, and writes its answers into that atlas's `atlas.md`; nothing is written before the answer. Step by step:
1. Resolve the slug: an atlas in `atlases/`, `archive/` excluded; any other slug is refused with one line (§1), nothing written. Under a suspended atlas the call is refused by status, in the form §1 gives, with its sentence, its invocation line and its box; nothing is written.
2. Read its `atlas.md`, its three documents, its charter where the folder holds one, and the `atlas.md` of every other atlas in `atlases/` and `atlases/archive/`.
3. Ask the round of §3, in its form, closed by `go with recos` and `go with recos except:`.
4. Where the record holds a kind or an answer, that current value, as the record holds it, is the recommendation, marked `(the agent's reading: the current answer)`.
5. Where it holds none — an earlier atlas's first scope call — the agent recommends from the documents, as at a making.
6. "Already housed?" leaves the atlas itself out of the atlases it reads.
7. Take the answers as §3 takes them: a question left out is asked again, nothing written meanwhile.
8. Say the lines on two atlases and on an atlas that covers the work as at a making, with two differences, since the atlas exists: the already-housed line reads `Already housed: <atlas-slug> covers this work — <the reading, one clause>.`, with no recommendation against a new atlas; the two-atlases line reads `Two atlases: <the reading, one clause>. The split is yours to make — the new atlas by its own `/roadwork-atlas` call, a changed document replaced by hand: <the two atlases, one clause>.`; each ends `In doubt: <why>.` where the agent is in doubt. Print no `make the atlas` and no `stop` boxes, and ask no second word: step 9 follows the round's answers.
9. On the answer, write the kind line and the scope section of §4 into the record, its five bullets with it, and nothing else: no other line changes, the status line included, no suggestion is derived, no document is touched. An earlier atlas gains no status line by a scope call. A record with four bullets gains the fifth directly after "Already housed?".
10. After the write, read the answer as §3 reads it, and count the pre-mapped destinations as §4d counts them. Where the atlas is active, its record did not read as expected before the call, it reads as expected now, and none counts, print this one line; the status is not changed:

```
The atlas <atlas-slug> is active and expects repeating work; no pre-mapped destination naming it is approved. Its status is unchanged.
```

11. Where the atlas is pending, reads as expected after the write, and none counts, the hand-back prints the pre-mapped offer of §5.
12. Read the checklist's sixth line as §4d reads it. Where it would read unmet, under a pending or an active atlas, the hand-back prints the guidebook offers of §5, in its order and form; otherwise it prints §5's one guidebook offer for an answered offer. The scope call writes no offer line and no answer line.

How a change is kept:
- A current value taken again — by `go with recos`, or left out of a `go with recos except:` list — is unchanged and stays as the record holds it.
- A new value is recorded as §3 records it, and the value it replaces gains one line at the end of the list headed `Changes:`, in this form: `- <date>: <kind | the question's short name> — before: <the earlier value>`.
- A change to the kind is named `kind`; a change to an answer by the question's short name, for example `One outcome?` or `Repeating work expected?`.
- The list opens, after a blank line below the five bullets, at the first change; it grows by one line per change, and no line is ever removed.
- An unchanged kind or answer gains no line.
- An earlier atlas's first scope call has no earlier value, so it writes no `Changes:` line.
- The fifth question's first answer on a record with four bullets replaces no earlier value either, so it writes no `Changes:` line.
- The scope section's first line keeps the date of the first round; the kind line takes the date of the kind's latest change.

## 4d. The status call — active, pending or suspended

`/roadwork-atlas <atlas-slug> status <active | pending | suspended>` sets an open atlas's status, on the Operator's word alone; what each status allows is the constitution's bullet "Atlases". Any change between the three is allowed at any time. The call is taken under every status, suspended included. It writes the record's status line and nothing else — after the checklist, the status line and the validated line: no other line changes, no suggestion is derived, no document is touched. A call for pending or suspended does not validate. Step by step:
1. Resolve the call: a slug of no open atlas (`atlases/`, `archive/` excluded), or another word than the three after `status`, is refused in one line, nothing written.
2. Read the current status as the constitution's bullet "Atlases" says: no status line reads active.
3. A status line whose value is none of the three reads as pending, and the skill says so in one line: `The atlas <atlas-slug> has an unreadable status line; it reads as pending.`
4. A call naming the status the atlas already has writes nothing and says so in one line: `The atlas <atlas-slug> is already <status>; nothing is written.` An unreadable status line is not a status the atlas has: a call for pending on it writes the line.
5. An earlier atlas already reads as active, so a call for active on it writes nothing and says so in that same line.
6. A call for pending or suspended writes the status line in that call; no checklist and no second word are asked.
7. A call for active validates the three documents as §4e says, then shows the checklist below before anything is written, then asks one word by two boxes; where the checklist's fifth line reads unmet, it refuses instead, as below.

**The status line it writes.** Its form and place are §4's:
- The form: `**Status:** <status> (the Operator, <date>: "<their words>")`, the date the day of the write.
- "Their words" is the Operator's whole message, as typed, the call included.
- An offer's id typed alone records the offer's text, then `typed as O<n>`: `"<the offer's text>, typed as O<n>"`.
- After the checklist, the line holds the call and the word, joined by ` — `: `"/roadwork-atlas <atlas-slug> status active — activate"`.
- A record holding a status line has it rewritten in place, the first where it holds two; a record without one gains it where §4 places it.

**The checklist.** A call for active validates, then shows the checklist before anything is written, from pending and from suspended alike. Each line reads met or unmet:
- `core documents present and validated` — met when the folder holds `vision.md`, `intent.md` and `architecture.md`, none of them empty, and validating finds nothing.
- `kind recorded` — met when the record holds a kind line.
- `scoping answers recorded` — met when the record's `## Scope` section holds an answer under each of the first four questions; a record with four bullets meets it as before.
- `folder charter read` — met where the folder's charter was read at the call, or the folder holds none; the call reads `charter.md` at the roadwork folder's root for this line, its presence deciding.
- `repeating work defined` — met where repeating work is not expected, the answer read as §3 says, or where a pre-mapped destination counts; unmet where it is expected and none counts.
- `guidebook offer answered` — met where a guidebook is written for the atlas, where the record's latest answer line is a naming or a skip, or where the record holds no offer line, the atlas made before the offer; unmet where the record holds the offer line and no answer line, and no guidebook is written for the atlas.

The questions `scoping answers recorded` counts are the first four §4 writes into the scope section; "not known yet" is an answer there and counts as one. The fifth question is read by the fifth line alone. The checklist's lines are open to more; this skill shows these six.

**What counts.** The fifth line is read from the requirements files in `destinations/`, `archive/` left out, at the call. A pre-mapped destination counts where its requirements file's `atlas` key names this atlas and its `pre-mapped-state` key reads `approved`. One reading `not approved` or `withdrawn` does not count; nor does one whose `atlas` key names another atlas, or none; nor one under `destinations/archive/`.

**What counts for the sixth line.** It is read at the call, from the record and from the guidebook skill's listing, `node <guidebook skill>/scripts/guidebooks.mjs list`.
- The held guidebooks are those the listing prints under `guidebooks: <n>`; one under `guidebooks/archive/` or `guidebooks/outgoing/` is not held and does not count, even where its header names this atlas.
- A guidebook is written for the atlas where it is held and its header reads kind `atlas`, naming this atlas: its listing line ends `— written for the atlas <atlas-slug>`.
- A held guidebook written for nothing, or for another atlas or a destination, counts only through a naming's answer line.

It prints:

```
Checklist for the atlas <atlas-slug>, now <status>:
- core documents present and validated: <met | unmet>
- kind recorded: <met | unmet>
- scoping answers recorded: <met | unmet>
- folder charter read: <met | unmet>
- repeating work defined: <met | unmet> — <its reason, in one of the forms below>
- guidebook offer answered: <met | unmet> — <its reason, in one of the forms below>
```

The fifth line takes one of these forms: the first where an answer is recorded and reads as not expected, its own text not opening `not known yet`, in any case; the second where it opens so; the third where the record holds no answer; the fourth where repeating work is expected and one or more count, each named; the last where it is expected and none counts.

```
- repeating work defined: met — not expected
- repeating work defined: met — not known yet; reads as not expected
- repeating work defined: met — no answer recorded; reads as not expected
- repeating work defined: met — <destination-slug>[, <destination-slug>] approved
- repeating work defined: unmet — expected; no pre-mapped destination naming <atlas-slug> is approved
```

The sixth line takes one of these forms:

```
- guidebook offer answered: met — <guidebook-slug>[, <guidebook-slug>] written for this atlas
- guidebook offer answered: met — <guidebook-slug>[, <guidebook-slug>] named by the Operator, <date>
- guidebook offer answered: met — skipped by the Operator, <date>
- guidebook offer answered: met — never offered; the atlas was made before the offer
- guidebook offer answered: unmet — no guidebook written for <atlas-slug>, none named, no skip
```

Which form:
- The first form wins wherever one or more guidebooks are written for the atlas, each named, whatever answer lines the record holds.
- Else the latest answer line decides: a naming takes the second, its slugs and its date as the line records them; a skip the third, with its date.
- The second form is read from the record alone: the named guidebooks are not looked up, so a naming stands though a named guidebook is later archived.
- Else a record with no offer line takes the fourth, and one with the offer line and no answer line the fifth.
- The sixth line informs only and never refuses: the two boxes are printed whatever it reads, and `activate` writes as written below, whatever the sixth line reads.

Above the checklist, §4e's result line is printed, `Validated <date>: clean` or `Validated <date>: <n> findings`; where the first line is unmet, the findings are printed under the checklist, one line each in §4e's forms. Where neither charter exists, the line `Charter boundaries not checked: no charter exists.` follows, met or unmet; it is no finding, and leaves the line met.

**The guidebook offer, answered later.** Where the sixth line reads unmet under a pending atlas, the three guidebook offers of §5 are printed, in §5's order and form, the held guidebooks named:
- Where the fifth line reads met: after the checklist and its findings, before the two boxes, their ids from **O1** on.
- Under the refusal below: the guidebook offers follow after the refusal's own offers, their ids following on.
- From suspended, where the sixth line reads unmet, neither way runs, so no guidebook offer is printed; in their place, before the two boxes or after the refusal's offer, one line:

```
The guidebook offer is answered only under a pending or an active atlas.
```

- That line speaks of a skip and a naming, which the guidebooks call records: a guidebook written for the atlas counts under whatever status it is made, since no status touches a guidebook.
- A call for active on an active atlas prints as step 4 says, no checklist and so no guidebook offers: under an active atlas the offer is answered by the guidebooks call (§4g), offered by the scope call's hand-back (§4c).

Where the fifth line reads met, two boxes follow, each after one sentence: typing the first activates the atlas as it stands; typing the second writes nothing and ends the call.

```
activate
```

```
stop
```

The answer:
- `activate` writes the status active and the validated line, whatever other lines are unmet; `stop` writes neither, and nothing else. Neither writes an offer line or an answer line.
- The validated line holds the result validating printed before the checklist, in §4's form and place.
- So a suspended atlas's record gains its validated line only with the word that activates it.
- The checklist refuses on the fifth line alone: on every other line the Operator decides, knowing what is missing.
- The record is unchanged until the word; a session that ends before it leaves nothing written.

**The refusal.** Where the fifth line reads unmet, from pending and from suspended alike, the result line, the checklist and any findings stand as printed above; neither box is printed, nothing is written — no status line, no validated line — and then, in a code box:

```
Refused: the atlas <atlas-slug> expects repeating work and no pre-mapped destination naming it is approved; the atlas's record is not changed.
```

From pending, these offers follow, in this order, each a sentence, an invocation line and a box — the second a sentence and its box holding its text, being one the Operator completes — their ids from **O1** on. First, one per pre-mapped destination whose requirements file in `destinations/` names the atlas by its `atlas` key and reads `not approved`,
**O<n>** — Typing this approves the pre-mapped destination `<destination-slug>` on your word:

`/roadwork-destination <destination-slug> approve`

```
O<n>
```

Then, **O<n+1>** — Typing this makes a pre-mapped destination with you:

```
/roadwork-destination <new-slug> pre-mapped <description>
```

Then, **O<n+2>** — Typing this asks the scoping round again; the answer may be changed there:

`/roadwork-atlas <atlas-slug> scope`

```
O<n+2>
```

From suspended, neither way runs, so one offer follows in their place, **O1** — A pre-mapped destination is made, and the answer changed, only under a pending atlas. Typing this sets the atlas pending:

`/roadwork-atlas <atlas-slug> status pending`

```
O1
```

Then, from pending, where the sixth line reads unmet, the three guidebook offers above; from suspended, the one line above in their place.

An approval activates nothing: after one, the atlas is activated only by a call for active and the word `activate`.

The status call replies with the status line and, after `activate`, the validated line as written, or the one line saying why nothing was written, or the refusal and its offers, then the offers of §5 that apply to it: the folder's charter offer where the folder holds none, the back offers and the fact suffix.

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

The interview call replies with the document as written, shown as the constitution's part "The document before the offers" states, the validating result, the record's changed lines, then the back offers and the fact suffix; an ended interview replies with its one line, then the same offers.

## 4g. The guidebooks call — the offer answered

`/roadwork-atlas <atlas-slug> guidebooks <skip | guidebook-slug …>` answers the guidebook offer of an open atlas (§5) on the Operator's word: the word `skip` records a skip; one or more guidebook slugs record a naming, the held guidebooks the Operator says cover the atlas. The typed call is the Operator's word: no second word is asked, and no answer line is written but by this call. A guidebook written for the atlas needs no call: the checklist reads it from the listing (§4d). Step by step:
1. Resolve the slug as the scope call does: an atlas in `atlases/`, `archive/` excluded; any other slug is refused with one line (§1), nothing written.
2. Read the atlas's status as the constitution's bullet "Atlases" says. Under a suspended atlas the call is refused by status, in the form §1 gives, with its sentence, its invocation line and its box; nothing is written. Under a pending or an active atlas, or one with no status line, the call is taken.
3. Read the words after `guidebooks`. With nothing after it, or with `skip` beside any other word, refuse; nothing is written:

```
Refused: the guidebooks call takes the word skip, or the slugs of guidebooks the roadwork folder holds; nothing is written.
```

4. The word `skip`, alone after `guidebooks`, is always the skip, even where a held guidebook bears the slug `skip`: write the offer line where the record lacks it, then the skip's answer line.
5. Otherwise the words are guidebook slugs. Run `node <guidebook skill>/scripts/guidebooks.mjs list`; each slug must be one it prints under `guidebooks: <n>`, a held guidebook. Where one is not — one under `guidebooks/archive/` or `guidebooks/outgoing/`, or none at all — refuse the whole call, naming the first such slug; nothing is written:

```
Refused: <guidebook-slug> is no guidebook the roadwork folder holds; nothing is written.
```

6. Otherwise write the offer line where the record lacks it, then the naming's answer line, each slug once, in the order first typed: a slug typed twice is recorded once.
7. Nothing else in the record changes — no other line, the status and validated lines included; no document is touched; nothing is validated.

The lines it writes, in §4's form and place:
- The offer line, where the record lacks it — an earlier atlas — is `**Guidebook offer:** not made at the making`, with the answer line directly under it.
- The answer line's date is the day of the write; "their words" are the Operator's whole message, as typed, the call included; an offer's id typed alone records the offer's text, then `typed as O<n>`, as the status line does (§4d).
- The answer line stands at the end of the answer lines, or directly under the offer line where none is there.
- An answer may be given again, under a pending or an active atlas: each call gives one more answer line, and no answer line is ever removed or rewritten.

Its reply, in this order:
1. One of these two lines, the naming's with each slug once:

```
Recorded: guidebook making skipped for the atlas <atlas-slug>.
Recorded: <guidebook-slug>[, <guidebook-slug>] named for the atlas <atlas-slug>.
```

2. The record's offer line and its answer lines, as written.
3. The next-step offer, **O1**: under a pending atlas it is the call for active, in §5's words for that offer, the offer `/roadwork-atlas <atlas-slug> status active`; under an active atlas, or one with no status line, it is the listing offer, in §5's words, the offer `/roadwork-destination`.
4. Then the back offers and the fact suffix, as §5 ends.

A refused call replies with its line, and with its sentence, invocation line and box where §1 gives them, then the back offers and the fact suffix.

## 5. Save and hand back

Save in the register. Reply with: the folder's path; the sources, one line each, the charter's source with the other three, or `none given at creation`; the description, marked derived; then `atlas.md`, shown as the constitution's part "The document before the offers" states, before the offers. A scope call prints no proposing offer: it replies with the atlas's `atlas.md`, shown as that part states, then the offers below less the proposing offer.

At a making, first, before the listing offer, the proposing offer, **O<n>** — "Typing this proposes the destinations of the atlas `<atlas-slug>` from its core documents:"

`/roadwork-destination <atlas-slug> propose`

```
O<n>
```

Then the listing offer, **O<n+1>** — "Typing this lists the destinations; updating one by its slug asks which atlas it serves:"

`/roadwork-destination`

```
O<n+1>
```

Then the guidebook offers: up to three, in this order — the first two each a sentence and its box holding its text, being offers the Operator completes; the third a sentence, an invocation line and a box — each the next id from **O<n+2>** on. The held guidebooks are those `node <guidebook skill>/scripts/guidebooks.mjs list` prints under `guidebooks: <n>`, run at the hand-back, each named by its slug; one under `guidebooks/archive/` or `guidebooks/outgoing/` is not held, and is never named. The offer is answered three ways: a guidebook written for the atlas, made with the first offer or already held; a naming, by the second; a skip, by the third. The making writes the offer line alone (§4); the agent answers none of the three, and silence is never a skip.

The first, always; its sentence where one or more guidebooks are held, then where none is:

The roadwork folder holds these guidebooks: `<guidebook-slug>`[, `<guidebook-slug>`]. One written for the atlas `<atlas-slug>` answers this offer. Typing this makes one with you:

The roadwork folder holds no guidebooks: none yet. One written for the atlas `<atlas-slug>` answers this offer. Typing this makes one with you:

```
/roadwork-guidebook <guidebook-slug> <description>
```

The second, only where one or more guidebooks are held; its box keeps its text, being one the Operator completes, the placeholder for the Operator to fill with the held guidebooks that cover the atlas, the agent naming none:

Typing this names the guidebooks the folder already holds that cover the atlas `<atlas-slug>`, on your word:

```
/roadwork-atlas <atlas-slug> guidebooks <guidebook-slug>[ <guidebook-slug>]
```

The third, always:

Typing this skips guidebook making for the atlas `<atlas-slug>`, on your word; the skip is recorded:

`/roadwork-atlas <atlas-slug> guidebooks skip`

```
O<next>
```

A scope call prints these three where the checklist's sixth line would read unmet (§4c, step 12); where it would read met, it prints in their place one offer — its sentence and its box holding its text, being one the Operator completes, the next id — "Guidebooks for this atlas may be made before its destinations. Typing this makes one with you:" — and the offer `/roadwork-guidebook <guidebook-slug> <description>`.

Then, at a making where repeating work is expected, the answer read as §3 says, one offer — its sentence and its box holding its text, being one the Operator completes, the next id: no pre-mapped destination can name a new atlas yet, so the offer names the condition — "The atlas `<atlas-slug>` expects repeating work; activating it is refused until one pre-mapped destination naming it is approved. Typing this makes one with you:":

```
/roadwork-destination <new-slug> pre-mapped <description>
```

A scope call prints the same offer, after the guidebook offers, where §4c's step 11 says.

Then, at a making, one offer — its sentence, its invocation line and its box, the next id: the atlas is pending, and only the Operator's status call activates it — "The atlas `<atlas-slug>` is pending; nothing is filed or built under it until it is active. Typing this shows the atlas's checklist, then activates it on your word:":

`/roadwork-atlas <atlas-slug> status active`

```
O<next>
```

Then, where the roadwork folder holds no charter — no `charter.md` at its root — one offer — its sentence, its invocation line and its box, the next id: nothing waits on a charter, and the offer runs nothing — "The roadwork folder has no charter; nothing waits on one. Typing this makes one with you:":

`/roadwork-charter folder`

```
O<next>
```

Where the folder holds a charter, this offer is not printed. Over a missing charter nothing is asked or refused: the call goes on as written.

Then the back offers as `/roadwork-ingest` §5b computes them — up to four, most recent first, as offers only. Then the fact suffix, by the clock (the glossary's **Fact suffix** entry). As a checkbox list where the host has a question tool, blocks otherwise (the terms table's **Offer form** row).

## Never

Never interview, except the round of scoping questions and the kind, at a making and at a scope call, which changes no document, and a core document made by interview on the Operator's asking (§4f), which changes no other document; never make a core document by interview on the agent's own initiative; never update an atlas, except the scope call's kind line and scope section, the status call's status line, the validated line where §4e says, the offer line a making writes and the guidebooks call's offer line and answer lines (§4g), and a core document re-made by interview, its source line and its kept copy under `earlier/` (a changed document may still be replaced by hand, a charter also through `/roadwork-charter`; the scope call writes those two and nothing else); never delete or overwrite a kept copy, or any document of the Operator's but by a re-make that keeps it first; never grade a document; never write the status line but at a making, which writes it pending, or on the Operator's status call (§4d), and never into an earlier atlas but by a status call that changes its status; never interview, rewrite, edit or move a charter, the folder's or the atlas's; never archive or move an atlas (retirement to `atlases/archive/` is by hand); never write a destination or its `atlas` key (that is `/roadwork-destination`'s); never activate an atlas whose fifth line reads unmet; never refuse on the sixth line; never write an answer line but on the Operator's guidebooks call, and never answer the guidebook offer for the Operator; never remove or rewrite an answer line; never propose a pre-mapped destination: the hand-back and the refusal offer the call that makes one with the Operator; never derive or write a suggestion; never a second atlas in one call; never write anything on a refusal.
