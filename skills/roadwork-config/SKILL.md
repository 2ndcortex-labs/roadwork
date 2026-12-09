---
name: roadwork-config
description: Reads and sets the instance's settings file when the Operator asks for the config or a key's value.
when_to_use: Use when the user says /roadwork-config, "config", "settings".
argument-hint: "[<key> <value>]"
---

## Prerequisites

The constitution's core, `roadwork-constitution.md`, is found by walking up from the working directory: at each folder, `.claude/rules/roadwork-constitution.md`; the first found is read whole, once, unless it is already in the working context. If no folder holds it, tell the Operator this vital information is missing and refuse to run this skill. Then follow its bullet "Before a skill acts". Beyond the core, this skill reads: `roadwork-externalities.md`.

## Sub-agents

As the constitution's bullet "Sub-agents and their models" states, its part "In every skill".

# roadwork-config — the settings file

This skill is a tool beside the lifecycle: it runs on the Operator's invocation or as a step of a work item's plan, its script is also run by other skills as their own text says, and an agent never picks it as the way to do work it was asked for.

Roadwork conventions: `roadwork-constitution.md`, its terms table and its glossary. This skill keeps one file, `roadwork/config.json` at the register's root: the instance's values the other skills read by key. The file is written mode 600; the skeleton ships it with every key of the schema present and empty, so a fresh register carries it from the copy on. The session agent invokes the script, `node <skill>/scripts/config.mjs`, for every read and write and never opens the file itself. The script finds the register by walking up from the working directory to the first folder holding `roadwork/ordering.md` (or, inside the register, its `ordering.md`); it creates the file `{}` when a set finds it missing; a read writes nothing.

## 0. The schema

The schema lives here; a key outside it is refused on set and reported on the bare call as "unknown, not in the schema"; a key leaves the file only by `unset`, on the Operator's command. A new key is a change to this skill. The file carries only the schema's keys, every one optional, each meaning below one sentence saying what reads the key and why it exists.

