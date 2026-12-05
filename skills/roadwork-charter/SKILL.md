---
name: roadwork-charter
description: Makes, receives or changes a charter, the terms work is held to, for the roadwork folder or for one atlas, with the Operator.
when_to_use: Use when the user says /roadwork-charter, "new charter", "here is a charter", "change the charter", "the terms for every atlas".
argument-hint: "[folder [<document>] | atlas <atlas-slug> [<document>]]"
---

## Prerequisites

The constitution's core, `roadwork-constitution.md`, is found by walking up from the working directory: at each folder, `.claude/rules/roadwork-constitution.md`; the first found is read whole, once, unless it is already in the working context. If no folder holds it, tell the Operator this vital information is missing and refuse to run this skill. Then follow its bullet "Before a skill acts". Beyond the core, this skill reads: `roadwork-charters.md`, `roadwork-atlases.md`.

## Sub-agents

As the constitution's bullet "Sub-agents and their models" states, its part "In every skill".

# roadwork-charter — a charter, made with the Operator

This skill is a tool beside the lifecycle and a maker skill: it runs on the Operator's invocation, and an agent never picks it as the way to do work it was asked for.

Roadwork conventions: `roadwork-constitution.md`, its terms table and its glossary (the Charters bullet, the single home of the rules this skill follows). A charter is the terms work is held to, in the Operator's words, at two levels: the roadwork folder's, `charter.md` at the roadwork folder's root, and an atlas's, `atlases/<atlas-slug>/charter.md`, which states only what differs from the folder's. This skill makes one by interview, receives one from a document, or changes one. It writes the charter file and nothing else: never an atlas's `atlas.md`, whose charter source line stays the making's record. A charter placed or replaced by hand stays valid, and this skill reads it as it stands.

The nine parts, in this order: scope, what is in and what is out; when it ends; how success is seen; who decides; how destinations rank; standing constraints; the parties; the change rule; purpose.

## 1. Resolve the invocation

A batch (`ref && ref`) is refused here: one charter per call.

- **bare** (no argument): the list of §2. Writes nothing.
- **`/roadwork-charter folder`**: the roadwork folder's charter.
- **`/roadwork-charter atlas <atlas-slug>`**: the charter of one open atlas — a folder in `atlases/`, not in `atlases/archive/`.
- The word `folder` or `atlas` comes first and is never read as a slug.
- **Either call with a document after it**: on the invocation line, a path or an address (URL) after `folder` or after the atlas's slug; or pasted in the message, introduced by a line at column zero reading `## charter`, running to the message's end, saved without that introducing line. Any other text in the message is not a document.
- What each call does, by what is there:
  - No charter there, no document: create, §3.
  - A document given: receive, §4; where a charter is there already, the document replaces the charter on the Operator's `confirm` (§4).
  - A charter there, no document: change, §5.

The refusals, each one line naming the cause:
- an atlas call with no slug, or naming no open atlas;
- a first word other than `folder` or `atlas`, or anything else this skill does not take;
- a document that cannot be read, for the causes the atlas skill names: a path that does not exist or is not a text file; an address that does not answer, answers with an error, or returns an empty body or a body with no text.

Nothing is written on a refusal, and nothing is asked.

**The atlas's status.** An atlas call reads the atlas's status as the constitution's bullet "Atlases" says. An atlas's charter is made or changed while the atlas is pending or active. Under a suspended atlas the call is refused, nothing is written, and the reply reads:

```
Refused: the atlas <atlas-slug> is suspended; its charter is not made, received or changed.
```

**O1** — Typing this shows the atlas's checklist, then activates it on your word:

`/roadwork-atlas <atlas-slug> status active`

```
O1
```

No status touches the folder's charter: the folder call and the bare call are never refused by status.

## 2. The bare call — the charters

Print one line for the folder, `folder: present` or `folder: none`, by the presence of `charter.md` at the roadwork folder's root. Then one line per open atlas, by slug in alphabetical order: `<atlas-slug>: present` or `<atlas-slug>: none`, by the presence of `atlases/<atlas-slug>/charter.md`. A bare call writes nothing.

## 3. Create — the interview

The interview runs in `/roadwork-destination`'s pattern: a read-back, then rounds, one recommendation per question, the Operator's word deciding.

1. Read what bears on the charter:
   - For the folder: the open atlases' documents and charters.
   - For an atlas: the skill reads the folder's charter first, then the atlas's three documents.
2. Read back what was read, by path, with your reading of it marked as yours. Ask the two questions: anything to add? any comments on the reading?
3. The first round asks the nine parts, in their order, in `/roadwork-intentify`'s round form (its "Format each round").
   - Scope is two questions: what is in, then what is out.
   - Each other part is one question, the purpose last, after the change rule.
   - Each question carries one recommendation, drawn from what step 1 read.
   - Where nothing read bears on a part, the recommendation reads "leave out".
   - "nothing" is an answer and leaves the part out.
   - "nothing" to one half of scope leaves that half out; "nothing" to both halves leaves scope out.
   - The purpose question recommends "leave out" where the vision and the intent step 1 read already state the purpose.
   - Whether they state it is the session agent's reading, by meaning; in doubt, the recommendation says so.
   - "leave out" or "nothing" to the purpose writes none.
