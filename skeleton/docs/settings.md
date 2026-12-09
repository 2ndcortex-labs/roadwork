# Roadwork's settings

The settings file, `config.json`, sits at the root of your roadwork folder and holds your project's settings, one value per key.
This document covers that file and the one environment key Roadwork reads beside it: not a host's own settings, such as Claude Code's, not your project's law in its `CLAUDE.md`, not per-machine files.
To list your project's own values, type `/roadwork-config`; this document shows none of them.

## Where to start

No setting is required: every setting may stay empty, and the config skill never asks you for one.

- An empty setting takes the default its entry names, or the skills do without it.
- Roadwork ships the file with every key empty; a key your file lacks also reads empty.

The settings matter only when your project needs what they serve:

- **Notices about outside waits:** when a work item waits on something out-of-band and a service should hear of it.
- **Standards and guidebooks:** when your project keeps standards folders, or your organization keeps guidebook templates.
  - A guidebook is a standardized knowledge base broad in application, one file in the roadwork folder.
- **Helpers and their models:** when a helper should run on another model than its default.
  - A helper is an agent that the agent in your session sends for one task.
- **The model cue:** when a hand-back should name the model that suits the next step.
- **How written documents are shown:** when a saved document should be printed in the reply, not named by its path.
- **Where the roadwork folder sits:** when the roadwork folder is not directly under your project's root.

## How a setting is set

Type these lines in your session's conversation; the agent in your session runs the config skill for you.

- To set one: `/roadwork-config <key> <value>`
- To set a list of folders: `/roadwork-config standards-folders <path> [<path> …]`
- To set the re-ratings of tasks: `/roadwork-config task-ratings <skill>=<level> [<skill>=<level> …]`
- To list every setting with its value: `/roadwork-config`
- To remove one, so it reads empty again: `/roadwork-config unset <key>`

To set a value without typing it in the conversation, run one of two lines in a terminal.

- Run them in the folder that holds the roadwork folder.
- If `.claude/` sits in another folder, replace `.claude/skills/roadwork-config/scripts/config.mjs` with that script's full path.
- `standards-folders` takes its folders, and `task-ratings` its entries, only in the conversation, not by these two lines.

The two lines:

- From the terminal, the value pasted unseen, in zsh:

  ```
  read -rs "V?Paste the value of <key>, then Enter: " && CONFIG_KEY=<key> CONFIG_VALUE="$V" node .claude/skills/roadwork-config/scripts/config.mjs set-from-env && unset V
  ```

- From a file you wrote, holding the value alone:

  ```
  node .claude/skills/roadwork-config/scripts/config.mjs set-from-file <key> <path>
  ```

In both lines:

- Replace `<key>` with the setting's key and `<path>` with your file's path.
- Both print only `<key>: set, <n> characters`; an empty value is refused.
- The file route drops one final line break from the file's text.

A secret setting (`notify-token`, `status-token`) takes only these last two ways: the config skill refuses it in the conversation.

## Settings from the environment

Roadwork also reads one environment key, `ROADWORK_CONFIG`, beside the settings file.

- **What it is for:** settings you want in every project, kept in one place.
- **When set:** a setting your file leaves empty takes the key's value.
  - The listing, `/roadwork-config`, marks such a value `(from ROADWORK_CONFIG)`.
  - Where both set one setting, your file has the last word.
  - A broken key stops nothing: the fault is named in one line, and the file alone is read.
  - A value of the wrong shape is skipped; a name that is no setting is ignored.
- **When empty:** absent or empty, the key sets nothing; every setting reads from your file alone.
- **How to set it:** one JSON object, under the file's own names, each value in the file's shape.
  - For a shell's line built from your file's set values: `node .claude/skills/roadwork-config/scripts/config.mjs env-line`
  - Add `json` after it for the line a JSON settings file takes.
  - Run it in the folder that holds the roadwork folder, as the terminal lines above.
  - Neither line carries a token.
  - Take out what belongs to one project, such as `project-root` and `standards-folders`.
  - The config skill never writes the key; you set it yourself.
