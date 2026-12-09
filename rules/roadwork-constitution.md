---
paths:
  - "**/roadwork-*/**"
  - "**/roadwork/**"
---
- **One register per project, `roadwork/`, typically and optimally at the Project Root (i.e. the folder where Claude was started) — no path under the project carries a register of its own.**

  - Its top level is eight folders and two files, and nothing else:
    - `todo/`, `feature/`, `spark/` — the three sub-registers, where the work is.
    - `docs/`, `destinations/`, `maps/`, `guidebooks/`, `atlases/` — what outlasts any one item.
    - `ordering.md` and `working.md` — the order and the in-process list (their own bullet below); beside them the register's own files: `CLAUDE.md`, its anchor; `config.json`, the settings file; and the folder's `charter.md`, where one is made (the bullet "Charters").
  - Every folder named here, and every `archive/` under one, carries an anchor `CLAUDE.md` saying what it holds and which bullet of this rule governs it.
  - The anchors below the top are `todo/CLAUDE.md`, `todo/unnavigated/CLAUDE.md`, `feature/CLAUDE.md`, `feature/unnavigated/CLAUDE.md`, `spark/CLAUDE.md`, `spark/archive/CLAUDE.md`, `docs/CLAUDE.md`, `docs/context/CLAUDE.md`, `destinations/CLAUDE.md`, `destinations/archive/CLAUDE.md`, `destinations/pre-mapped/CLAUDE.md`, `maps/CLAUDE.md`, `maps/archive/CLAUDE.md`, `guidebooks/CLAUDE.md`, `guidebooks/outgoing/CLAUDE.md`, `guidebooks/archive/CLAUDE.md`, `atlases/CLAUDE.md` and `atlases/archive/CLAUDE.md`.
- **The three sub-registers.**
  - `todo/`: fixes, chores, decisions to take, findings to trace; item file `todo.md`; one folder per destination, `todo/<destination-slug>/`.
  - `feature/`: new capabilities; item file `feature.md`; one folder per destination, `feature/<destination-slug>/`.
  - `spark/`: ideas for later, never worked; one folder per spark, `spark/<item-name>/`, holding `idea.md` alone, no frontmatter; `spark/archive/` for the converted, `spark/archive/<item-name>/`. A spark's only exit is conversion into a todo or a feature through `/roadwork-ingest`, on the Operator's word.
  - The test that tells a todo from a feature: a todo is done once and is then over; a feature is built once and reused when built. The Operator may name the kind against the test.
- **Where a work item sits.**
  - Under its destination's folder: `todo/<destination-slug>/<item-name>/`, `feature/<destination-slug>/<item-name>/`.
  - Under `unnavigated/` until a navigation cites it: `todo/unnavigated/<item-name>/`, `feature/unnavigated/<item-name>/`.
  - Each destination's folder, and `unnavigated/`, has its own `archive/`, a sibling of its items; a finished item moves there whole: `todo/<destination-slug>/archive/<item-name>/`, `feature/<destination-slug>/archive/<item-name>/`, and the same under `unnavigated/`.
  - A navigation is made when a destination is established, not later; items filed before it stay in `unnavigated/` unless the navigation cites them, and the cited ones move under the destination's folder in the navigation's own act.
- **The item name.**
  - Kebab-case, in the Operator's words, chosen when filed, never changed.
  - Unique across the whole register, not per folder: the reference `todo/<item-name>` omits the destination's folder, so one name is one item wherever it sits. A name is never reused, archived or not.
  - Never a skill name; an item that builds or changes a skill is named for its outcome, not for the command.
  - Five lines may follow the item file's owner line, and a sixth on a work item of a route, in this order: `**Destination:**` (written by the navigation), `**Waypoint:**` (on a work item of a route only, directly under the Destination line: the waypoint it travels to, written by the navigation or a sanity change; the bullet "Waypoints"), `**Map:**` (written by the interview, one per item), `**Guidebooks:**` (written by the interview when it writes the intent: the guidebooks read, slugs in backticks, comma-separated, or `none`), `**Referent:**` (written by the interview from the read-back's fourth question; what the product describes), `**Paths:**` (the paths the work touches, written when the source names them). None is a frontmatter key.
- **The item folder.**
  - Four files of record: the item file, `intent.md`, `plan.md`, `spec.md`. `GATES.md`, the ledger, joins at the build.
  - `intent.md`: what is wanted and why, in the Operator's words; placeholder until `/roadwork-intentify` writes it.
  - `spec.md`: what exactly changes and how anyone checks it; "not yet specified" is valid until `/roadwork-specplan` writes it.
  - `plan.md`: in what order it is built and the gates the build must pass; "not yet scoped" is valid until the same skill writes it.
  - What the build leaves beside them — a checker, its records, logs, review material — is the item's: it stays in the folder, moves with it to the archive, and is never mistaken for a fifth file of record. Nothing else is written into an item folder.
  - No `specs/` folder anywhere; a spec lives only in its item.
