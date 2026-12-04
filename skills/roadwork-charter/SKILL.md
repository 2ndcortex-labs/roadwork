---
name: roadwork-charter
description: Makes, receives or changes a charter, the terms work is held to, for the roadwork folder or for one atlas, with the Operator.
when_to_use: Use when the user says /roadwork-charter, "new charter", "here is a charter", "change the charter", "the terms for every atlas".
argument-hint: "[folder [<document>] | atlas <atlas-slug> [<document>]]"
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
7. Print the draft whole and verbatim. Then one sentence and `confirm` in its own block, and one sentence and `charter except:` in its own block:

```
confirm
```

```
charter except:
```

`confirm` writes the draft as printed. `charter except:` takes the draft with the parts amended, added or struck after the colon; the changed draft is printed whole again, with the same two blocks. Nothing is written before `confirm`.

On `confirm`, write `charter.md` at the roadwork folder's root, or `atlases/<atlas-slug>/charter.md`. The file holds the charter's words alone: no title line, no line of the skill's, no date, no changelog.

## 4. Receive — a document given

A document is received as the charter, with no interview. Read it as the atlas skill reads a part: a path by the host's file read; an address by the host's `WebFetch` tool, asked for the page's text whole and verbatim, nothing summarised; a paste from the message, its lines as given.

It is saved as given: bytes unchanged, or an address's text as fetched.

- No charter there: save it at once, at the path §3 names.
- A charter there already: write nothing yet. Print the charter now, whole and verbatim, then the document, whole and verbatim, each under one line naming it. Then one sentence and `confirm` in its own block. On `confirm` the document replaces the charter; any other answer leaves the charter as it is.

## 5. Change — a charter there, no document

A change runs on the Operator's invocation only. Words that say what should change, and name no skill and no trigger phrase, never run this skill on the agent's own initiative, and no work item's plan calls it as a step. Such words are an instruction to do work and are filed as a work item, as any other; that work's step for the change is the Operator's own call of `/roadwork-charter`, offered and never run by the build (the constitution's bullets "Charters" and "Steps and tools").

1. Read the charter back whole and verbatim, as it stands, before any question.
2. Then ask one question: what changes?
3. The Operator names the passage in their words. Find it by meaning, whatever the charter's form.
4. Interview only that passage, as §3 asks a part. Where the Operator's answer already gives the passage's new words, those words are the answer and no round is asked. "nothing" removes the passage.
5. Print the changed draft whole, every other line as it stood. Close with `confirm` and `charter except:`, as §3 does. Nothing is written before `confirm`.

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