- **Example:** in a shell, `export ROADWORK_CONFIG='{"review-mode":"chat"}'`
  - Or in the `env` block of Claude Code's `settings.json`: `"env": { "ROADWORK_CONFIG": "{\"review-mode\":\"chat\"}" }`
- **A caution on tokens:** the key may carry `notify-token` and `status-token`.
  - Set from a file, the key is plain text in that file; the choice is yours.

## Notices about outside waits

These settings name a service told of each outside wait — something out-of-band we wait on, such as a key a third party issues.

### `notify-url`

- **What it is for:** the address a notice is posted to when an outside wait is opened or cleared.
- **When set:** one notice, a JSON record, is posted to the address each time.
  - When you accept the spec, `/roadwork-specplan`, which writes a work item's spec and plan, posts it.
  - When you clear the wait, `/roadwork-make`, the go that builds the work item, posts it.
  - Only the reply's status code is read; a failure is said in one line and blocks nothing.
  - The address is public, not a secret: the config skill prints it in the clear.
- **When empty:** no notice is sent, and that is said in one line.
- **How to set it:** `/roadwork-config notify-url <value>`, one `https://` address; a value that is not an `https://` address is refused.
- **Example:** `https://hooks.example.org/roadwork/notify`

### `status-url`

- **What it is for:** the address the state of a work item's outside waits is read from.
- **When set:** one read of the address, with `item=<the work item's name-with-path>` added, answers each wait's state.
  - At its start, `/roadwork-make` reads it.
  - When it prints the inventory page, `/roadwork-inventory` reads it.
  - In its evaluation, `/roadwork-verify-and-archive`, which checks and archives a built work item, reads it.
  - The answer informs you; only you clear a wait.
  - The address is public, not a secret: the config skill prints it in the clear.
- **When empty:** nothing is read; the state is asked of you, and the inventory page shows `no status URL`.
- **How to set it:** `/roadwork-config status-url <value>`, one `https://` address; a value that is not an `https://` address is refused.
- **Example:** `https://hooks.example.org/roadwork/status`

### `notify-token`

- **What it is for:** the credential the `notify-url` address wants, so the address need carry none.
- **When set:** each notice carries the header `Authorization: Bearer <token>`; the value is never printed.
- **When empty:** each notice is sent without that header.
- **How to set it:** never type it in the conversation; the config skill refuses it there.
  - Use the terminal route, `set-from-env`, or the file route, `set-from-file`, of "How a setting is set".
  - When set, and whenever the settings are listed, only `notify-token: set, <n> characters` is printed.
  - The environment key may carry it too: see "Settings from the environment".
- **Example:** `not-a-real-token`

### `status-token`

- **What it is for:** the credential the `status-url` address wants, so the address need carry none.
- **When set:** each status read carries the header `Authorization: Bearer <token>`; the value is never printed.
- **When empty:** each status read is sent without that header.
- **How to set it:** never type it in the conversation; the config skill refuses it there.
  - Use the terminal route, `set-from-env`, or the file route, `set-from-file`, of "How a setting is set".
  - When set, and whenever the settings are listed, only `status-token: set, <n> characters` is printed.
  - The environment key may carry it too: see "Settings from the environment".
- **Example:** `not-a-real-token`

### `3rdparty-notice-url`

- **What it is for:** a third party's address, carried in each notice so the receiving service may pass it on.
- **When set:** each notice carries a field of the same name holding the address.
  - Roadwork posts nothing to this address itself.
  - The address is public, not a secret: the config skill prints it in the clear.
- **When empty:** each notice leaves the field out.
- **How to set it:** `/roadwork-config 3rdparty-notice-url <value>`, one `https://` address, no comma or space.
- **Example:** `https://partner.example.org/notices`

## Standards and guidebooks

These settings point the skills at guidance your project or your organization keeps outside the roadwork folder.

### `standards-folders`