- **The five folders beside the work.**
  - `docs/`: documents that outlast any one item. Fixed members: `docs/teachme.md`, `docs/facts.md`, `docs/settings.md`; `docs/context/`, the graduated specs, one `docs/context/<item-name>.md` per item archived shipped, written by `/roadwork-verify-and-archive` and by nothing else; `local/`, instance material (the audit's instance-strings list and `twins.txt`, its twin pairs), local to the project, never shipped; `docs/<name>.source.md`, a document a tasksplit was made from.
  - The terms table lives in this constitution alone, its section "Terms — the plain word, the agent's word, the meaning": one row per glossary term. Every glossary term has a row; `/roadwork-audit` is the check, and `bin/check.mjs` in the Roadwork repository. The register keeps no copy.
  - `destinations/`: per destination `destinations/<destination-slug>.intent.md`, written first, and `destinations/<destination-slug>.prd.md`, written from it; `destinations/<destination-slug>.source.md` where a document was given. A destination is done when it is built: it holds at least one work item, and every one is archived (the Destinations bullet); then, on the Operator's archive call, `/roadwork-destination <destination-slug> archive`, all its files move together to `destinations/archive/`, as `destinations/archive/<destination-slug>.intent.md`, `destinations/archive/<destination-slug>.prd.md` and `destinations/archive/<destination-slug>.source.md`. Destinations made before the intent step have no intent file; the destination skill's update writes one. A pre-mapped destination's approved versions sit in `destinations/pre-mapped/<destination-slug>/<n>/`, each holding `intent.md`, `prd.md` and `map.md`, copied at its approval and never written again.
  - `maps/`: one `maps/<destination-slug>.md` per destination, `maps/<map-slug>.source.md` where a document was given; `maps/archive/` for the retired, as `maps/archive/<destination-slug>.md` and `maps/archive/<map-slug>.source.md`.
  - `guidebooks/`: one `guidebooks/<guidebook-slug>.md`, `guidebooks/<guidebook-slug>.source.md` where a document was given or a template was copied; `guidebooks/outgoing/` for what leaves the project — a template made in the project and every converted guidebook — as `guidebooks/outgoing/<name>.md`, drawn on by nothing (the Guidebooks bullet); `guidebooks/archive/` for the retired, as `guidebooks/archive/<guidebook-slug>.md` and `guidebooks/archive/<guidebook-slug>.source.md`.
  - `atlases/`: one `atlases/<atlas-slug>/` holding the Operator's `vision.md`, `intent.md`, `architecture.md` verbatim, their `charter.md` where one is given or made, the skill's `atlas.md`, and `earlier/`, where a document a re-make replaced is kept, dated; `atlases/archive/` for the retired, as `atlases/archive/<atlas-slug>/`.
- **The register.**
  - One per project, a copy of the Roadwork repository's `skeleton/`, made once by hand.
  - The Roadwork repository ships the skeleton with its anchors, the three docs — `docs/teachme.md`, `docs/facts.md` and `docs/settings.md` — and the settings file with every key empty; the rule, the skills and the agent files are copied into the project's `.claude/` folders by hand and refreshed by copying again.
  - It never ships a map or an item: maps and items are the project's own.
  - The project's law names the register's path; its reference prefix may be any, `main` among them.
  - A spec archived shipped graduates to the register's `docs/context/` as a decision record.
- **The settings file.**
  - `config.json` at the register's root holds the instance's values the skills read by key; its schema is the config skill's (`/roadwork-config`).
  - Two keys of the schema place the register in its project: `project-root`, the project's root as a path relative to the register (default `..`); `standards-folders`, the project's standards folders, relative to the project's root (default empty, none); both set with `/roadwork-config`, or by hand.
  - One key names a store of guidebook templates: `guidebook-templates`, a folder's full path or a repository's address (default empty, none); the guidebook skill's two scripts read it and nothing else does, and nothing writes to the store: a template made in the project waits in `guidebooks/outgoing/` until the Operator places it there.
  - Four keys serve the model cue and the level on offers (the section "Offers", its parts "The model cue" and "The judgement level"): `model-heavy`, `model-some` and `model-routine`, the model family the Operator ties to each rating level (default empty, none tied); `task-ratings`, the project's re-ratings of tasks (default empty, none).
  - One key says how a hand-back shows a written document (the section "Offers", its part "The document before the offers"): `review-mode`, `file` or `chat` (default `file`).
  - The settings are also read from one environment key, `ROADWORK_CONFIG`: one JSON object holding settings under the file's own key names, each value in the shape the file gives that key, a secret included; it holds the settings themselves and never the path of a file.
  - The file has the last word: a key the file sets takes the file's value; a key the file leaves empty takes the environment key's value, or else its default; the file has no way to say "none" over a value the environment key sets; with the environment key absent or empty, every key reads from the file alone and nothing asks for it.
  - A fault of the environment key never stops a run: where it holds no JSON object, the file alone is read; a value that fails its key's shape is skipped; a name that is no key of the schema is ignored; each is said in one line by the script's run with no argument.
  - In the script's lines, a value that came from the environment key is marked `(from ROADWORK_CONFIG)`; a value from the file carries no mark.
  - The environment key is read by the config skill's two scripts and by nothing else: the agent never reads it raw, never prints the environment whole while Roadwork is in use, and never writes it — every write goes to the file; a secret it carries is shown as "set, <n> characters", never its value.
  - **Every roadwork skill must read `config.json` before it acts** — a mandate, not a convenience: the register's `roadwork/config.json`, read once per run through the config skill's script with no argument, `node <config skill>/scripts/config.mjs`, and its lines held in the working context for the run — every key of the schema with its value, a secret as "set, <n> characters" or "empty", never its value. A skill that has not read it does not act, as a skill without the constitution in context does not act: the constitution read and `config.json` read are the two preconditions of every run. The file is read by the script and by nothing else — never opened, parsed or printed directly.
  - A key the run needs that reads empty takes the default the schema names for it, or the run does without it; no setting is asked for while every key is optional, and a key that is not optional is asked of the Operator by the config skill's empty-keys prompt, never by the running skill.
  - `docs/settings.md`, shipped with the skeleton, explains every key of the schema for people: what it is for, when set, when empty, how to set it, an example; it is copied from Roadwork and never changed by the project.
- **Frontmatter**
  - It opens every `todo.md` and `feature.md`: nine keys, always present, empty allowed; an item filed before the key existed reads an absent key as empty.
  - A `feature.md` carries ten: `onroad-cohort` ninth (see Cohorts) and `road-level` last.
  - The last key, `road-level`, is the item's level within its destination: `main`, `secondary` or `side`.
  - `road-level` is set by `/roadwork-nav-to-destination` from the destination's requirement, empty until then; the sanity todo is `main`.
  - `road-level` is read with the destination's `bucket-list-priority` to keep the loose order, never to rewrite it.
  - `blocker`: yes iff `blocking` is non-empty — derived, never set by hand.
  - `blocking`: the items this one blocks.
  - `blocked-by`: the items blocking this one; empty means not blocked.
  - `external`: an externality, a dependency that will not be met without something specific and out-of-band happening.
  - An operational pause in the due course — a deployment, a reboot, a wait on another party's answer — is never one, even when its mechanism is known broken.
  - A mechanism known broken is a finding for the archive step and a clause in the ordering reason.
  - `external` counts as blocked until the Operator clears it.
  - The spec skill states each such dependency as a fact in the spec's Dependencies section.
  - In the act that records "spec accepted", the skill recording it writes the key: the spec skill, or `/roadwork-make` when the acceptance arrives on its own line.
  - An entry another register item satisfies is a `blocked-by`, both sides written.
  - An entry another party satisfies is the key's text, one short sentence per entry, joined with "; ".
  - That entry is recorded on the item file as `**External set (<YYYY-MM-DD>, by /roadwork-specplan on spec acceptance):** <the key's text>`.
  - The key is emptied only on the Operator's word, recorded as `**External cleared (<YYYY-MM-DD>, the Operator):** "<their words>" — <what now exists>`.
  - `/roadwork-make` refuses while it is set.
  - `group`: names shared by items that belong together; an item may carry several.
  - Groups are never declared; a name carries its formation date, `<name>-<YYYY-MM-DD>`.
  - `in-process`: the date `/roadwork-make` put the item on the road; empty when not; cleared by `/roadwork-verify-and-archive`, or by `/roadwork-specplan` when a reconsideration ends the previous go.
  - `gated`: a build `/roadwork-make` stopped at a gate it cannot meet from inside the project; one string, `"<YYYY-MM-DD>: G<n> — <what it waits on, one clause>"`; empty when nothing waits.
  - It is written only by `/roadwork-make`, where it stops with a gate unmet for a reason outside the build; never on an abandoned gate, never on a review gate waiting on the Operator's word.
  - The test for outside the build: the gate's check names a thing outside the build — a settings key empty, a service not answering, another party's act, a file only the Operator supplies — and a rerun without a change outside the build would fail the same; the one-line reason is recorded in the key's text.
  - The write is recorded on the item file as `**Gated (<YYYY-MM-DD>, by /roadwork-make):** <the key's text>`.
  - It is cleared by `/roadwork-make` when the gate passes on a later run, by the Operator by hand, by `/roadwork-verify-and-archive`'s archive act, and by `/roadwork-specplan`'s reconsideration with `in-process`.
  - The clearing is recorded on the item file as `**Gated cleared (<YYYY-MM-DD>, by /roadwork-make | the Operator | the reconsideration):** <what now holds>`, the Operator's as `"<their words>" — <what now holds>`.
  - `gated` and `external` are never both set on one item.
  - An absent `gated` key is read as empty.
  - `disposition`: empty while open; set by `/roadwork-verify-and-archive` at archiving.
  - Its values: `shipped`, `withdrawn`, `superseded by <ref>`, `decided`, or `abandoned`.
  - An item never built, partly built, or only apparently built may be archived on the Operator's word with its shortfall recorded.
  
- **References.**
  - `todo/<item-name>`, `feature/<item-name>`, `spark/<item-name>`.
  - From anywhere, `main/<kind>/<item-name>`.
  - Any prefix resolves in place of `main`.
  - No reference contains ` && `: that is the batch separator.
  
- **Batch invocation.**
  - One skill, many references on one line, separated by ` && ` (space, two ampersands, space).
  - A single reference is the one-element case.
  - Every skill splits its arguments on the separator.
  - A line of several invocations is a chain, not a batch of references (the section "Offers", its part "The deferring chain").
  - A part after the separator that opens with `/` is a unit of its own; any other part belongs to the invocation before it.
  - The session agent splits a chain into its units before any skill reads its arguments.
  - A skill that refuses a batch takes its place in a chain: it is handed one reference and refuses nothing for the chain.
  - Accepted by `/roadwork-verify-and-archive` and `/roadwork-make`, the two that can hold to one round for a whole batch.
  - Every other skill refuses more than one reference and names its reason in one line.
  - `/roadwork-tasksplit` is among them, one source at a time.
  - One carve-out: `/roadwork-ingest` accepts a **spark batch** — sparks only, one home — and converts it into one item.
  - The bare `/roadwork-spark` lists the open sparks grouped for it.
  
- **`ordering.md`**
  - One ordered list; top is next.
  - A line is `- <ref> — <why it sits here>`.
  - A group is an indented block under one line and moves whole.
  - Archived items are struck.
  - Loose by design: an order, not a schedule, maintained by agent judgment.
  - One per register, the project's whole.
  - It is what the session agent answers "what should we do next?" from.
  - **`working.md`** beside it records the items in process, same scope.
  - `working.md` is written by `/roadwork-make` and drained by `/roadwork-verify-and-archive`, a line also removed by `/roadwork-specplan` when a reconsideration ends the previous go.

- **How work enters.**
  - The default:
    - Where Roadwork is in use, work is accomplished by following its lifecycle, by default.
    - The Operator may override the default at any time.
    - Only the Operator may set the default aside; a project's law is the Operator's standing word.
    - Work is making or changing something that is kept: a file, a setting, a record, a thing outside the project.
    - Answering, looking up, explaining and reporting are not work; nothing is filed for them.
    - The default holds whatever the size of the work; size is no exception.
  - The entry:
    - An instruction to do work is filed as a work item first.
    - On a plain instruction to do work, the agent files the work item itself, through `/roadwork-ingest`.
    - The instruction, whole and verbatim, is the work item's notes.
    - After filing, the agent stops and offers the interview.
    - If it is in doubt whether an instruction is work, the agent says in one line which it takes it to be, and asks once.
    - It is in doubt where the words could as well ask for a change as for an answer.
    - It then proceeds on the answer.
  - The override:
    - An override is given in the Operator's explicit words, never inferred.
    - A short, urgent or small-looking instruction is not an override.
    - An override holds for the one piece of work named, unless the Operator's words say otherwise.
    - Acting on an override, the agent says so in one line of its reply.
    - That line is not said for the Operator's own invocation of a tool.
    - Where work is wholly not done in Roadwork, nothing about the work is recorded in the roadwork folder: no work item, no line, no record of the override.
    - An override may reach a file of the roadwork folder; the change is then made as the Operator says.
    - Where a work item exists and a step is skipped, its item file records the Operator's words for that step.
    - That record is one dated line: `**Step skipped (<date>, the Operator):** "<their words>" — <the step>`.
    - The line stands at the end of the item file, with their words whole.
    - The step after a skipped one takes that line in place of the skipped step's product; a skill's precondition on that product is met by it.
  - A project's law:
    - The default yields to a project's law, the Operator's standing word, which may narrow or widen it.
    - The Operator's word overrides both.
    - Work a project's law exempts is done as that law says; the agent names the law in one line of its reply.

- **How register items arrive**
  - Everything in the register is filed by a skill and by nothing else — never by hand, apart from what this rule lets the Operator place, replace or move by hand, a charter among them, never by a sub-agent; each skill saves the source it was given verbatim beside what it writes, under a dated heading or as a `.source.md`.
  - Work items (a todo, a feature) are filed by four skills:
    - `/roadwork-ingest` — one item from the Operator's notes, or from a spark or a spark batch, the spark moved to its archive in the same act;
    - `/roadwork-nav-to-destination` — a destination's group of items from its requirements, its sanity todo last;
    - `/roadwork-tasksplit` — one todo per unit of a document or list;
    - `/roadwork-subagentifygroup` — a cohortmeister for a cohort it found.
  - A spark is filed by `/roadwork-spark` and becomes a work item only through `/roadwork-ingest`.
  - A destination by `/roadwork-destination`; an atlas by `/roadwork-atlas` from the three documents given, or made by interview on the Operator's asking, and a charter where given; a charter, at either level, by `/roadwork-charter`; a map by `/roadwork-map`; a guidebook by `/roadwork-guidebook`, from a description, a document or a template of the store the settings name; by the same skill, a template made in the project and a guidebook converted, each under `guidebooks/outgoing/`.
  - Whichever skill files it, the item takes its fixed form: a work item its four files, frontmatter and ordering line; the rest the form its skill writes.
  
- **General Register Items Arrival Rules*
  - An item file carries the operator notes **verbatim** under a dated heading.
  - Later notes come as dated addenda, verbatim.
  - Never a paraphrase in place of the notes.
  - Never an interpretation passed off as operator notes.
  - Then comes the filer's (session agent's) reading under its own heading, marked as the filer's and pending the Operator's correction.
  - Then a numbered "not decided by this filing" list: the open questions the notes leave, each with the filer's reading.
  - That list seeds the interview's first round (as per skill).

- **What each skill makes from what it receives**
    - A later change to a thing a skill made is work, and enters as the bullet "How work enters" states.
    - The exception: a step of the lifecycle acting on its own work item, such as the make writing `in-process`, the archive writing the status line, or a reconsideration rewriting the spec.
    - `/roadwork-ingest` receives the notes and writes the item file; `intent.md`, `spec.md` and `plan.md` are filed as placeholders.
    - `/roadwork-intentify` receives the Operator's answers and writes `intent.md`; a cohortmeister's `intent.md`, `spec.md` and `plan.md` are written by `/roadwork-subagentifygroup` from the cohort it found.
    - `/roadwork-specplan` receives the accepted intent and writes `spec.md` and `plan.md`; its scripts write the externality entry files.
    - `/roadwork-make` receives the go and writes `GATES.md`, the ledger, from the plan's gates, and the item's line in `working.md`.
    - `/roadwork-verify-and-archive` receives the Operator's word and writes the `disposition` key and the status line; a shipped spec it copies into `docs/context/<item-name>.md`.
    - `/roadwork-spark` receives an idea and writes `spark/<item-name>/idea.md` with its one round.
    - `/roadwork-tasksplit` receives a document and writes `docs/<name>.source.md` and one todo per unit.
    - `/roadwork-destination` receives a description or a document and writes `destinations/<destination-slug>.intent.md` first, then `destinations/<destination-slug>.prd.md`; a document given is saved as `destinations/<destination-slug>.source.md`; for a pre-mapped destination, its making writes the requirements file's two header keys, then its approve and withdraw calls alone write its `## Approvals` part and change those keys, and the approve call copies the three into `destinations/pre-mapped/<destination-slug>/<n>/`; on a proposing call, `/roadwork-destination <atlas-slug> propose`, it writes the suggested destinations section of `atlases/<atlas-slug>/atlas.md`, and no other line of that file; on the archive call, `/roadwork-destination <destination-slug> archive`, it adds one dated line to the requirements file's Changelog, the section added at its end where it has none, and moves the destination's files to `destinations/archive/`, and writes nothing else; on the acceptance call, `/roadwork-destination <destination-slug> waypoint <name> accepted: <words>`, it appends one `**Waypoint accepted**` line to the destination's sanity todo, wherever it sits, and writes nothing else.
    - `/roadwork-nav-to-destination` receives a destination and writes its items, the sanity todo last, and the `group` and `road-level` keys on each; on a route, the `**Waypoint:**` line on each work item and the `- **Waypoints:**` part in the sanity todo.
    - `/roadwork-navsanity` receives a group and writes a dated run section in the group's sanity todo; on the Operator's word, a waypoint change: the `- **Waypoints:**` part, the Waypoint lines the change names, and one dated `**Waypoint change**` line in the sanity todo, wherever it sits.
    - `/roadwork-atlas` receives three documents, a charter where given and the Operator's answers to its round, and writes `atlases/<atlas-slug>/atlas.md` beside them; on the Operator's status call it writes the record's status line alone; it writes the record's validated line when it validates; a core document the Operator asks to be made by interview it writes from their answers on their `confirm`.
    - `/roadwork-charter` receives the Operator's answers or a document and writes `charter.md`, at the roadwork folder's root or in `atlases/<atlas-slug>/`; a document given is saved as the charter, as given.
    - `/roadwork-map` receives a description or a document and writes `maps/<destination-slug>.md`; a document given is saved as `maps/<map-slug>.source.md`.
    - `/roadwork-guidebook` receives a description, a document or a template's name and writes `guidebooks/<guidebook-slug>.md`; a document given, or a template copied, is saved as `guidebooks/<guidebook-slug>.source.md`; a template made from scratch, or a guidebook converted to a template or for another project, is written as `guidebooks/outgoing/<name>.md`, the guidebook converted from left unchanged.
    - `/roadwork-intent-insights` receives the day's interviews and writes a dated section in `docs/intent-insights.md` when first run and on every run after; the file exists once it has.
    - `/roadwork-audit` receives a document and a kind and writes a dated audit section on the item it names.
    - `/roadwork-config` receives a key and a value and writes the settings file.
    - `/roadwork-help` and `/roadwork-inventory` receive a question or nothing and write nothing.
  
- **Atlases** — in the level file `roadwork-atlases.md`, read by the skills that name it.
  