| key | meaning | shape |
|---|---|---|
| notify-url | the address the notice of an externality entry opened or cleared is posted to, read by `scripts/externality.mjs`, and by the guidebook skill's `scripts/guidebooks.mjs` for its scan, which sends nothing, so that a project may be told of every wait outside it, optional (empty means no notice, never asked for by the empty-keys prompt), a public address with no credential in it, printed in the clear and set by `/roadwork-config notify-url <value>` or by a route of §2 | an `https://` URL |
| status-url | the address an item's externalities' state is read from for the make, the inventory and the archive, read by `scripts/externality.mjs`, and by the guidebook skill's `scripts/guidebooks.mjs` for its scan, which sends nothing, so that the state need not be asked of the Operator, optional (empty means the Operator is asked, never asked for by the empty-keys prompt), a public address as `notify-url` is, set by the same routes | an `https://` URL |
| notify-token | the credential `notify-url` wants, sent as `Authorization: Bearer <token>` on the notice when set and omitted when empty, read by `scripts/externality.mjs` alone so that the address need carry no credential, optional (never asked for by the empty-keys prompt), a secret masked in every reply and set by a route of §2 | a non-empty string |
| status-token | the credential `status-url` wants, sent as `Authorization: Bearer <token>` on the status read when set and omitted when empty, read by `scripts/externality.mjs` alone so that the address need carry no credential, optional (never asked for by the empty-keys prompt), a secret masked in every reply and set by a route of §2 | a non-empty string |
| 3rdparty-notice-url | the third party's address, carried in the notice as its field `3rdparty-notice-url` so that the receiving service may pass each notice, opened and cleared, on to it, read by `scripts/externality.mjs`, which posts nothing to it, and by the guidebook skill's `scripts/guidebooks.mjs` for its scan, which sends nothing, optional (empty means the field is left out, never asked for by the empty-keys prompt), a public address with no credential in it, printed in the clear and set by `/roadwork-config 3rdparty-notice-url <value>` or by a route of §2 | one `https://` URL, no comma or whitespace |
| standards-folders | the project's standards folders in its own structure (coding standards, brand, styling and the like, in the order given), read by the specplan and intentify skills so that a spec and an intent are written to the project's own standards, set with `/roadwork-config`, or by hand, optional and empty where a project keeps none | a list of folder paths relative to the project's root, each an existing folder under that root |
| guidebook-templates | the store of guidebook templates, one folder's absolute path or one repository's address, read by the guidebook skill's two scripts, `scripts/templates.mjs` and `scripts/guidebooks.mjs`, so that a project makes a guidebook of its own from an organization's template, optional (empty means no store, never asked for by the empty-keys prompt), printed in the clear as the two address keys are and set by `/roadwork-config guidebook-templates <value>` | an absolute folder path starting with `/`, or a repository address `https://…`, `ssh://…`, `git@<host>:<path>` or `file://…`; one value, no password or token before the host |
| subagent-reader | the model family the reader sub-agent runs on — a fresh reader of a document against one question (the verification rounds, the audit, the sanity checks) — read by every skill's sub-agent dispatch as the one place a project names a model family per sub-agent type, a family name the dispatching host resolves (Anthropic's or another vendor's, the newest release of that family the host offers assumed), optional, unset reading as sonnet, never asked for by the empty-keys prompt | a model family name the host resolves; one token, no spaces, no dashed or dotted version number |
| subagent-finder | the model family the finder sub-agent runs on — a fact lookup for the dispatcher (a file, a record of the project's history, a config value, what another item says), returned with its source by path — read by every skill's sub-agent dispatch as the one place a project names a model family per sub-agent type, a family name the dispatching host resolves (Anthropic's or another vendor's, the newest release of that family the host offers assumed), optional, unset reading as haiku, never asked for by the empty-keys prompt | a model family name the host resolves; one token, no spaces, no dashed or dotted version number |
| subagent-explorer | the model family the explorer sub-agent runs on — local file discovery across the project — read by every skill's sub-agent dispatch as the one place a project names a model family per sub-agent type, a family name the dispatching host resolves (Anthropic's or another vendor's, the newest release of that family the host offers assumed), optional, unset reading as sonnet, never asked for by the empty-keys prompt | a model family name the host resolves; one token, no spaces, no dashed or dotted version number |
| subagent-researcher | the model family the researcher sub-agent runs on — outside documents and facts, compared and summarised — read by every skill's sub-agent dispatch as the one place a project names a model family per sub-agent type, a family name the dispatching host resolves (Anthropic's or another vendor's, the newest release of that family the host offers assumed), optional, unset reading as sonnet, never asked for by the empty-keys prompt | a model family name the host resolves; one token, no spaces, no dashed or dotted version number |
| subagent-builder | the model family the builder sub-agent runs on — a deliverable built under a ledger (the make, a cohort member) — read by every skill's sub-agent dispatch as the one place a project names a model family per sub-agent type, a family name the dispatching host resolves (Anthropic's or another vendor's, the newest release of that family the host offers assumed), optional, unset reading as opus, never asked for by the empty-keys prompt | a model family name the host resolves; one token, no spaces, no dashed or dotted version number |
| subagent-reviewer | the model family the reviewer sub-agent runs on — a finished change checked against its brief — read by every skill's sub-agent dispatch as the one place a project names a model family per sub-agent type, a family name the dispatching host resolves (Anthropic's or another vendor's, the newest release of that family the host offers assumed), optional, unset reading as opus, never asked for by the empty-keys prompt | a model family name the host resolves; one token, no spaces, no dashed or dotted version number |
| model-heavy | the model family the Operator ties to the rating level heavy, read by the session agent for the model cue of the rule's section "Offers", so that a hand-back may say which model suits a next step rated heavy and whether the running model is of that level, optional, empty tying no model to the level, never asked for by the empty-keys prompt | a model family name; one token, no spaces, no dashed or dotted version number |
| model-some | the model family the Operator ties to the rating level some, read by the session agent for the model cue of the rule's section "Offers", so that a hand-back may say which model suits a next step rated some and whether the running model is of that level, optional, empty tying no model to the level, never asked for by the empty-keys prompt | a model family name; one token, no spaces, no dashed or dotted version number |
| model-routine | the model family the Operator ties to the rating level routine, read by the session agent for the model cue of the rule's section "Offers", so that a hand-back may say which model suits a next step rated routine and whether the running model is of that level, optional, empty tying no model to the level, never asked for by the empty-keys prompt | a model family name; one token, no spaces, no dashed or dotted version number |
| task-ratings | the project's re-ratings of tasks, each entry `<skill>=<level>`, read by the session agent for the model cue and each offer's judgement level of the rule's section "Offers", and by the inventory skill's script for the levels on the inventory page, so that a task's rating for this project may differ from its starting rating, set with `/roadwork-config`, optional, empty re-rating nothing, never asked for by the empty-keys prompt | a list of `<name>=<level>` entries, the name lower-case letters, digits and hyphens, the level `heavy`, `some` or `routine` |
| review-mode | how a hand-back shows a document a skill has already written, `file` naming it by its path and `chat` showing it in the reply, read by the session agent for the part "The document before the offers" of the rule's section "Offers", set with `/roadwork-config`, optional, unset reading as `file`, never asked for by the empty-keys prompt | `file` or `chat` |
| project-root | the project's root as a relative path from the register (`..` where the register sits at the root's `roadwork/`, one `..` more per folder deeper), read by the config script, the audit's dispatch and writing-check scripts and the make, intentify and audit skills' texts so that every path a skill resolves against the project's root starts from it, set with `/roadwork-config`, or by hand, optional, unset reading as `..`, never asked for by the empty-keys prompt | a relative path of `..` steps: `..`, `../..` and so on |