- **What it is for:** your project's own standards folders, such as coding standards, brand or styling.
- **When set:** the interview, `/roadwork-intentify`, and `/roadwork-specplan` read every file in every listed folder.
  - Subfolders are read too; a file that is not text is named by its path, not read.
  - Each file that bears on the work is named in the spec as a constraint.
  - A listed folder that is empty or missing is said in one line.
  - If a guidebook also holds coding standards, both are read, and a seeming difference is put to you.
- **When empty:** no standards folder is read; the guidebooks that apply are still read.
- **How to set it:** `/roadwork-config standards-folders <path> [<path> …]`, paths from your project's root.
  - Each path must be an existing folder under the root; the order you give is kept.
- **Example:** `standards/code`, `standards/brand`

### `guidebook-templates`

- **What it is for:** one store of guidebook templates your organization keeps for many projects.
- **When set:** the guidebook skill, `/roadwork-guidebook`, lists the store's templates and copies one into your project.
  - Nothing ever writes into the store.
  - If the store cannot be read, the list says so in one line and goes on.
- **When empty:** the guidebook skill lists no templates; copying one is refused, with the line that sets the store.
- **How to set it:** `/roadwork-config guidebook-templates <value>`, one value.
  - A folder's full path starting with `/`, or a repository's address: `https://…`, `ssh://…`, `git@<host>:<path>` or `file://…`.
  - No password or token may stand before the host.
- **Example:** `https://git.example.org/guidebook-templates.git`

## Helpers and their models

These settings name the helper's model for each kind of helper, by family, such as `sonnet`, never a release.

### `subagent-reader`

- **What it is for:** the helper's model for a reading helper, given a document and one question.
- **When set:** every reading helper runs on the named family; the newest release the host offers is assumed.
  - If the host cannot run that family, the skill says so in one line and sends no helper.
- **When empty:** the reading helper runs on `sonnet`.
- **How to set it:** `/roadwork-config subagent-reader <value>`, one word with no version number.
- **Example:** `haiku`

### `subagent-finder`

- **What it is for:** the helper's model for a lookup helper, which looks up one fact inside the project.
- **When set:** every lookup helper runs on the named family; the newest release the host offers is assumed.
  - If the host cannot run that family, the skill says so in one line and sends no helper.
- **When empty:** the lookup helper runs on `haiku`.
- **How to set it:** `/roadwork-config subagent-finder <value>`, one word with no version number.
- **Example:** `sonnet`

### `subagent-explorer`

- **What it is for:** the helper's model for a search helper, which finds where something lives in the project.
- **When set:** every search helper runs on the named family; the newest release the host offers is assumed.
  - If the host cannot run that family, the skill says so in one line and sends no helper.
- **When empty:** the search helper runs on `sonnet`.
- **How to set it:** `/roadwork-config subagent-explorer <value>`, one word with no version number.
- **Example:** `haiku`

### `subagent-researcher`

- **What it is for:** the helper's model for an outside-sources helper, which reads documentation outside the project.
- **When set:** every outside-sources helper runs on the named family; the newest release the host offers is assumed.
  - If the host cannot run that family, the skill says so in one line and sends no helper.
- **When empty:** the outside-sources helper runs on `sonnet`.
  - If the file still holds the older key `subagent-research`, its value is used, with a note.
- **How to set it:** `/roadwork-config subagent-researcher <value>`, one word with no version number.
- **Example:** `opus`

### `subagent-builder`

- **What it is for:** the helper's model for a building helper, which builds one deliverable under the work item's pass-or-fail checks.
- **When set:** every building helper runs on the named family; the newest release the host offers is assumed.
  - If the host cannot run that family, the skill says so in one line and sends no helper.
- **When empty:** the building helper runs on `opus`.
- **How to set it:** `/roadwork-config subagent-builder <value>`, one word with no version number.
- **Example:** `sonnet`

### `subagent-reviewer`

- **What it is for:** the helper's model for a checking helper, which checks a finished change against its brief.
- **When set:** every checking helper runs on the named family; the newest release the host offers is assumed.
  - If the host cannot run that family, the skill says so in one line and sends no helper.