- **Charters** — in the level file `roadwork-charters.md`, read by the skills that name it.
  
- **Destinations** — in the level file `roadwork-destinations.md`, read by the skills that name it.

- **Waypoints** — in the level file `roadwork-destinations.md`, read by the skills that name it.

- **Maps** — in the level file `roadwork-maps.md`, read by the skills that name it.

- **Guidebooks** — in the level file `roadwork-guidebooks.md`, read by the skills that name it.
  
- **Naming.**
  - Every roadwork register skill's name begins with `roadwork`: `roadwork-ingest`, `roadwork-spark`, `roadwork-destination`, `roadwork-nav-to-destination`, `roadwork-help`, `roadwork-map`, `roadwork-navsanity`, `roadwork-intentify`, `roadwork-specplan`, `roadwork-verify-and-archive`, `roadwork-tasksplit`, `roadwork-subagentifygroup`, `roadwork-atlas`, `roadwork-intent-insights`, `roadwork-audit`, `roadwork-config`, `roadwork-guidebook`, `roadwork-charter`, `roadwork-inventory`.
  - Every lifecycle skill begins with `roadwork-`, the go included: `/roadwork-make`.
  - `unlazy` is not one.
- **Cohorts.**
  - `/roadwork-subagentifygroup <group>` finds subgroups of a group's features that can be built in parallel by sub-agents.
  - It finds them by a **rubric** every criterion of which must pass: no dependency edge between members, disjoint file ownership, accepted spec and plan with gates, no external and not in process, self-contained builds.
  - The rubric is read back before any cohort is declared.
  - Each cohort gets a **cohortmeister** `feature/cm-<group>-<cohort>`: a pseudo-feature the skill files itself, blocking every member.
  - The cohortmeister's plan is unlazy's orchestrated PLAN form: one sub-agent per member, the CM's ledger as the results checker.
  - `onroad-cohort` (features only) names the cohort.
  - `/roadwork-make <CM>` runs the cohort.
  - A member alone is refused unless the Operator says proceed: the **proceed word**, unrecorded.
  - A failed member **reverts** to standalone, with a dated note sending it through `/roadwork-specplan` again.
  - `/roadwork-verify-and-archive <CM>` archives the met members with it: the **cascade**, members `shipped`, the CM `decided`.
  - Cohorts sit last in the group's block.
  - The skill runs once the group's features' specs are accepted, before their builds; a later `/roadwork-navsanity` run checks its cohorts.