The shape is checked, nothing else: nothing is called to validate a value, and the script makes no network call. A bad shape is refused with the key's meaning and shape printed. The five externality keys are the settings of the contract the rule's section "Externalities and their notices" states as two generic calls any receiver may implement — a notice of an entry opened or cleared, posted to `notify-url`, and a read of entries' state from `status-url` — and are read from the settings, the file and the environment key `ROADWORK_CONFIG`, by whatever makes a call; the skill ships `scripts/externality.mjs` (`notify`, `status`) as one implementation, required by no skill or gate; the skills that call print none of them.

**Secrets.** A secret key — the schema's `notify-token` and `status-token` — is masked in every reply — "set, <n> characters" or "empty", never the value — refused on the `set` line, and set by a route of §2.

## 1. The three calls

- **Bare** — `/roadwork-config`: run `node <skill>/scripts/config.mjs` and print its lines: every key of the schema with its value or "empty", a secret key masked, an unknown key as "unknown, not in the schema".
- **Set one** — `/roadwork-config <key> <value>`: run `node <skill>/scripts/config.mjs set <key> <value>` and print its line, or its refusal (an unknown key, a bad shape with the meaning).
- **Unset one** — on the Operator's command, `/roadwork-config unset <key>`: run `node <skill>/scripts/config.mjs unset <key>` and print its line, `unset <key>`, or `<key>: not set` where the file holds no such key and nothing is written; any key name, the schema's or not.
- **The empty keys** — after either call, once per run: run `node <skill>/scripts/config.mjs empty` and list the empty keys numbered, one line each with the meaning (`1. <key> — <meaning>`); when it prints `none`, say nothing more. The Operator answers lines `<n> <value>`, one key per line, several lines in one reply; a blank reply skips all. Each answered line is set as in "Set one"; a number naming a secret key gets a route of §2 instead. The keys are asked about once per run, never again in the same run.
- **Set a list** — `/roadwork-config standards-folders <path> [<path> …]`: run `node <skill>/scripts/config.mjs set standards-folders <path> [<path> …]` and print its line, or its refusal (a path that is not an existing folder under the project's root, or one that escapes it). The project's root is the register's folder resolved through the key `project-root`; unset, the folder that holds the register, roadwork/ at its root. An optional key is never listed by the empty-keys prompt; `node <skill>/scripts/config.mjs get <key>` prints one key's value, or "empty", for a skill that reads it.
- **Set the re-ratings** — `/roadwork-config task-ratings <skill>=<level> [<skill>=<level> …]`: run `node <skill>/scripts/config.mjs set task-ratings <skill>=<level> [<skill>=<level> …]` and print its line, or its refusal (an entry that is not `<name>=<level>`, or a name rated twice). The entries given replace the list; a name is never checked against the skills.

## 2. Setting a value outside the chat

`notify-token`, `status-token`, or any value the Operator prefers not to type into the chat, is set by one of two routes, run at the project's root, the folder that holds the register `roadwork/`; the script lives in the project's skills folder, `.claude/skills/roadwork-config/scripts/config.mjs`. The terminal route, a zsh line:

`read -rs "V?Paste the value of <key>, then Enter: " && CONFIG_KEY=<key> CONFIG_VALUE="$V" node .claude/skills/roadwork-config/scripts/config.mjs set-from-env && unset V`

or the file route, from a file the Operator wrote:

`node .claude/skills/roadwork-config/scripts/config.mjs set-from-file <key> <path>`

Both print only `<key>: set, <n> characters`; an empty value is refused.

## 3. Hand back

Print the script's lines as they came; offer nothing but the empty-keys prompt.

After the bare call's lines, and after a set that succeeded by any route — the set line, a list, an answered empty key, the terminal or file route — say this one line:

The settings are explained in `docs/settings.md` of the roadwork folder.

Never say it after an `unset`, after a refusal, or twice in one reply: once at most.

## 4. The environment key

The settings are also read from one environment key, `ROADWORK_CONFIG`, as the constitution's bullet "The settings file" states: one JSON object under the schema's key names, each value in the shape the schema gives that key, a secret included. The shared reading, `scripts/settings.mjs`, reads it once per run, for the bare call, `get` and `empty` and for `scripts/externality.mjs`; no other code reads it.

- **The order** — the file first: a key the file sets takes the file's value; a key the file leaves empty takes the environment key's value where it passes the key's shape, else it reads empty. An empty value in the environment key sets nothing. With the environment key absent or empty, every call reads the file alone. The old key name `subagent-research` is read through from the file alone.
- **The mark** — the bare call prints a value from the environment key as `<key>: <value> (from ROADWORK_CONFIG)`, a secret as `<key>: set, <n> characters (from ROADWORK_CONFIG)`; a value from the file carries no mark. `get` prints the value alone, with no mark and no fault line; `empty` counts a key the environment key sets as set.
- **The fault lines** — printed by the bare call alone, on the standard error, before its lines; none stops a run, changes an exit code or holds a value. Print them as they came, with the lines:
  - `ROADWORK_CONFIG is not a JSON object; the settings file alone is read`
  - `ROADWORK_CONFIG: <key> refused; shape: <the key's shape>; skipped`
  - `ROADWORK_CONFIG: <name> is no setting; ignored`
- **The line to set it** — `node <skill>/scripts/config.mjs env-line` prints one line for a shell, `export ROADWORK_CONFIG='<object>'`; `node <skill>/scripts/config.mjs env-line json` prints one line for a JSON settings file's environment block, `"ROADWORK_CONFIG": "<object, its quotes escaped>"`. The object holds the file's set values, the secret keys left out, `{}` where none is set; any other word after `env-line` is refused with the usage. The Operator sets the environment key; this skill never does.
- **A read writes nothing** — the bare call, `get`, `empty` and `env-line` read a missing file as holding nothing and write no file.
- **Every write goes to the file** — `set`, `unset`, `set-from-env` and `set-from-file` read and write the file alone; a missing file is still written by a set.
- **A caution on tokens** — the environment key may carry `notify-token` and `status-token`; set from a file, the key is plain text in that file, and the choice is the Operator's.

## Never

Never open, read, parse or print `roadwork/config.json` but through the script; never read the environment key `ROADWORK_CONFIG` raw, print the environment whole while Roadwork is in use, or write the environment key: the script reads it, and every write goes to the file; never ask for a secret's value in the chat; never print a secret; never delete a key but by `unset`, on the Operator's command.