- **When empty:** the checking helper runs on `opus`.
- **How to set it:** `/roadwork-config subagent-reviewer <value>`, one word with no version number.
- **Example:** `sonnet`

## The model cue

These settings tie each rating level to a model, so a hand-back can say which model suits the next step.

- Every task is rated by the judgement it asks: `heavy`, `some` or `routine`.
- The cue is one line above the first offer; it never switches anything, and only you switch models.
- It says switch now for a higher level, step down for a run of lower steps, stay for one.
- Each offer that runs a skill names its judgement level; the inventory page shows it and counts them.
- One model tied to two levels removes every switch between them.

### `model-heavy`

- **What it is for:** the model family you tie to tasks rated `heavy`, those asking the most judgement.
- **When set:** the cue names this family when the next step is rated `heavy`.
  - It says "stay" where that family already runs; it never switches anything.
  - It also tells the cue when the running model is of the `heavy` level.
- **When empty:** no model is tied to `heavy`; the cue gives the rating alone.
- **How to set it:** `/roadwork-config model-heavy <value>`, one word with no version number.
- **Example:** `alpha`

### `model-some`

- **What it is for:** the model family you tie to tasks rated `some`, those asking some judgement.
- **When set:** the cue names this family when the next step is rated `some`.
  - It says "stay" where that family already runs; it never switches anything.
  - It also tells the cue when the running model is of the `some` level; a step down may name it.
- **When empty:** no model is tied to `some`; the cue gives the rating alone.
  - A step down that would name it reads stay instead.
- **How to set it:** `/roadwork-config model-some <value>`, one word with no version number.
- **Example:** `beta`

### `model-routine`

- **What it is for:** the model family you tie to tasks rated `routine`, those asking little judgement.
- **When set:** the cue names this family when the next step is rated `routine`.
  - It says "stay" where that family already runs; it never switches anything.
  - It also tells the cue when the running model is of the `routine` level; a step down may name it.
- **When empty:** no model is tied to `routine`; the cue gives the rating alone.
  - A step down that would name it reads stay instead.
- **How to set it:** `/roadwork-config model-routine <value>`, one word with no version number.
- **Example:** `gamma`

### `task-ratings`

- **What it is for:** your project's own ratings for tasks whose starting rating does not fit it.
- **When set:** each entry rates one skill for your project, in place of its starting rating in the rule.
  - An entry naming no skill rates nothing; the name is not checked.
  - The cue, each offer's judgement level and the inventory page all read the new rating.
- **When empty:** every task keeps its starting rating.
- **How to set it:** `/roadwork-config task-ratings <skill>=<level> [<skill>=<level> …]`, the level `heavy`, `some` or `routine`.
  - Any other form, or a skill rated twice, is refused, and nothing is written.
- **Example:** `roadwork-ingest=routine`

## How written documents are shown

This setting says where you read a document a skill has saved: in its file, or printed in the reply.

- A document not yet saved, such as a draft awaiting your confirm, is printed in the reply either way.
- To have one saved document printed once, ask in words such as "print it in chat".

### `review-mode`

- **What it is for:** how a hand-back shows a document a skill has already saved.
- **When set:** `file` names each saved document by its path, with one line on what it holds.
  - `chat` prints each saved document whole in the reply.
- **When empty:** it reads as `file`.
- **How to set it:** `/roadwork-config review-mode <value>`, the value `file` or `chat`.
  - Any other value is refused, and nothing is written.
- **Example:** `chat`

## Where the roadwork folder sits

This setting tells the skills where your project's root is, seen from the roadwork folder.

### `project-root`

- **What it is for:** the path from the roadwork folder up to your project's root.
- **When set:** every path the skills resolve from your project's root starts from it.
  - Among them: the paths of `standards-folders`, and the paths `/roadwork-audit` checks in a document.
- **When empty:** the root is `..`, the folder that holds the roadwork folder.
- **How to set it:** `/roadwork-config project-root <value>`, one `..` per folder level: `..`, `../..` and so on.
- **Example:** `../..`