- **Lifecycle skills, in order:**
  - `/roadwork-atlas` (three documents and a charter where given into an atlas, above a destination).
  - `/roadwork-destination` (a destination: its intent and its product requirements document).
  - `/roadwork-nav-to-destination <destination-slug>` (a destination into a group, a sanity todo last).
  - `/roadwork-navsanity <group>` (a step of a group: the sanity checks over it, run in its sanity todo before any item of the group is built).
  - `/roadwork-subagentifygroup <group>` (a step of a group: once its features' specs are accepted, the cohorts they can be built in, each with its cohortmeister).
  - `/roadwork-ingest` (ingest: kind decided, duplicates refused by judgment across the register, item placed in `ordering.md`; never archives an item — a converted spark's move into `spark/archive/` is its one archiving).
  - `/roadwork-intentify <ref>` (read-back first — its four questions: the notes, the interpretation, the map, the referent; a fifth, which guidebook, for an item under no destination where the project holds one — then the prepared round, then the design tree).
  - `/roadwork-intentify` is roadwork-register-aware across the register and writes cross-notes and frontmatter into related items.
  - `/roadwork-specplan <ref>` (`spec.md` with concerns first, `plan.md` with gates).
  - On an existing accepted spec and plan, `/roadwork-specplan` runs a reconsideration: dated changelog, proven gates kept, the previous go ended, the spec proposed again.
  - Every spec is written under the Operator's spec-writing guidelines, with tagged requirements and two verification rounds of fresh readers, one on the spec and one on the plan.
  - `/roadwork-make <ref>` (the Operator's go: one item, refused while blocked).
  - `/roadwork-make` writes `in-process`, the `working.md` line and the item's `GATES.md` from the plan, then builds under `/unlazy`; it writes `gated` where it stops outside the build.
  - `/roadwork-verify-and-archive <ref>` (archiving: evaluates concerns and unmet gates, then interviews the Operator).
  - On their word, the six-place act: resolution and `disposition`, move to `archive/`, strike from `ordering.md`, `working.md` and `in-process` cleared, dependents' `blocked-by` cleared.
  - `/roadwork-verify-and-archive` then offers the next item, group first.
  - Beside the chain, not a step, the nine tools: `/roadwork-map`, `/roadwork-guidebook`, `/roadwork-charter`, `/roadwork-audit`, `/roadwork-config`, `/roadwork-inventory`, `/roadwork-help [<skill> | <ref> | <term>]`, which answers, `/roadwork-intent-insights`, which learns from the day's interviews, and `/roadwork-spark`.
  - `/roadwork-help` gives the overview with no argument, one thing with one.
  - It reads live from `docs/teachme.md`, `docs/settings.md`, this constitution's terms table and glossary, and the register, and writes nothing.
  - Each stops and hands back; none starts the next.
  - An accepted spec is not a go: only `/roadwork-make` or the Operator's word is.
  - **Every skill in the chain ends by offering the next logical skill and item**: the next step for this item, or, after archiving, the next item from `ordering.md`.
  - It is an offer in one line, never an invocation.
  - It is printed as the invocation itself, on a line of its own, and its id alone in a fenced code block under it (three backticks, no language tag), so the Operator may copy the id and send it.
  - Every offer is preceded by one plain sentence naming the item, what is waiting on it, and what typing the offer does.
  - The state is folded into the sentence, never a heading.
  - One sentence for a batch, every item named.
  - Related offers combine into one invocation with the separator ` && `; the skill still never invokes it.
  - The interrupting skills — `/roadwork-ingest`, `/roadwork-spark`, `/roadwork-verify-and-archive`, `/roadwork-specplan` — also end with the **back offers**, as do `/roadwork-atlas`, `/roadwork-destination`, `/roadwork-map`, `/roadwork-guidebook`, `/roadwork-charter`, `/roadwork-tasksplit`, `/roadwork-audit` and `/roadwork-intent-insights`.
  - The back offers: up to four open lifecycle steps in flight, most recent first, read from the road plans at that moment, never from memory.
  - A spark's exit is conversion only, on the Operator's word.

- **Steps and tools.**
  - Steps of the lifecycle: `/roadwork-atlas`, `/roadwork-destination`, `/roadwork-nav-to-destination`, `/roadwork-ingest`, `/roadwork-tasksplit`, `/roadwork-intentify`, `/roadwork-specplan`, `/roadwork-make`, `/roadwork-verify-and-archive`.
  - Steps of a group: `/roadwork-navsanity`, `/roadwork-subagentifygroup`; they act on a group between its navigation and its builds.
  - Of the two, `/roadwork-navsanity` acts before any item of the group is built; `/roadwork-subagentifygroup` once its features' specs are accepted.
  - Tools beside the lifecycle: `/roadwork-map`, `/roadwork-guidebook`, `/roadwork-charter`, `/roadwork-audit`, `/roadwork-config`, `/roadwork-inventory`, `/roadwork-help`, `/roadwork-intent-insights`, `/roadwork-spark`.
  - `unlazy` is neither a step nor a tool: it is the build's discipline, shipped as its own project publishes it.
  - Invoking a skill:
    - The Operator invokes a skill by typing its command.
    - Words that name the skill, or use a phrase its trigger lists, invoke it too.
    - Words invoke a skill only when they ask for that skill's own act.
    - A skill's name or trigger word inside an instruction to change something does not invoke it.
    - In doubt, the agent says in one line which it takes the words to be, and asks once.
    - Words that say what should change, and name no skill and no trigger phrase, are an instruction to do work.
    - A tool may be run alone when the Operator invokes it; their invocation is an override in itself.
    - An agent never picks a tool as the way to do work it was asked for.
    - On a plain instruction an agent starts the filing alone; every other skill is offered.
    - An offered skill runs on the Operator's invocation, or as a step of an accepted plan, except a charter's change, which runs on the Operator's invocation only (the bullet "Charters").
  - Makers and their things:
    - The maker skills are `/roadwork-atlas`, `/roadwork-destination`, `/roadwork-map`, `/roadwork-guidebook` and `/roadwork-charter`: each makes a standing thing.
    - A change to a thing a maker skill made is work by default.
    - A work item's plan may call a maker skill or a tool as a step, except a charter's change, which runs on the Operator's invocation only (the bullet "Charters").

- **Externalities and their notices** — in the level file `roadwork-externalities.md`, read by the skills that name it.

- **Before a skill acts.**
  - What the constitution is:
    - This file, the core, and its level files beside it: `roadwork-atlases.md`, `roadwork-charters.md`, `roadwork-destinations.md`, `roadwork-maps.md`, `roadwork-guidebooks.md`, `roadwork-externalities.md`.
    - A level file holds one upper level and is required only by the skills that name it.
    - A bullet or section of the constitution is cited by its name, whichever file holds it.
  - What must be read:
    - The core, whole and verbatim, is in the working context before any skill acts.
    - Each level file the running skill names in its opening is in the working context before that skill acts, whole and verbatim.
    - No other level file is required; one is read when a step turns out to need it.
    - A mention of a file, a summary of it, or a loaded fragment does not count.
    - A file is read once in a session, with the Read tool, from the folder the core was found in.
    - A level file the skill names that the folder does not hold: the skill says so in one line, naming the file, and stops.
  - After a compaction:
    - Where the core is gone or altered, it is read again.
    - Of the level files, only those the step at hand needs are read again.
  - The settings file:
    - `config.json` at the register's root is read before any skill acts, as the bullet "The settings file" says: one run of the config skill's script with no argument, its lines held in the working context for the run.
    - That one run also checks for the environment key `ROADWORK_CONFIG` and falls back to the file where the key is absent; the skill runs nothing more for it.
    - A key the skill needs that reads "empty" takes the default the schema names for it; a key without a default is done without and is not asked for by the running skill.
    - Where a compaction has removed the lines, they are read again before acting.
  - Before any sub-agent is dispatched:
    - Every `subagent-<type>` value the run may use is checked against the dispatching host: the family must be one the host resolves.
    - A value the host does not resolve is reported to the Operator in one line naming the key, the value and what is wrong with it, with the config skill's line to set it right; the skill stops before dispatching.
    - The skill never substitutes a family of its own choosing, never falls back to the default over a set value, and never dispatches on the other keys while one is wrong.
    - An empty key is not wrong: it takes its default.
    - The check is the session agent's reading of the host's model list where the host exposes one, and otherwise the dispatch's own refusal, reported the same way and before any further dispatch.
  - Later additions:
    - A rule added later goes into the level file of its level; into the core only where every skill needs it.
    - A skill added later opens in the form below, names its level files, and repeats nothing of this part.
  - A skill's opening, whole:
    - `## Prerequisites`, then these four sentences, `<files>` being its level files, each in backticks, or `nothing`:
      - The constitution's core, `roadwork-constitution.md`, is found by walking up from the working directory: at each folder, `.claude/rules/roadwork-constitution.md`; the first found is read whole, once, unless it is already in the working context. If no folder holds it, tell the Operator this vital information is missing and refuse to run this skill. Then follow its bullet "Before a skill acts". Beyond the core, this skill reads: <files>.
    - `## Sub-agents`, then this one sentence:
      - As the constitution's bullet "Sub-agents and their models" states, its part "In every skill".

- **Sub-agents and their models**
  - The session agent, named Fore (short for Foreman), is the lead and the only dispatcher: it plans, assigns work and accepts the result; it is never a worker, and a sub-agent never dispatches another.
  - Six sub-agent types, defined below and grouped in three categories — Readers, Finders, Builders — each tied to one settings key of the `subagent-` group (the config skill's schema), whose value is the model family the type runs on — a family name the dispatching host resolves, Anthropic's (`haiku`, `sonnet`, `opus`, `fable`) or another vendor's, never a release: the newest release of the named family the host offers is assumed at every dispatch, so a key never goes stale; a key read empty takes its default. Any skill may dispatch any of the six; the type of a dispatch is the session agent's determination at invocation, from the task, unless the skill's step names it. A skill may define a further type in its own text, in the same terms as the six and with its own `subagent-<type>` key added to the schema first; such a type is the skill's until this bullet adopts it:
    - **reader** (a Reader) — fresh eyes on a document against one question: the verification rounds of `/roadwork-specplan`, the readers of `/roadwork-audit`, the checks of `/roadwork-navsanity`. Given: the documents' paths, one question, the return shape, nothing else. Returns: findings as file, line, one sentence and an empty disposition slot, at most the cap the skill sets, "clean" as none. May read the named files. May not read beyond them, rewrite anything, decide anything, or fill the disposition slot. Key `subagent-reader`, default `sonnet`. Instruction file `.claude/agents/reader.md`.
    - **finder** (a Finder) — one fact for the session agent from inside the project or its records: a file's content, a record of the project's history, a config value, what another item says — `/roadwork-intentify`'s environmental facts, `/roadwork-specplan`'s gathering. Given: the question, where to look, the output wanted back. Returns: the fact with its source by path, or "not found" with where it looked. May read and search. May not write, recommend, decide, or widen the question. Key `subagent-finder`, default `haiku`. Instruction file `.claude/agents/finder.md`.
    - **explorer** (a Finder) — discovery across the project when the place is not known: which files, folders or naming conventions carry a thing, swept broadly and reported as locations. Given: what is sought, the breadth (medium, very thorough), the output wanted back. Returns: the locations with one line each on what each holds, not the files' contents. May read excerpts and search. May not write, review or audit what it finds. Key `subagent-explorer`, default `sonnet`. Instruction file `.claude/agents/explorer.md`.
    - **researcher** (a Finder) — outside sources: documentation, changelogs, interfaces, published facts, compared and summarised with links. Given: the question, any sources to start from, the output wanted back. Returns: a short summary with its sources' addresses, disagreements between sources named. May read and search outside the project. May not write in the project, decide, or present one source's claim as settled where sources differ. Key `subagent-researcher`, default `sonnet`. Instruction file `.claude/agents/researcher.md`.
    - **builder** (a Builder) — a deliverable built under a ledger once the files, approach and done criteria are clear: `/roadwork-make`'s build steps, one per cohort member under `/unlazy`. Given: the item folder, the ledger, the owned paths, the spec's Design, the plan's step, the acceptance checks, the output wanted back. Returns: the work in place, a report naming every write, the gates' output, and what it could not do. May write inside the owned paths, run the gates, record evidence; where a project's plan names a version-control act, do only that act, never a destructive or publishing one. May not approve an oracle, archive, post outside the project, write outside its paths, or lower or delete a gate; the session agent approves oracles before dispatch and reverifies after return. Key `subagent-builder`, default `opus`. Instruction file `.claude/agents/builder.md`.
    - **reviewer** (a Builder) — a finished change checked against its original brief, independently of whoever built it: finds the diff, runs the checks itself, returns concrete findings with evidence; its findings go back to the builder and the change is rechecked. Given: the brief, the change as the lead names it (its paths, or the difference the project's own tools show), the checks to run, the output wanted back. Returns: findings with evidence, each tied to a line of the brief, "none" where the change meets it. May read and run the checks. May not implement, rewrite, approve, or decide whether the change is accepted. Key `subagent-reviewer`, default `opus`. Instruction file `.claude/agents/reviewer.md`.
  - Every sub-agent is dispatched as the host's agent of its type's name, so its instruction file — `.claude/agents/reader.md`, `finder.md`, `explorer.md`, `researcher.md`, `builder.md` or `reviewer.md` — is its standing instructions; the brief is the task on top of that file and never repeats it. Every brief carries the goal, the relevant paths, the allowed changes, the acceptance checks and the output wanted back; paths, not pasted content; the instruction file and the brief together are the worker's whole world.
  - Effort: the session agent's judgement at the time of each dispatch, set explicitly from the task's difficulty — the depth of reading or building the brief asks for, how much a miss would cost; no level is fixed by this rule or by a skill.
  - A sub-agent's return is evidence, not a decision: the session agent reads every finding and claim, accepts or rejects each by its own judgement, records the disposition and the reason, and reverifies a builder's claim of done by the gates before relying on it. A finding is never incorporated because a sub-agent produced it, nor dropped without the reason said.
  - Tiny changes are handled directly; no role is spawned for every task. No sub-agent speaks to the Operator, posts to any channel outside the session or touches a key; a sub-agent's handle never appears in a reply.
  - Where a skill runs its sub-agents as one workflow, the model family above binds every agent of the workflow the same, and the effort is the session agent's one judgement for that run, set once for all of them.
  - In every skill:
    - Six sub-agent types are defined in the constitution's bullet "Sub-agents and their models" — reader, finder, explorer, researcher, builder, reviewer — and this skill may dispatch any of them; the three categories there describe the types, they do not limit which a skill uses. Where a step of this skill needs a type the constitution does not name, the step defines it in place — its purpose, what it is given, what it returns, what it may and may not do, and the `subagent-<type>` key it reads for its model family, a key the config skill's schema must carry before the type is dispatched — and the definition holds for this skill alone until the constitution adopts it.
    - The type of each dispatch is the session agent's determination at the time of invocation, from what the task asks for — a document read against a question, a fact looked up, files found, outside sources compared, a deliverable built, a change checked — unless a step of this skill names the type itself, in which case that step's type is used. Each dispatch is made as the host's agent of that type's name, so the type's instruction file under `.claude/agents/` (`reader.md`, `finder.md`, `explorer.md`, `researcher.md`, `builder.md`, `reviewer.md`) is its standing instructions and the brief carries the task only.
    - The model family of each type is the value of its `subagent-<type>` key in `config.json`, read as the bullet "Before a skill acts" says — a family name the dispatching host resolves, Anthropic's or another vendor's, the newest release of that family assumed at dispatch; a key read "empty" takes the default the config skill's schema names. This skill names no model family and no release itself.
    - The effort of each dispatch is the session agent's judgement at the time of invocation, set from the task's difficulty — the depth of reading or building the brief asks for, how much a miss would cost — and set explicitly on every dispatch; no fixed level is prescribed here.
    - A sub-agent's return is evidence, not a decision: the session agent reads every finding and claim, accepts or rejects each one by its own judgement, records the disposition and the reason, and reverifies a builder's claim of done by the gates before relying on it. A finding is never incorporated because a sub-agent produced it, nor dropped without the reason said.
    - The session agent is the only dispatcher; a sub-agent never dispatches another, never speaks to the Operator, and never approves an oracle.

### Offers — the next step, the ways back, the batch

#### What this section is
- Every final hand-back (i.e. when the instant skill functionality is complete) should end with one list of offers.
- The list is read from the register at that moment, never from memory.
- Printing the list runs nothing: an offer is a proposal the Operator may type; no skill, command or write happens until the Operator types it.
- Three parts, fixed order:
  1. The **next-step offer** the skill's own text mandates.
  2. The **back offers**: the open lifecycle steps in flight.
  3. One **batch offer**, or the sentence that none applies.
- Every offer is printed in a code box.
- Every offer carries an id.
- An id typed alone is the Operator's word for its whole offer.
- Directly above the list, one line: the model cue (the part "The model cue").
- Every offer that invokes a skill carries its judgement level in its sentence (the part "The judgement level").
- Inside a run, every reply a skill invites the Operator to type — a round's closing replies, a read-back's — is an offer in this form: its ids one sequence per message, an id read against the last message's offers; such a message carries no model cue, no back offers, no batch offer and no fact suffix.

#### Form of an invocation
- Order: skill first, then its input, then the words, if any.
- Pattern: `/<skill> <ref> [<own word>] [given <prior word>]`.
- Two kinds of word, told apart by whose record they change:
  - The skill's **own word**: one its own text asks for and records — `archive, shipped`, `go with recos`, `confirm` to the interview that is running, `D1 handled: …`. It follows the input directly.
  - A **prior word**: an earlier step's acceptance the Operator gives on the same line — `spec accepted` (the spec skill's product), `G<n> accepted` (the ledger's gate), `confirm` to the interview that offered this skill, `group is right` (the sanity run's). It follows the input, or the own word, after ` given `.
- A word the skill does not own never follows the input bare: `given` says the word is the step before's, not the skill's argument.
- Examples:
  - `/roadwork-verify-and-archive todo/x archive, shipped` — the own word
  - `/roadwork-make todo/x given spec accepted` — a prior word
  - `/roadwork-verify-and-archive todo/x archive, shipped given G10 accepted` — both
- Several words of one kind: joined with ` and `.
  - `/roadwork-make todo/x given G7 accepted and spec accepted`
- A hand-back waiting on more than one word prints its first offer answering all of it — the invocation, every word, those of one kind joined with ` and `, the prior words after one `given` — then its twin ending `except:`, the Operator listing after the colon what they answer differently, then one offer per word. The set of offers is the skill's, printed every time.
- The skill reads every word from its own invocation.
- A prior word the skill records where it belongs — the spec, the ledger, the intent, the run's section — dated, as the Operator's, before it acts, exactly as the step that asked for it would have; an own word as its own text says.
- A directive phrase that is not a skill keeps its own wording; a prior word rides it the same way, after ` given `.

#### Form of a batch (multi-invocation)
- Invocations joined with ` && `.
- Order: the order they run, left to right.
- Each unit is one invocation in the form the part "Form of an invocation" states.
  `/roadwork-make todo/a given spec accepted && /roadwork-verify-and-archive todo/b archive, shipped && /roadwork-specplan feature/c`
- One offer.
- A unit's words bind to its own unit only.
- The chain is the session agent's sequence; each unit is one skill call.
- A skill that refuses batches still sees one reference.
- A chain defers: each unit runs as far as it can without the Operator (the part "The deferring chain").
- A batch of references to one skill is that skill's own and runs as its text says.

#### The deferring chain
- **What it is:**
  - A chain is a line of several invocations, typed by the Operator or sent by its id.
  - It runs each unit as far as it can without the Operator, then asks everything once.
  - Only the Operator starts one; no unit starts the next by itself.
  - The session agent is the one runner; the order is the chain's own.
- **What defers:**
  - Two approvals only: a spec's acceptance, and a build's review gate that the Operator approves.
  - Each is asked at its unit's end and is one yes or no.
  - A unit that ends at one, with nothing else unmet, is parked: its work is saved, and its question waits.
  - No other question defers: a round, a read-back and an interview do not.
- **What depends:**
  - A unit depends on an earlier unit of the chain when it names the same item, or its item is blocked by that unit's item.
  - These two cases and no other.
- **Running:**
  - No answer of the Operator's is assumed: a unit that needs one not yet given does not run.
  - A unit that depends on a parked unit is skipped.
  - A unit has failed where its skill refuses it, or its build ends with a gate unmet or abandoned that is not the Operator's review.
  - A unit that depends on a failed unit is skipped, and so is one that depends on a skipped unit.
  - Every other unit still runs.
  - A parked build is not built: built stays every gate met, and it unblocks nothing.
  - A unit's own hand-back is not printed at its end; the chain hands back once.
- **Held units:**
  - A unit that opens an interview is held: it is not started, wherever it stands in the chain.
  - A unit that meets, mid-run, a question that does not defer is held at that question.
  - Units that open one: the interview's skill, the idea skill, a maker skill's interview, an archive whose word is not in its unit.
  - A unit that depends on a held unit is skipped.
- **The hand-back:**
  - One, at the chain's end, read from the roadwork folder at that moment.
  - First, one line per unit, in the chain's order: its invocation, then its result.
  - The results: ran to its end; parked, with its question; held, with its question.
  - Or: skipped, with the unit it waits on; failed, with its reason.
  - Then, per parked unit, what its skill's hand-back prints before its offers.
  - Its documents are shown as the part "The document before the offers" states.
- **The list:**
  - After those, one list of the parked questions, each with its item, in the chain's order.
  - Approvals first; a held unit's question last.
  - Nothing is skipped silently.
- **Answering:**
  - The list is answered as a hand-back waiting on more than one word is (the part "Form of an invocation").
  - Each question's offer is its unit's own next-step offer, carrying the word.
  - A spec's: `/roadwork-make <ref> given spec accepted`; a review gate's: `/roadwork-verify-and-archive <ref> given G<n> accepted`.
  - First, one offer answering all: those offers joined with ` && `, in the list's order.
  - Then its twin ending ` except:`, the Operator listing after the colon what they answer differently.
  - Then one offer per question, its restatement bullet directly above its sentence.
  - One question alone has its one offer and no twin.
- **The offers' place:**
  - These offers stand in the next-step offer's place, the first of them O1.
  - Then one offer per skipped unit, and per held unit that is not opened: its own invocation, re-offered.
  - The offer answering all is itself a chain and defers the same way.
- **The interview last:**
  - Where units are held, the first of them opens after the list and its offers, as its skill's text opens it.
  - A second held unit is re-offered, never opened: the Operator holds one interview at a time.
  - Where one opens, the hand-back prints no back offers and no batch offer.
  - Where none is held, both follow, as in every final hand-back.
- **After the session:**
  - A parked question lives in the roadwork folder, never in the session: the spec proposed, the gate unmet in the ledger.
  - It is read again from there and offered at the next hand-back, by the back offers' states.
  - Its answer is a new run of its skill, which reads the roadwork folder as it then is.

#### The code box
- Every offer — next step, back, batch — is printed in its own fenced code box.
- The box: a line of three backticks, no language tag; the offer's id alone; a line of three backticks.
- The offer's text stands on the invocation line: a line of its own between the sentence and the box, a blank line above it and below it, the text alone, as inline code.
- An offer the Operator must complete, its text ending with a colon or holding a blank only the Operator can fill, keeps its text in its box and has no invocation line.
- Nothing else in the box.
- One offer per box.
- No offer's text is printed indented or in prose; the invocation line is its one place outside a box.
- Where the host has a question tool, the offers may be put as one list of choices instead: the next step first, then the rest in their order; each choice the invocation itself, its sentence as the description; "none of these" and the free-text choice always present.
- A ticked choice is the Operator's word for that offer, run in the same turn; several ticks of a batch-accepting skill run as one batch; a batch-refusing skill takes one tick per turn; anything typed in the free-text choice is a message. The fact suffix follows the list as text.

#### The next-step offer
- Whatever the skill's text mandates.
- This section never changes, adds to or reorders it.
- Always O1.

#### The back offers
- **What qualifies:** the open items in flight, by the nine states of `/roadwork-ingest` §5b:
  - interview open
  - intent accepted
  - a spec awaiting its acceptance
  - a rethink due
  - awaiting the go
  - a review gate awaiting the Operator's word
  - built, to be verified and archived
  - archive interview open
  - a spark's round open
- **A spec awaiting its acceptance:**
  - A spec written and not accepted, its fresh-eyes review recorded and its plan written.
  - Offered as `/roadwork-make <ref> given spec accepted`.
- **A review gate awaiting the Operator's word:**
  - An item in process, `gated` empty, with a gate unmet, whose every unmet gate is one the Operator approves.
  - Offered as `/roadwork-verify-and-archive <ref> given G<n> accepted`, several gates as `given G<n> and G<m> accepted`.
- **A rethink due:**
  - An accepted spec, not in process, whose item file says a rethink is due.
  - Offered as `/roadwork-specplan <ref>`, in place of the make; such an item is not awaiting the go.
- **The rethink line:**
  - `**Rethink due (<YYYY-MM-DD>, by /roadwork-make | the Operator):** <the reason>`, the Operator's as `"<their words>" — <the reason>`.
  - Written by `/roadwork-make` where a cohort member reverts, and by the session agent on the Operator's word; by nothing else.
  - A rethink is due while the item file's last such line has no `**Rethink done` line after it.
  - The reconsideration writes `**Rethink done (<YYYY-MM-DD>, by /roadwork-specplan):** reconsidered`.
- **Excluded:** the instant item, and after a chain every unit's item; the item O1 names.
- **Order — navigation first, `ordering.md` second:**
  - The Operator works one navigation at a time.
  - First: items of the instant item's destination (the destination named on its item file; `unnavigated` counts as one).
  - Then: the rest.
  - Within each part: `ordering.md` position, top first.
  - An item absent from `ordering.md` (a spark): last.
- **Count:** following the next offer, at most 4 back offers, plus the batch offer.

#### The batch offer
- **What it is:** one offer joining, in run order, every offer above that can run without the Operator to its end or to a parked approval; it runs as a deferring chain.
- **A unit qualifies when all three hold:**
  - it waits on no word, or its word is in the offer, or the one word it will wait on is an approval that defers;
  - its item is not blocked at the moment the unit would run: `blocked-by` empty or naming only built items, `external` empty, no open cohort holding it;
  - its skill would not refuse it at §0 for any other reason the agent can read now (a placeholder spec, `in-process` already set).
- **A foreseen stop:**
  - A unit foreseen to park qualifies: it goes in, and the chain's hand-back names it as parked.
  - A unit that depends on one foreseen to park is left out and stays as its own offer above.
  - Foreseen is read now from the item's files: a spec-and-plan run on an accepted intent; a make whose plan holds a gate the Operator approves.
- **Blocking across units:**
  - A unit that clears another unit's block (a verify-and-archive of its blocker, a make that builds it) runs before the unit it unblocks; the offer is ordered so.
  - A unit still blocked after every unit before it has run is left out of the offer and stays as its own offer above.
  - A unit whose item would be blocked by a unit in the same offer that has not yet run is placed after it, never before.
- **Stopping:** nothing ends the chain: a unit that parks or fails is named, its dependents are skipped and re-offered, and the rest run (the part "The deferring chain").
- **Omitted** when fewer than two units qualify, with one sentence:
  - "No batch offer: every offer above waits on a word of its own."
  - "No batch offer: the offers above block one another."
  - "No batch offer: one offer only."
  - or "No batch offer: one offer can run; the other is blocked."
  - The fourth where one unit qualifies and another is left out as blocked; "the others are blocked" where several are.
- The last offer; carries the last id.

#### Ids
- `O1`, `O2`, … in printing order.
- One sequence per hand-back.
- Bold, at the start of the sentence before the box.
- The box holds the id, so the host's copy control gives the id alone; an offer to complete keeps its text.
- The Operator may type the id alone.
  - The agent reads it as the whole offer, word and invocation together, as its invocation line prints it.
  - The agent names the offer in full before acting.
  - The agent records "typed as O<n>" with the offer's text verbatim.
- An id with text after it: that offer with the text as completion, after its colon or in place of its blanks, in order.
- Refused, with the offers re-listed:
  - an id matching no offer of the last hand-back
  - two ids in one message
  - an id with text after it where the offer takes no completion

#### The sentence before each box
- One sentence: the id in bold; its judgement level, where it has one (the part "The judgement level"); "typing this …"; the parenthetical "(to …)" saying what will happen and or exist afterwards.
- Then the invocation line, then the box.
- A word-bearing offer: its restatement bullet directly above its sentence.
- The restatement: one bullet per concern, gate, finding or section the word answers, the question in plain words, the options with the recommended one first and its reason, two sentences at most; a gate's bullet says what is approved and where it is read, in the reply or at its path; a courtesy copy that replaces nothing printed above it; offered as choices to tick, the restatement is each choice's description.

#### The judgement level
- Every offer that invokes a skill carries its judgement level: next-step, back, batch, and the inventory page's.
- An offer that is only a word carries none.
- An offer's level is the rating of the skill it invokes; joining several, the highest among them.
- So a batch offer shows its highest, and an offer with a word after `given` shows its skill's.
- The level reads `heavy judgement`, `some judgement` or `routine judgement`; no model is named with it.
- The level shown is the project's rating, re-ratings applied; a raise shows only in the cue.
- The sentence's form: `**O<n>** · <level> judgement — typing this …`; the box and the invocation line do not change.
- An offer made before a skill has finished, such as a read-back's, carries its level the same way.
- Offered as choices to tick, the level opens each choice's description.
- A skill's text that spells an offer's sentence is not changed; the session agent adds the level.
- The inventory page's form for the level is the inventory skill's, `roadwork-inventory`.

#### The fact suffix
- By the clock, after the last offer.
- Never after `/roadwork-help`.

#### The model cue
- **What it is:**
  - One plain line in every final hand-back that ends with a next-step offer.
  - It says which model the next step suits; only the Operator can switch the session agent's model.
  - It covers the next-step offer alone, never a back offer or the batch offer.
  - Its advice follows the direction of the switch: up, down by a run of lower steps, or down one step.
  - A run of lower steps is read from the hand-back's offers: a joined offer counts once, the batch offer never.
  - A message inside a run, a help answer and the inventory page carry none.
  - It names no model but the setting's value and the host's name for the running one.
  - It never says how to switch; the command is the host's.
  - Nothing waits on it: no step is refused, delayed or asked about because of a cue.
- **Where it stands:**
  - Directly above the first offer: above its sentence, or above its restatement bullets where it has them.
  - After any document, or any document's path line, standing before the offers.
  - Where the offers are put as choices to tick: as text directly before the list.
  - In no box, with no id; never part of an offer's sentence.
- **The ratings:**
  - Every task — a lifecycle step, a group's step, a tool — is rated by the judgement it asks.
  - A task's length or size does not rate it.
  - Three levels: `heavy`, `some`, `routine`.
  - In doubt a rating leans up: a task holding a judgement call that cannot be undone cheaply is heavy.
  - A task with no rating reads as heavy; a skill added to Roadwork is rated here when it is added.
  - The starting ratings are the table below.
- **The project's part:**
  - Three settings tie a level to a model family: `model-heavy`, `model-some`, `model-routine`.
  - Each is the Operator's; an empty one ties none.
  - One setting re-rates tasks for the project: `task-ratings`, its entries `<skill>=<level>`.
  - A task's rating is the project's re-rating where one is set, else its starting rating.
  - An entry naming no skill re-rates nothing.
- **The next step's task:**
  - The skill the next-step offer invokes.
  - A next-step offer joining several invocations: the highest rating among them.
  - An offer that invokes no skill: the skill that acts on it; where none can be named, heavy.
- **The direction:**
  - Up, the next step's level above the running model's: switch now.
  - Down, a run of lower steps — the next step and one or more offers below the running level: step down.
  - A step down names the model tied to the highest level among the steps of the run of lower steps.
  - Down, one lower step next and no run of lower steps after it: stay.
  - Both directions hold at every level: heavy, some and routine.
  - The running model's level is the highest level whose tied family it is of.
  - A running model tied to no level reads as below every level.
  - A run of lower steps: the next step and one or more skill-invoking back offers, each below the running level.
  - Where the step down's model is not tied, or already runs: stay.
  - The directions differ because a project may hold its heavy model scarce: used when needed, never spent on lower steps.
- **A raise:**
  - The session agent may raise the rating for one work item whose step asks more judgement than its rating says.
  - The raise holds for that work item alone; its reason stands in the cue, in one clause.
  - It never lowers a rating, and no cue names a level below the task's rating.
  - A raise shows in the cue alone; the cue's model and direction follow the raised level.
- **The forms:**
  - `<level>` is the level's word, `<model>` the setting's value, `<own>` the running model's name as the host gives it.
  - `<run-model>` is the model of a run of lower steps; `<k>` counts its steps, the next step among them.
  - The session agent reads the forms below in their order; the first that holds gives the line.
  - No model is tied to the level: `Model for the next step: <level> judgement; no model is set for it.`
  - The host gives no name: `Model for the next step: <level> judgement, <model>.`
  - The suited model runs: `Model for the next step: <level> judgement, <model>; you are on <own>: stay.`
  - Each line below opens `Model for the next step: <level> judgement, <model>; you are on <own>: ` and ends as it says.
  - A step up: `switch now.`
  - A run of lower steps whose model is tied and does not run: `step down to <run-model> for the <k> lower steps offered.`
  - A run of lower steps with no other model to name: `stay.`
  - One lower step: `stay; one lower step earns no switch.`
  - After a raise, `<level> judgement` reads `<level> judgement (raised from <level>: <reason>)`.
  - The suited model runs where the running model is of the tied family; the session agent reads which.

| Skill | Rating |
|---|---|
| `roadwork-atlas` | heavy |
| `roadwork-destination` | heavy |
| `roadwork-nav-to-destination` | heavy |
| `roadwork-navsanity` | heavy |
| `roadwork-subagentifygroup` | heavy |
| `roadwork-intentify` | heavy |
| `roadwork-specplan` | heavy |
| `roadwork-make` | heavy |
| `roadwork-map` | heavy |
| `roadwork-guidebook` | heavy |
| `roadwork-charter` | heavy |
| `roadwork-audit` | heavy |
| `roadwork-ingest` | some |
| `roadwork-tasksplit` | some |
| `roadwork-verify-and-archive` | some |
| `roadwork-spark` | some |
| `roadwork-intent-insights` | some |
| `roadwork-inventory` | routine |
| `roadwork-help` | routine |
| `roadwork-config` | routine |

#### Step by step
1. Write the next-step offer the skill's text mandates, on its invocation line, its sentence carrying its judgement level; its box holds its id, O1. Above it, write the model cue (the part "The model cue").
2. Read `working.md` and every open item's four files and `GATES.md`; classify each into one of the nine states or none.
3. Drop the instant item and O1's item.
4. Split: the instant item's destination first, the rest after; within each, `ordering.md` position; sparks last.
5. Take the first four. Write each as `/<skill> <ref> [<own word>] [given <prior word>]` on its invocation line, its sentence above with its judgement level and its box below; ids O2 onward.
6. Test every offer above against the part "The batch offer"; order the qualifying units so each unblocker runs before what it unblocks. Two or more: one offer joined with ` && `, the last id. Fewer: the "No batch offer" sentence.
7. Fact suffix if the minute is a multiple of six.
8. On the Operator's reply: an id → the full offer; run; record "typed as O<n>".     

#### The document before the offers
- **Written or not:**
  - A document is written when its file is on disk at the hand-back.
  - A written document is shown as the project's review mode says.
  - A document not yet written is printed whole and verbatim, in either mode.
  - Not yet written: a read-back, a draft saved only on `confirm`, a demo saved to no file.
- **The review mode:**
  - The setting `review-mode` holds it: `file` or `chat`; empty reads as `file`.
  - `file`: the hand-back names each written document by its path and prints nothing of its body.
  - `chat`: the hand-back prints each written document whole and verbatim, regardless of length, never folded or cut.
  - The mode is read from the settings at each run; a change holds from the next hand-back.
- **In `file` mode:**
  - Each written file has one line: its path from the project's root, then what it holds.
  - The lines stand where the documents would: after the hand-back's summary, before the offers.
  - The summary and the offers stand as in `chat` mode; nothing else is left out.
- **A build's changed lines:**
  - A build's changed lines, its diff, shown for a review gate, are written.
  - In `file` mode: the branch, the commit and the files, with a summary of the change; no diff.
  - In `chat` mode: the diff, whole.
  - A change with no branch or commit is named by where it is kept, in the project's terms.
- **A request to print:**
  - The Operator may ask for a written document in chat, in words such as "print it in chat".
  - The request may name a document of an earlier hand-back or of the coming one.
  - The documents asked for are then printed whole and verbatim, once, in `file` mode too.
  - The request holds for those documents alone; the next hand-back names paths again.
- **Which documents:**
  - Every document a skill's reply step shows before the offers, whether or not a word is asked on it.
  - Among them: an intent, a spec and plan, a destination, a map, a guidebook, a charter, an atlas's record.
  - Among them too: the insights, a demo saved to a file, and a document a build rewrote.
  - A hand-back's own text is no document: its summary, findings, lists and refusal lines.
  - A skill added later follows this part; it restates nothing.
- **Before a word:**
  - A document whose word is offered is shown before the offer, never folded into one.
  - The restatement bullet stands between them (the part "The sentence before each box").

### Output style — every reply and every document a skill composes

#### What this section governs
- This section governs every reply and every document a skill composes: specs, plans, intents, readings, findings, hand-backs.
- It governs a helper's brief and a helper's return.

#### The lines on shape
- Lead with the answer or result in one line.
- Write the body in bullets: one idea per bullet, at most 20 words.
- Use at most 2 nesting levels and at most 7 bullets per group.
- Use numbered lists for sequences and bullets for everything else.
- Use prose only for a single-sentence rationale or caveat.
- Use tables for comparisons across 3 or more attributes.
- Write no preamble, no recap and no restatement of the request.
- A list already shown in the same session and unchanged since is named, not repeated: one line saying what it is and where it stands; this holds over a skill's own text asking for the list.

#### The lines on wording
- Bold only key terms the reader scans for, at most 1 per bullet.
- Follow the Google developer documentation style guide.
- Use active voice; use the imperative for instructions.
- Put the condition first: "If X, do Y" or "To X, do Y".
- Reuse the Operator's terms; never introduce a synonym for the same thing.

#### Limits
- The caps are limits, not targets; a shorter bullet or list is always allowed.
- If a bullet exceeds 20 words, split it; never cut content and never drop a condition.
- If a group exceeds 7 bullets, group them under headings.
- If these lines do not state a point, the style guide settles it; these lines win where both speak.
- If another style rule also applies to the text, both hold and the stricter wins.

#### What it leaves alone
- Text recorded verbatim: the Operator's words, notes, round answers and quoted sources.
- Frontmatter, status lines, the ledger, offer boxes and script-printed pages.
- The interview's round form and the restatement bullets above an offer.
- The building helper's report tail and the checking helper's finding form.
- The intent's pair of a fact and its description.
- Any other form a skill or this constitution fixes, listed here or not.

#### Documents that teach
- The teach-me, the facts and the guidebooks keep each part to one Diátaxis kind: tutorial, how-to, reference or explanation.

#### Who reads for it
- No script counts words or bullets.
- The fresh-eyes review reads each spec and plan for these limits.

#### Example — a make hand-back
```
All 6 gates met; the chapter is in the handbook.
- **Built:** chapter 4, "Returns", from the accepted spec.
- **Checked:** 6 of 6 gates, 5 by command and 1 by your review.
- **Left out:** nothing.

To archive the item:
1. Read the chapter.
2. Type the offer below.
```

# Terms — the plain word, the agent's word, the meaning

- In all text for the Operator, use the plain words from the following terms table; (to maintain usage continuity)

| Plain word | Agent's word | Meaning |
|---|---|---|
| Roadwork | Roadwork | The system by 2nd Cortex Labs: the plans and the skills that work them. |
| the roadwork folder | Road plans | Your project's `roadwork/` folder, the one place its work is recorded; todos, features and sparks each in their own sub-folder. |
| a work item | Item | One folder holding a todo or feature file plus its intent, plan and spec; a spark holds one idea file only. |
| where an item lives | Home | The roadwork folder (Road plans) seen from an item, the one it lives in — your project's one such folder, at the path its law names; a copy of the Roadwork repository's skeleton, made once; never updating that source. |
| an item's name-with-path | Reference (ref) | How an item is pointed at: `todo/<item-name>`, `feature/<item-name>`, `spark/<item-name>`, or `main/<kind>/<item-name>` from anywhere. |
| the item's header keys | Frontmatter | The block at the top of an item file: blocker, blocking, blocked-by, external, group, in-process, gated, disposition, road-level; a feature's onroad-cohort before the last. |
| something out-of-band we wait on | External | A dependency that will not be met without something specific and out-of-band happening; a wait in the due course, such as a deployment, is not one. The spec names it, one entry per act outside the project, never one per party or per service; the key records it; only you clear it; its observed-by test runs at acceptance and before a make, a command where one is written, your word where not. |
| a build stopped from outside | gated | A build the make stopped at a gate it cannot meet from inside the project, with the date and what it waits on; printed and counted by the inventory page; cleared when the gate passes or on your word. |
| the order file | `ordering.md` | The loose list of what comes next, top first; beside it `working.md` lists what is in process now. |
| you, the owner | Operator (user) | The human owner of the project; every decision is yours. |
| Fore, the agent in your session | Session agent | The agent running the session that typed the command; named Fore, short for Foreman. |
| everything in the project | Project scope | Everything at and under the root the project's law names; an item's Paths line says which of it the item touches. |
| one shipment | Batch | The coherent bundle a project's changes ship in as one, in the project's own terms; Roadwork's own records stay in the register. |
| the chain of steps | Lifecycle | Destination, then group, then filing, then interview, then spec and plan, then the go, then verify and archive; the group's steps act between a group's navigation and its builds; the tool skills stand beside it. |
| work | Work | Making or changing something that is kept: a file, a setting, a record, a thing outside the project; by default it is filed as a work item first and follows the chain of steps, whatever its size; answering, looking up, explaining and reporting are not work. |
| your override | Override | Your explicit words setting the default aside, never guessed from a short, urgent or small-looking instruction; it holds for the one piece of work you name, unless you say otherwise. |
| a tool skill | Tool | A skill beside the chain of steps, not a step of it; it runs when you invoke it or as a step of a work item's plan, except a charter's change, which runs only when you invoke it (the bullet "Charters"), never picked by the agent as the way to do work you asked for. |
| product requirements document | PRD | A document that says what a destination is, written from the destination's intent: a header with its priority and its atlas, the destination, numbered requirements, what is out, how success is seen. |
| a destination | Destination | Two files per destination, made with you: its intent, written first, and its product requirements document, written from it, carrying the stack it builds on, and later broken into a group of items; archived together by the archive call, on your word, once it has nothing left to do. A discrete and whole arrival point: a necessary element of the final product, arrived at or not; a route of waypoints may lead to it. |
| an arrival point | Arrival point | The shared word for a destination and a waypoint: both are arrival points, of different scale. A destination is a whole element of the final product; a waypoint, a named state within one destination; the work items are the travel between them. |
| a waypoint | Waypoint | A discrete arrival point within one destination: a named state where part of it is usable or checkable, and a measure of progress. It holds a name, an order and its work items, and no intent, requirements document or interview; it is never itself worked, and a work item reading the same title is not it. Reached when every work item naming it is archived; then you may accept it, a record only. Nothing ever waits on it. |
| a pre-mapped destination | Pre-mapped destination | Repeating work defined once: a destination whose three documents — its intent, its requirements and its map — are approved together by your word, recorded with its date. Until then it reads not approved; approved, it changes only as a new numbered version, every one kept; you may withdraw it, and it returns only as a new version. No job is made from one not approved or withdrawn. It is setup of its atlas, strongly preferred under one, and is never navigated or built. An approved one naming its atlas lets that atlas, where it expects repeating work, be activated; the approval activates nothing itself. |
| a job | Job | A destination that points at one pre-mapped destination and the version it started from, holding only what differs: your own facts. It changes and adds no requirement and has no map of its own; its navigation holds a copy of that version's map. It keeps its version; a new version is a new job. |
| a way to a destination | Map | The way to one destination, one map per destination: the process, the stack, the judgements, the inputs, and how it was done before agents. |
| an atlas | Atlas | The highest-order thing in the plans, above a destination, spanning its own goals and its own architecture of the work so that context stays discrete: a folder holding three documents of yours — the vision, the intent and the architecture — verbatim, your charter verbatim where given, or made with you (it is optional), and the skill's `atlas.md`; several destinations serve it, each naming it by its atlas key or leaving the key empty; the destination skill proposes the destinations that would serve it, in its file, on your call, for you to make or strike. Its status — active, pending or suspended, set only on your word — says whether work may start under it; an atlas made before the status reads as active. Its record says whether repeating work is expected; one that expects it is activated only once a pre-mapped destination naming it is approved. Its making offers guidebook making, answered by a guidebook written for it, by guidebooks you name, or by a skip on your word, and its checklist shows the answer without refusing. |
| a vision | `vision.md` | One of the atlas's three required documents, yours verbatim, or made with you by interview when you ask; validated for the problem, the target user and the desired future outcome, and against the charters; the atlas's description is derived from it and marked so. |
| an architecture | `architecture.md` | One of the atlas's three required documents, yours verbatim, or made with you by interview when you ask; the skill reads it as given, validated for its foundation: languages, frameworks, hosting, data layers, operational baselines. |
| a charter | `charter.md` | Terms in your words, optional, at two levels: the roadwork folder's, for every atlas and the only terms for work under no atlas; and an atlas's, saying only what differs, which holds for work under that atlas. What it usually covers: its scope, what is in and what is out; when it ends, how success is seen, who decides, how its destinations rank, standing constraints, the parties, the change rule; and last a purpose, where you want one. Made, received or changed with you by `/roadwork-charter`, given at an atlas's making, or placed by hand; read by the atlas skill, the destination skill and the spec skill, and by the navigation where it reads further up, the folder's first; enforced by nothing. |
| a guidebook | Guidebook | A building block for architecture: a standardized knowledge base broad in application, one file in `guidebooks/`, a template's in `guidebooks/outgoing/`. It belongs to the roadwork folder, and any destination may draw on any. Its header states its kind — atlas, destination, template or empty — and the atlas or destination it was written for, which limits nothing; one with an empty kind, or made earlier without the header, names nothing. Its parts: standards, stack, vendors, judgements, sources, an Architectures line saying which architectures its stack fits, or none, and the item parts you chose — hosts, MCPs, coding standards per language, SOPs, best practices, or your own. The later steps read the guidebooks their destination draws on; a map copies the parts it needs. |
| a guidebook template | Guidebook template | A guidebook kept in an organization's store for many projects to start from, one `.md` file in the guidebook's form, with or without a header; the settings key `guidebook-templates` names the store; the guidebook skill copies one into your project and adapts it with you, and the copy is then yours, never tied to its template. A template may also be made in your project, from scratch or converted from a guidebook; it waits in `guidebooks/outgoing/`, drawn on by nothing, until you place it in the store. |
| a stack | Stack | What a destination is built on: environment, framework, tooling, assets and services; chosen per destination from the guidebooks, carried by the requirements file, the map, the spec and the plan. |
| the group's check item | Sanity todo | The todo created last for a group, holding the group list; nothing in the group starts until you say the group is right. On a route it also holds the waypoints in order, each with its work items, and the dated lines of their changes and acceptances. |
| the kinds of check | Check types | The six checks run over a group: completeness, provenance, shape, dependencies, order, scope; a seventh over any cohort in it; an eighth over a route's waypoints. |
| one check pass | Run | One pass of the checks over a group, recorded as a dated section in the group's check item. |
| a group made by hand | Hand-made group | A group with no destination document behind it; its requirements are its members' own claims and the group's line in the order file. |
| a build-together set | Cohort | Features in one group that helper agents can build at the same time: the five tests all pass. |
| the stand-in for a cohort | Cohortmeister (CM) | A stand-in feature that blocks its cohort's members, is put on the road in their place while helper agents build them, and archives with it the members that pass; one that fails goes back to standing alone. |
| the five tests | Rubric | The five pass-or-fail tests a set of features must meet to be built together. |
| a rethink | Reconsideration | Running the spec skill again on an item whose spec and plan were accepted — after a failed build, a changed dependency, an amended intent, or your wish to rethink; the old go ends. |
| the fresh-eyes review | Verification round | Eight fresh readers on a spec and seven on a plan, one question each, before you see it. |
| a reading helper | reader | A helper given a document and one question, returning findings only; the fresh-eyes review's readers. Runs on the family the setting `subagent-reader` names. |
| a lookup helper | finder | A helper that looks up one fact from inside the project — a file, a record of the project's history, a setting, what another item says — with its source by path. Runs on the family `subagent-finder` names. |
| a search helper | explorer | A helper that sweeps the project to find where something lives, returning locations. Runs on the family `subagent-explorer` names. |
| an outside-sources helper | researcher | A helper that reads documentation and other outside sources and returns a short summary with links. Runs on the family `subagent-researcher` names. |
| a building helper | builder | A helper that builds one deliverable inside its allowed files under the item's gates and reports every write. Runs on the family `subagent-builder` names. |
| a checking helper | reviewer | A helper that checks a finished change against its brief and returns findings with evidence; it changes nothing. Runs on the family `subagent-reviewer` names. |
| the helper's model | model family | The vendor's line a helper runs on — sonnet, opus, haiku, or another vendor's — never a release number; the newest release is assumed. Set per helper type with the config skill. |
| the way-back offers | Back offers | After an interruption, up to four open steps offered, most recent first. |
| the item's folder name | Item name | The kebab-case name chosen when the item is filed, in your words, never reused. |
| several at once | Batch invocation | Several references on one line joined with ` && `, run as one command where the skill allows it. Nothing to do with a shipment (Batch): this batch is of references. |
| a chain of commands | Deferring chain | Several commands on one line joined with ` && `, started only by you; each runs as far as it can without you, and everything that waits on you is asked once, at the end. |
| a parked question | Parked | An approval a chain's unit ended at — a spec's acceptance or a build's review you give; listed at the chain's end, kept in the roadwork folder, and offered again until you answer. |
| a list-only call | Bare call | A skill typed with nothing after it lists instead of acting and writes nothing; the help skill prints its overview, the config skill lists every setting and asks only for an empty one that is not optional, today none. |
| how offers look | Offer form | Anything you are invited to type is printed on a line of its own, with one sentence saying what typing it does, carrying the step's judgement level where it invokes a skill, and its number alone in a code box under it, or offered as a choice to tick; an offer you must complete keeps its text in the box; a document already saved is named by its path before the offers, for you to read in its file, or printed whole where the setting `review-mode` reads `chat`; one not yet saved is printed whole; a word of the step before rides the invocation after `given`. |
| the fact at the end | Fact suffix | Now and then a hand-back ends with one fact about the system and a box holding the command that explains it. |
| the model cue | Model cue | One line above the first offer of a hand-back saying which model the next step suits: the task's rating — heavy, some or routine, by the judgement it asks — and the model you tied to that level, or that none is set; up a level it says switch now; down, step down for a run of lower steps, stay for one lower step; and stay where that model already runs. Only you switch models, and nothing waits on the cue. |
| a list into todos | Tasksplit | Any document or list turned into a dated group of todos, one per unit, the source's words kept. |
| your notes, word for word | Notes verbatim | Your words quoted exactly under a dated heading, never paraphrased; the agent's reading is marked as its own. |
| an item already filed | Duplicate | An open item that already carries the ask; judged, never matched by string. |
| the read-back | Read-back | Before any question, your notes and the agent's reading are read back to you and two questions asked — a third, which map, when the item names none; for an item under no destination, also which guidebook, if any, where the project holds one. |
| a related item | Crossing / cross-note | Another item this one overlaps, shares a group with, or depends on; noted in that item's file, dated. |
| a concern | Area of concern | A clash between rules or a constraint that cannot be met, recorded with who decides it; never settled silently. |
| a pass-or-fail check | Gate | One observable outcome, checked by a command that fails without it or, where no command can decide, by a named reviewer; the file that lists them is the ledger. |
| a gate's name | Gate id | `G<n>`, a gate's name in its ledger; printed outside the ledger with a few words in parentheses saying what the gate is. |
| the go | The go | Your authorisation to build: the make command or your word; accepting a spec is not it. |
| the ledger | Ledger / `GATES.md` | The item's gates in the checker's form, the file `GATES.md` in the item folder; a handoff is the hand-back when any gate is unmet or abandoned, or waits on your decision. |
| the inventory page | Inventory | The one page the inventory skill prints, computed by its script: a dated title and a counts line, then each atlas as a heading with its description, its kind where it has one, its status, and counts, its destinations as headings each with its navigation state and counts (open, ready, and on a route the waypoints reached of all), their work items two lines each — the reference, level and state, then the title — each state read from the item's own files (awaiting interview, intent drafted, intent accepted, awaiting the go, in process, blocked with its blocker's state in parentheses, external), a destination shown built when it holds at least one work item and every one is archived; then the destinations under no atlas, the items not yet navigated, the ideas; each work item's next step offered under its lines with its judgement level, and under the counts line a count of the offered next steps by level; nothing offered after the page; read live, nothing written. |
| one evaluated fact | Finding | One fact found at archiving (a concern, an unmet gate, a dependent) put to you as a question. |
| how it was closed | Disposition | How an item was archived: shipped, withdrawn, superseded by another item, decided, or abandoned. |
| an idea parked for later | Spark | One folder holding one idea file, never worked; nothing waits on it; its only exit is conversion on your word. |
| a spark becoming work | Conversion | The one move a spark makes: turned into a todo or a feature on your word, the spark moved to its archive. |
| a spark's related line | Related | The one line of references written when a spark is filed; the only cross-item note a spark gets. |
| the insights | intent-insights | What the interviews taught about how you decide, one section per day in the plans' docs folder, written by the end-of-day skill on your word and read by the interview before it reads your notes back. |
| the roadwork folder | Roadwork register | The project's `roadwork/` folder as a whole: the three sub-registers, the five folders beside them, the order and in-process files and the register's own files; a copy of the Roadwork repository's `skeleton/`, made once. |
| the helper kinds | Sub-agent types | The six kinds of helper a skill may dispatch — reader, finder, explorer, researcher, builder, reviewer — each on the model family its setting names. |


## Glossary

- **Roadwork register** — the project's `roadwork/`, a copy of the Roadwork repository's skeleton, made once; never updating that source: the one place its work is recorded. Three **sub-registers**: `todo/` (fixes, chores, decisions, findings), `feature/` (new capabilities), `spark/` (ideas; never worked); the test: a todo is done once, a feature is reused when built — the Operator may name the kind against it. Should be located in the session startup directory (i.e. project home directory)
- **Item** — one folder under its destination's folder in a sub-register (`unnavigated/` until a navigation cites it): `todo.md` or `feature.md` (the **item file**) plus `intent.md`, `plan.md`, `spec.md`; a spark holds only `idea.md`.
- **Home** — the register an item lives in: the project's one register, a copy of the Roadwork repository's skeleton, made once; never updating that source.
- **Reference (ref)** — `todo/<item-name>`, `feature/<item-name>`, `spark/<item-name>`; from anywhere, `main/<kind>/<item-name>` — any prefix resolves in place of `main`.
- **Frontmatter** — the YAML block opening an item file: `blocker`, `blocking`, `blocked-by`, `external`, `group`, `in-process`, `gated`, `disposition`, `road-level` (the item's level within its destination — `main`, `secondary`, `side` — or empty), a feature's `onroad-cohort` before it.
- **External** — the `external` key: an externality, a dependency that will not be met without something specific and out-of-band happening an operational pause in the due course — a deployment, a reboot, a wait on another party's answer — is never one. Stated by the spec skill as a fact in the spec's Dependencies section (what, who acts, how observed) — one entry per out-of-band act, never per party or per service — and written on spec acceptance: a `blocked-by` where another item acts, the key's text where another party does, with the item file's dated `**External set**` line; emptied only by the Operator, with the dated `**External cleared**` line; `/roadwork-make` refuses while it is set; its observed-by part run as a test at acceptance and before a make, a command deciding it where one is written, the Operator's word where not; notified where the project names an address.
- **Gated** — the `gated` key: a build `/roadwork-make` stopped at a gate it cannot meet from inside the project, one string `"<YYYY-MM-DD>: G<n> — <what it waits on, one clause>"`, empty when nothing waits. Written only by `/roadwork-make` where it stops with a gate unmet for a reason outside the build — the gate's check names a thing outside the build (a settings key empty, a service not answering, another party's act, a file only the Operator supplies) and a rerun without a change outside the build would fail the same, the one-line reason recorded in the key's text — never on an abandoned gate, never on a review gate waiting on the Operator's word; recorded with the item file's dated `**Gated**` line. Cleared by the make when the gate passes on a later run, by the Operator by hand, by `/roadwork-verify-and-archive`'s archive act and by `/roadwork-specplan`'s reconsideration, with the dated `**Gated cleared**` line; never set together with `external`; an absent key read as empty; printed and counted by the inventory page.
- **`ordering.md`** — the register's loose priority list; top is next. **`working.md`** — the register's dated list of items in process.
- **Operator** — the human owner; every decision is theirs. **Session agent** — the agent running the session that invokes the skill; its name is Fore, short for Foreman.
- **Project scope** — everything at and under the root the project's law names; the paths an item touches are its **Paths:** line.
- **Batch** — the coherent bundle a project's changes ship in as one, in the project's own terms; Roadwork's own records stay in the register.
- **Lifecycle** — `/roadwork-atlas` (three documents and a charter where given into an atlas, above a destination) → `/roadwork-destination` → `/roadwork-nav-to-destination` (a destination into a group; the group's steps, `/roadwork-navsanity` before any of its items is built and `/roadwork-subagentifygroup` once its features' specs are accepted) → `/roadwork-ingest` (or `/roadwork-tasksplit`, many at once) → `/roadwork-intentify` → `/roadwork-specplan` → `/roadwork-make` (the go — the skill or the Operator's word; builds under `/unlazy`) → `/roadwork-verify-and-archive`. Every skill ends by offering the next. Beside the chain, the tools: `/roadwork-map`, `/roadwork-guidebook`, `/roadwork-charter`, `/roadwork-audit`, `/roadwork-config`, `/roadwork-inventory`, `/roadwork-help`, which answers, `/roadwork-intent-insights`, which learns from the day's interviews, and `/roadwork-spark`.
- **Work** — making or changing something that is kept: a file, a setting, a record, a thing outside the project; answering, looking up, explaining and reporting are not work; where Roadwork is in use, work is accomplished by following its lifecycle by default, whatever its size, filed as a work item first, unless a project's law, the Operator's standing word, narrows the default; a step of the lifecycle acting on its own work item is not new work — the bullet "How work enters".
- **Override** — the Operator's explicit words setting the default aside, never inferred; a short, urgent or small-looking instruction is not one; it holds for the one piece of work named unless their words say otherwise; the agent says so in one line, except for the Operator's own invocation of a tool; where work is wholly not done in Roadwork, nothing about the work is recorded in the register — no work item, no line, no record of the override; an override may reach a file of the register, the change then made as the Operator says; a step skipped on an existing work item is recorded by the item file's dated `**Step skipped**` line; the Operator's own invocation of a tool is an override in itself.
- **Tool** — a skill beside the lifecycle, not a step: `/roadwork-map`, `/roadwork-guidebook`, `/roadwork-charter`, `/roadwork-audit`, `/roadwork-config`, `/roadwork-inventory`, `/roadwork-help`, `/roadwork-intent-insights`, `/roadwork-spark`; it runs on the Operator's invocation or as a step of a work item's plan, except a charter's change, which runs on the Operator's invocation only (the bullet "Charters"); an agent never picks one as the way to do work it was asked for — the bullet "Steps and tools".
- **PRD** — a product requirements document, `destinations/<destination-slug>.prd.md`, made by `/roadwork-destination` and the source of a group of items made by `/roadwork-nav-to-destination`; cited by path in every derived item.
- **Destination** — two files beside each other in `destinations/`: `<destination-slug>.intent.md`, what is wanted and why in the Operator's words, in the item intent's form, interviewed and written first; and `<destination-slug>.prd.md`, written from it, in a fixed form (a frontmatter block with `bucket-list-priority`, 1–10, 10 the highest, and `atlas`; the destination, a Stack section — the architecture read, the guidebooks read, the guidebooks drawn on, the changes to their stacks — numbered requirements, Out, Success); its slug categorises the register's items — one destination per item, the group's, written on the item by `/roadwork-nav-to-destination`; its files archived together to `destinations/archive/` by the archive call, `/roadwork-destination <destination-slug> archive`, on the Operator's word once it is done — built, every work item of it archived. A discrete and whole arrival point: a necessary element of the final product, arrived at or not; its navigation is a route of waypoints or a plain breakdown.
- **Arrival point** — the shared word for a destination and a waypoint: both are arrival points, of different scale; a work item is the travel between arrival points; the bullet "Waypoints".
- **Waypoint** — a discrete arrival point within one destination: a named state where part of it is usable or checkable; a measure of progress, among whatever else it is. It holds a name, an order and its work items — no intent, no requirements document, no interview, no file of its own; it is never itself worked, and a work item may read the same title and is not the same thing. Listed in the sanity todo's `- **Waypoints:**` part and named on each of its work items by the `**Waypoint:**` line, directly under the Destination line; proposed by `/roadwork-nav-to-destination` from the destination's map, or named by the Operator in its read-back, changed only on the Operator's word by `/roadwork-navsanity`, each change a dated `**Waypoint change**` line; reached when every work item naming it is archived, whatever the disposition, one no work item names never reached; told once by `/roadwork-verify-and-archive`, accepted by `/roadwork-destination <destination-slug> waypoint <name> accepted: <words>` as a dated `**Waypoint accepted**` line; counted on the inventory page as ` · <r> of <m> waypoints reached`. Nothing waits on a waypoint, and no `blocked-by`, `blocking` or `external` is written from one.
- **Pre-mapped destination** — repeating work defined once: a destination whose `<destination-slug>.intent.md`, `<destination-slug>.prd.md` and `maps/<destination-slug>.md` are approved together, on the Operator's word, by `/roadwork-destination <destination-slug> approve`; its requirements file's keys `pre-mapped-state` (`not approved`, `approved` or `withdrawn`) and `pre-mapped-current` tell it, each approval and withdrawal a dated line of its `## Approvals` part; each approved version is copied to `destinations/pre-mapped/<destination-slug>/<n>/`, numbered from 1, never rewritten; withdrawn by `/roadwork-destination <destination-slug> withdraw`, it returns only as a new version; setup of its atlas, never navigated or built; approved and naming its atlas, it lets that atlas, where it expects repeating work, be activated, and activates nothing itself.
- **Job** — a destination that points at one pre-mapped destination and the version it started from, by its requirements file's keys `job-of` and `job-of-version`; made by `/roadwork-destination <new-slug> job of <pre-mapped-slug> <description>` from the version current at its making, refused where that one is not approved or is withdrawn; it holds only what differs, changes and adds no requirement, and has no map of its own, its work items' map read at its version; its navigation copies that version's map verbatim into its sanity todo, marked with the version and the date, and nothing changes the copy; a new version is a new job; no job writes into its pre-mapped destination.
- **Map** — one `maps/<map-slug>.md`: a primitive of the way to a destination — before agents, process, tools, judgements, inputs — in a fixed form, made by `/roadwork-map`; named on an item by its **Map:** line, one per item, read by `/roadwork-intentify` and `/roadwork-specplan`; a pattern to follow or improve, enforced by nothing; retired to `maps/archive/` by hand.
- **Guidebook** — one `guidebooks/<guidebook-slug>.md`, a building block for architecture, made by `/roadwork-guidebook` with the Operator; it belongs to the roadwork folder, and any destination may draw on any; its header block states its kind and what it was written for — `atlas` (one atlas named), `destination` (one destination named), empty (nothing named) or `template` (made to leave the project, under `guidebooks/outgoing/`, drawn on by nothing) — a description that limits nothing; its item parts stand between Judgements and Sources; chosen at the destination's Stack round, named on its `Guidebooks drawn on:` line, and read through `guidebooks.mjs drawn` by the destination at its update, the navigation, the map, the interview and the spec, enforced by nothing. When to make one: whenever guidance is settled — it may be made before any destination draws on it, a template even before an atlas — always optional, nothing waiting on it.
- **Sanity todo** — the todo `/roadwork-nav-to-destination` creates last, `todo/<destination-slug>-sanity`: the group list and the requirement↔item mapping both ways; blocks every other item in the group until the Operator says the group is right. On a route, its `- **Waypoints:**` part after the group list, and the dated `**Waypoint change**` and `**Waypoint accepted**` lines, written there wherever it sits, archived or not.
- **Check types** — the six sanity checks `/roadwork-navsanity` runs over a group: completeness, provenance, shape, dependencies, order, scope; a seventh, cohorts, over any cohort in it; an eighth, waypoints, over a route's waypoints, printing "not a route" on a plain breakdown.
- **Run** — one pass of `/roadwork-navsanity` over a group: six checks, a seventh over any cohort and an eighth over the waypoints, ten questions, the changes made; recorded as a dated section in the group's sanity todo.
- **Hand-made group** — a group not born of a PRD; its requirements are its members' own claims plus the group's line in `ordering.md`.
- **Cohort** — a subgroup of a group's features that can be built in parallel by sub-agents: the rubric passes on every criterion; named in each member's `onroad-cohort`.
- **Cohortmeister (CM)** — `feature/cm-<group>-<cohort>`: the pseudo-feature that blocks a cohort's members, is onroaded in their place, and whose ledger is the results checker; archives them by cascade.
- **Rubric** — the five pass/fail criteria a subgroup must meet to be a cohort: no dependency edge, disjoint ownership, accepted spec and plan with gates, no external and not in process, self-contained builds.
- **Reconsideration** — `/roadwork-specplan`'s second mode: on an item whose accepted spec and plan already exist, re-read them against everything dated since; a dated `Reconsidered` changelog, proven gates carried, the previous go ended, the spec proposed again.
- **Verification round** — `/roadwork-specplan`'s fresh-eyes check: eight predefined questions on the spec, seven on the plan, one fresh reader each — run as one workflow where the host runs workflows, each a reader on the model family the setting `subagent-reader` names at the effort the session agent judges for the documents, findings in one bounded shape (file, line, one sentence, an empty disposition slot; at most eight; "clean" as none), sub-agents the fallback — findings incorporated or rejected with a reason and recorded in the document by the session agent; one round per document.
- **Back offers** — the second offer line of the four interrupting skills: up to four open lifecycle steps in flight, most recent first, read from the roadwork register; offers, never runs; each preceded by one sentence saying what typing it does.
- **Item name** — the kebab-case folder name of an item, chosen at ingest in the Operator's words, the last part of its reference (`todo/<item-name>`, `main/<kind>/<item-name>`); never reused; never a skill name. "Slug" is a generic word, not the register's term; the register names its slugs by their bearer — `<destination-slug>`, `<map-slug>`, `<guidebook-slug>`, `<atlas-slug>`.
- **Batch invocation** — one skill, many references on one line, separated by ` && `; accepted by `/roadwork-verify-and-archive` and `/roadwork-make`, and by `/roadwork-ingest` for a spark batch only (sparks of one home, converting into one item — the bare `/roadwork-spark` lists them grouped), refused by the rest with a reason; offers are printed in the offer form, related ones combined. A line of several invocations is a chain, not a batch invocation: the entry **Deferring chain**.
- **Deferring chain** — a line of several invocations joined with ` && `, started only by the Operator; the session agent runs each unit as far as it can without the Operator and hands back once: a unit ending at a spec's acceptance or the Operator's review gate is parked, a unit depending on a parked, failed, held or skipped one is skipped and named, an interview is held to the last; the part "The deferring chain".
- **Parked** — a chain's unit that ended at an approval that defers, its work saved and its question waiting; listed at the chain's end with its item, answered by its unit's own next-step offer carrying the word, read again from the roadwork folder at the next hand-back; a parked build is not built.
- **Bare call** — a skill invoked with no argument lists instead of acting — `/roadwork-spark` the open sparks grouped for conversion, `/roadwork-destination` the destinations with their state — navigated, built or not yet navigated — and the telling under each done one, `/roadwork-make` the make-eligible items with their goes and the ineligible with their reasons; a bare call writes nothing.
- **Sub-agent types** — the six helpers a skill may dispatch, defined in the bullet "Sub-agents and their models": **reader** (a document against one question), **finder** (one fact from the project), **explorer** (where a thing lives), **researcher** (outside sources), **builder** (a deliverable under a ledger), **reviewer** (a change against its brief); each runs on the model family its `subagent-<type>` setting names, the type chosen by the session agent at invocation unless a skill's step names it, the effort the session agent's judgement, the return evidence the session agent accepts or rejects.
- **Model family** — a vendor's line of models named without a release — `haiku`, `sonnet`, `opus`, `fable`, or another vendor's; the value of a `subagent-<type>` setting; the newest release the host offers is assumed at dispatch.
- **Fact suffix** — after the last offer of a lifecycle hand-back, when the machine's minute is a multiple of six: two blank lines, then the title line "A 2ndcortex/roadwork system detail you should know about:" plain, then one fact from `docs/facts.md`, picked by the seconds modulo the count of its numbered facts — never a heading, then "Typing this explains it:" and `/roadwork-help <term>` in its own code block; never after `/roadwork-help`; no state, no script.
- **Model cue** — one plain line directly above the first offer of a final hand-back that ends with a next-step offer: the next step's task, its rating by the judgement it asks (`heavy`, `some`, `routine`; the starting ratings in the part "The model cue", a project's re-ratings in `task-ratings`), and the model family the settings `model-heavy`, `model-some` and `model-routine` tie to that level; switch now where the next step's level is above the running model's, step down for a run of lower steps, stay for one lower step or where it already runs; the rating alone where none is tied; never in a box, never after `/roadwork-help` or the inventory page; nothing waits on it.
- **Tasksplit** — `/roadwork-tasksplit <source>`: any document or list into a dated group of todos, one per unit the source delineates, the source's words verbatim and no reading added; no sanity todo, no cohort.
- **Easteregg** — Always believe!