4. For an atlas, each question asks whether the atlas differs from the folder's charter on that part, quoting what the folder's charter says there. Only what differs is asked and written: "no difference" leaves the part out.
   - Each half of scope, and the purpose, is asked the same way; "no difference" leaves it out.
   - Where the folder holds no charter, say so in one line and ask each part in full.
   - Where the folder's charter lacks the part, or the half, say so in one line and ask it in full.
   - Find the folder's passage on a part or a half by meaning, whatever its charter's form.
5. Close each round as `/roadwork-intentify` closes an ordinary round. A further round asks only what an answer left open.
6. Stop when nothing is left open. Where the purpose answered differs from a vision or an intent step 1 read, say one line before the draft:

   ```
   The purpose differs from `<the document's path>`: `<the difference, in a clause>`; the `<vision | intent>` holds.
   ```

   - One such line per document it differs from.
   - Nothing is refused: the Operator decides, and the draft carries the purpose as answered.

   Write the draft from the Operator's answers:
   - one heading per part answered, `## <the part's name>`, its first letter capital (`## Scope`); `## Scope` first, `## Purpose` last;
   - under `## Scope`, each half answered under its own heading, `### What is in`, then `### What is out`, and nothing else;
   - under every other heading, the Operator's words, exactly as answered;
   - a part or a half left out has no heading.
7. Print the draft whole and verbatim. Then one sentence and `confirm` as its own offer in the offer form, and one sentence and `charter except:` as its own offer in the offer form, its text kept in its box:

**O1** — Typing this confirms the draft (to write the draft as printed).

`confirm`

```
O1
```

**O2** — Typing this, completed after its colon with the parts amended, added or struck, takes the draft with those changes (to print the changed draft whole again).

```
charter except:
```

`confirm` writes the draft as printed. `charter except:` takes the draft with the parts amended, added or struck after the colon; the changed draft is printed whole again, with the same two offers. Nothing is written before `confirm`.

On `confirm`, write `charter.md` at the roadwork folder's root, or `atlases/<atlas-slug>/charter.md`. The file holds the charter's words alone: no title line, no line of the skill's, no date, no changelog.

## 4. Receive — a document given

A document is received as the charter, with no interview. Read it as the atlas skill reads a part: a path by the host's file read; an address by the host's `WebFetch` tool, asked for the page's text whole and verbatim, nothing summarised; a paste from the message, its lines as given.

It is saved as given: bytes unchanged, or an address's text as fetched.

- No charter there: save it at once, at the path §3 names.
- A charter there already: write nothing yet. Print the charter now, whole and verbatim, then the document, whole and verbatim, each under one line naming it. Then one sentence and `confirm` as its own offer in the offer form. On `confirm` the document replaces the charter; any other answer leaves the charter as it is.

## 5. Change — a charter there, no document

A change runs on the Operator's invocation only. Words that say what should change, and name no skill and no trigger phrase, never run this skill on the agent's own initiative, and no work item's plan calls it as a step. Such words are an instruction to do work and are filed as a work item, as any other; that work's step for the change is the Operator's own call of `/roadwork-charter`, offered and never run by the build (the constitution's bullets "Charters" and "Steps and tools").

1. Read the charter back whole and verbatim, as it stands, before any question.
2. Then ask one question: what changes?
3. The Operator names the passage in their words. Find it by meaning, whatever the charter's form.
4. Interview only that passage, as §3 asks a part. Where the Operator's answer already gives the passage's new words, those words are the answer and no round is asked. "nothing" removes the passage.
5. Print the changed draft whole, every other line as it stood. Close with `confirm` and `charter except:`, its text kept in its box, as offers in the offer form, as §3 does. Nothing is written before `confirm`.

On `confirm`, rewrite the file whole. The reply says what changed; the file keeps no record of it.

## 6. Save and hand back

Save in the register. Reply with the charter's path, then the charter, shown as the constitution's part "The document before the offers" states; after a change, one line saying what changed. Then the offers, each one offer — its sentence, its invocation line and its box (offer form), never invoked.

The next-step offer, **O1**:
- After the folder's charter, where an open atlas has no charter and is not suspended, the first such atlas by slug — "Typing this makes the charter of the atlas `<atlas-slug>` with you (to state what differs from the folder's charter):"

`/roadwork-charter atlas <atlas-slug>`

```
O1
```

- After an atlas's charter, where the atlas is pending — "The atlas `<atlas-slug>` is pending; nothing is filed or built under it until it is active. Typing this shows the atlas's checklist, then activates it on your word:"

`/roadwork-atlas <atlas-slug> status active`

```
O1
```

- Otherwise — "Typing this lists the destinations; updating one by its slug asks which atlas it serves:"

`/roadwork-destination`

```
O1
```

Then the back offers as `/roadwork-ingest` §5b computes them — up to four, most recent first, as offers only. Then the fact suffix, by the clock (the glossary's **Fact suffix** entry). As a checkbox list where the host has a question tool, blocks otherwise (the terms table's **Offer form** row).

## Never

Never write a charter the Operator did not confirm, except a document received where no charter was there; never write a word into a charter that is not the Operator's; never write an atlas's `atlas.md`, a destination, a map or an item; never make or change an atlas's charter under a suspended atlas; never change a charter on the agent's own initiative; never move or archive a charter; never write anything on a refusal.
