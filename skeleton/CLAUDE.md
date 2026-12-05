The Roadwork register — the one place a project's work is recorded. Three
sibling sub-registers: `todo/` (fixes, chores, decisions to take, findings to
trace; item file `todo.md`), `feature/` (new capabilities; item file
`feature.md`), `spark/` (ideas for later; `idea.md` only). Each holds one
folder per item, kebab-case item name, never reused, and its own `archive/`.
Beside them, `docs/`, `destinations/`, `maps/`, `guidebooks/` and `atlases/`, each with its archive.
At the root, the folder's own `charter.md`, optional, where one is made with
`/roadwork-charter` or placed by hand.
`ordering.md` is the living, loose prioritization — one ordered list, top is
next, maintained by agent judgment; the basis for "what should we do next?".
`working.md` records the items in process (dated list, not a history). The
workflow, in order: `/roadwork-ingest` files (notes verbatim, the filer's reading, placeholders,
frontmatter) → `/roadwork-intentify` interviews → `/roadwork-specplan` writes spec and
plan with gates → `/roadwork-make` is the Operator's go and builds under `/unlazy`
→ `/roadwork-verify-and-archive` archives. An accepted spec is not a go. One
register per project, at the path the project's law names; no path under the
project carries one of its own. This folder is a copy of
the Roadwork repository's `skeleton/`, made once by hand, never updating that
source and never updated from it except its three docs, `docs/teachme.md`,
`docs/facts.md` and `docs/settings.md`, and any anchor it lacks; the Roadwork repository ships the skeleton with its anchors and
those three docs, never a map and never an item; the rule and the skills live in
the project's `.claude/` folders, refreshed by copying the newer ones over the
old. Roadwork register law: the constitution, its core
`.claude/rules/roadwork-constitution.md` and the level files beside it.
