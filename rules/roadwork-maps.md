---
paths:
  - "**/roadwork/maps/**"
  - "**/roadwork-map/**"
---

- **Maps.**
  - A map is the way to one destination, one map per destination: before agents, process, stack, judgements, inputs.
  - One `maps/<destination-slug>.md` per map in the register, the destination's own slug, in the fixed form `/roadwork-map` writes; a map that keeps a name of its own, `the-lifecycle`, is the one exception.
  - Bare, `/roadwork-map` lists the maps with the count of items naming each.
  - `<destination-slug> <description>`: the interview; a slug that is not an open destination's, or whose destination already has a map, is refused.
  - `<existing-slug>`: an update with a dated changelog line.
  - A pasted document or path: saved verbatim as `maps/<destination-slug>.source.md`, then interviewed.
  - An item names its map by one line, **Map:** `<map-slug>`, under its owner line: one map per item, no frontmatter key, the Guidebooks line after it, then the Referent line where one is named.
  - The line is written by `/roadwork-intentify` when the Operator names one, or by `/roadwork-nav-to-destination` when the destination names one (its optional Map line, inherited by the group).
  - `/roadwork-intentify` and `/roadwork-specplan` read the item's map.
  - A job's work items name its pre-mapped destination's map; it is read at the job's version.
  - A map may list its waypoints in an optional `## Waypoints` section after `## Process`, each line `<n>. <name> — reached after step <n>`; a map without it stays in form.
  - No skill enforces one.
  - A retired map moves to `maps/archive/` by hand.
