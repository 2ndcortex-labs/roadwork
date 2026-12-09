# Facts — the fact suffix's list
One fact per numbered line, in plain words, ending with the term `/roadwork-help` opens; the seconds of the clock, modulo the count of numbered facts, pick one.

1. The Roadwork system is the plans and the skills that work them, from the first note to the archive, with a skill (/roadwork-make) that builds each item under its gates. — Roadwork
2. A project's plans live in one folder, the roadwork folder, whose work sits in three sub-folders, todos, features and sparks, beside its docs, destinations, maps, guidebooks and atlases; a todo or a feature sits under the folder of its destination, each such folder with its own archive, and the sparks have one. — Road plans
3. A todo or a feature is a folder of four files: the item file, the intent, the plan and the spec; the ledger, GATES.md, joins them when the build starts. — Item
4. Your project has one roadwork folder, at the path its law names; no folder under the project carries its own. — Home
5. An item is named by its kind and folder, like todo/fix-the-greeting-wording; from anywhere, main/<kind>/<item-name>, a prefix your project's law may alias. — Reference (ref)
6. Every item file opens with nine keys — blocker, blocking, blocked-by, external, group, in-process, gated, disposition, road-level — empty until something sets them; a feature carries a tenth, onroad-cohort. — Frontmatter
7. The order file lists what comes next, top first, with one clause per line saying why; the working file lists what is in process now. — `ordering.md`
8. Every decision is the Operator's; the session agent finds the facts and asks. — Operator (user)
9. The session agent is whichever agent runs the session in which you typed the command. — Session agent
10. The project scope is everything at and under the root the project's law names. — Project scope
11. Changes ship as one coherent batch, never one at a time, in the project's own terms; Roadwork's own records stay in the register. — Batch
12. The chain runs destination, navigate, ingest, interview, spec and plan, the go, then verify and archive; beside it stand the tool skills, the help skill among them. — Lifecycle
13. A product requirements document is a destination: one file per destination, made with you, then broken into a group of items. — PRD
14. A destination has a fixed shape: a header with its priority and its atlas, the destination in a paragraph, numbered requirements, what is out, and how success is seen. — Destination
15. Navigating to a destination creates a sanity todo last; nothing in the group starts until you say the group is right. — Sanity todo
16. The sanity check runs six kinds of check over a group — completeness, provenance, shape, dependencies, order, scope — a seventh over any cohort in it, and an eighth over a route's waypoints. — Check types
17. One pass of the sanity check is recorded as a dated section in the group's sanity todo; it may run again. — Run
18. A group made by hand has no destination document behind it; its requirements are its members' own claims and the group's line in the order. — Hand-made group
19. A cohort is a set of features in one group that can be built in parallel by helper agents. — Cohort
20. A cohortmeister is a stand-in feature that blocks its cohort's members, is put on the road in their place while helper agents build them, and archives with it the members that pass; one that fails goes back to standing alone. — Cohortmeister (CM)
21. Five tests make a cohort: no dependency between members, no shared files, accepted specs with gates, nothing external or in process, builds that stand alone. — Rubric
22. When an accepted spec is overtaken by events, the spec skill runs again in reconsideration mode and the old go ends. — Reconsideration
23. Every spec is read by eight fresh reviewers and every plan by seven, one question each, before you see it. — Verification round
24. After an interruption, a skill offers the way back: up to four open steps, most recent first, read from the plans at that moment. — Back offers
25. An item name is kebab-case, in your words, chosen when filed, and never reused. — Item name
26. Several references joined with ` && ` run as one command where the skill allows a batch: the go and the archive do, and the filing for a batch of sparks. — Batch invocation
27. Some skills typed with nothing after them list instead of act: sparks, destinations, and what can be built now. — Bare call
28. Anything you are invited to type is printed on a line of its own, with one sentence before it saying what typing it does and its number in a code box under it — or, where your session can show a list, one choice you tick. — Offer form
29. Any list or document can become a dated group of todos, one per unit, the source's words kept verbatim. — Tasksplit
30. Beside todos, features and sparks sit docs, for documents that outlast any one item, and destinations, maps, guidebooks and atlases. — Road plans
31. The item file keeps your notes word for word; the reading of them is marked as the agent's and stays separate. — Item
32. Accepting a spec is not a go; only the go command or your word "build" starts the build. — Lifecycle
33. The order is loose and kept by judgement; groups are indented blocks under their line. — `ordering.md`
34. A todo is done once and is then over; a feature is built once and reused when built; your naming overrides the test. — Item
35. An item is todo/<name> or feature/<name>; from anywhere, main/<kind>/<name>, or the alias your project's law gives the prefix. — Reference (ref)
36. Offers are never run for you: every skill in the chain ends by offering the next step, and you type it. — Offer form
37. A bare call writes nothing; the list it prints is computed at the call and may differ next time. — Bare call
38. A spark is one file, an idea parked for later; its only exit is conversion into a todo or a feature on your word. — Road plans
39. Now and then, when the clock's minute is a multiple of six, a hand-back ends with one fact like this, under its title line, and a box holding the command that explains it; the seconds pick the fact. — Fact suffix
40. A map is the way to one destination, one map per destination — the process, the stack, the judgements, the inputs, and how it was done before agents. — Map
41. The roadwork folder is a copy of the Roadwork repository's skeleton, made once by hand; the rule and the skills are copied into your project's .claude folders and refreshed by copying the newer ones over the old, and no map or item ever comes from the Roadwork repository. — Roadwork register
42. Above the destinations sits the atlas: three documents of yours — vision, intent, architecture — verbatim in one folder with your charter where given and the skill's atlas.md; a destination names the atlas it serves by its atlas key, or leaves it empty. — Atlas
43. An externality is what will not happen without something specific and out-of-band happening; a wait in the project's own course that is merely slow is a pause, not one. The spec names it, the key records it, only the Operator clears it. — External
44. An organization may keep guidebooks in one store as templates; the settings name the store, and the guidebook skill lists its templates and copies one into your project, adapted with you and then yours alone. — Guidebook template
45. A guidebook is a building block for architecture, guidance settled once that belongs to the roadwork folder: any destination may draw on any, and each later step of the destination's work reads and names the guidebooks drawn on. — Guidebook
46. A guidebook's header says what it was written for — one atlas, one destination, nothing, or a template made to leave the project — and what it names limits nothing. — Guidebook
47. A guidebook may be made before a destination is navigated, and a template even before an atlas exists; making one early is always optional. — Guidebook
48. The guidebook interview asks first what the guidebook was written for, "nothing" always an answer, then which items to include: hosts, MCPs, coding standards per language, SOPs, best practices, or your own. — Guidebook
49. Where coding standards sit both in a guidebook and in your project's standards folders, both are read, and a seeming difference is put to you for a ruling on that work item alone. — Guidebook
50. The guidebook skill can convert a guidebook into a template or for another project; the result waits in guidebooks/outgoing/ until you place it, and the skill never writes into the store. — Guidebook template
51. Work, making or changing something that is kept, follows the lifecycle whatever its size, and a plain instruction is enough to start it: the session agent files a work item with your words verbatim, then stops and offers the interview. — Work
52. Only you set the default aside, in explicit words, for the one piece of work you name; the session agent says so in one line, and a short or urgent instruction is not an override. — Override
53. Nine skills are tools beside the lifecycle — map, guidebook, charter, audit, config, inventory, help, intent-insights and spark — each run when you invoke it or as a step of a work item's plan, except a charter's change, which runs only when you invoke it, never picked by the agent as the way to do work you asked for. — Tool
54. A charter, optional and in your words, stands at two levels: the folder's charter, at the roadwork folder's root, the only terms for work under no atlas; and an atlas's, stating only what differs and holding where the two differ; the atlas skill, the destination skill and the spec skill read them, the folder's first, and the navigation where it reads further up. — Charter
55. An atlas spans its own goals and its own architecture of the work, so that context stays discrete: website builds and SEO on those websites are two atlases. — Atlas
56. An atlas carries a status — active, pending or suspended — set only on your word; work under an atlas is filed and given the go only while it is active, and an atlas made before the status reads as active. — Atlas
57. A new atlas starts pending; typing /roadwork-atlas <atlas-slug> status active shows its checklist — core documents present and validated, kind recorded, scoping answers recorded, folder charter read, repeating work defined, guidebook offer answered — and activates it on your word, whatever else is unmet; repeating work defined unmet refuses. — Atlas
58. Under a suspended atlas nothing new starts, setup included; a work item already in process still runs on to its archive. — Atlas
59. /roadwork-charter makes a charter with you, for the roadwork folder or an atlas: it creates one by interview, receives a document you give as one, and changes one only when you invoke it; a charter placed by hand stays valid. — Charter
60. A pre-mapped destination is repeating work defined once — an intent, requirements and a map — made with you by /roadwork-destination <new-slug> pre-mapped; it is never navigated or built itself. — Pre-mapped destination
61. A pre-mapped destination's three documents are approved together by one word of yours, after /roadwork-destination <destination-slug> approve shows each with its date and any mismatch seen. — Pre-mapped destination
62. An approved pre-mapped destination changes only as a new numbered version, approved again; every version is kept, and one you withdraw returns only as a new version. — Pre-mapped destination
63. A job is a destination that points at one pre-mapped destination and the version it started from, holding only what differs. — Job
64. A job is refused at its making where its pre-mapped destination is not approved or is withdrawn; nothing is written. — Job
65. A job has no map of its own: its navigation holds a verbatim copy of its version's map, marked with the version and the date. — Job
66. A job keeps its version when a new one is approved; taking the new version is a new job. — Job
67. The atlas skill validates an atlas's three documents for their parts — the vision's problem, target user and desired future outcome; the intent's design principles, the trade-offs and the explicit non-goals; the architecture's languages, frameworks, hosting, data layers and operational baselines — and never grades them. — Atlas
68. Validating runs at every making, on /roadwork-atlas <atlas-slug> validate, and before the checklist; a finding refuses nothing and changes no status, and atlas.md keeps the latest result on its validated line. — Atlas
69. Only when you ask, the atlas skill makes the vision, the intent or the architecture with you by interview, one question per part, and writes it in your words on your confirm. — Atlas
70. /roadwork-atlas <atlas-slug> interview <vision | intent | architecture> re-makes one document, whole or one passage; the one it replaces is kept, dated, under earlier/, and the new one is validated at once. — Atlas
71. /roadwork-destination <atlas-slug> propose proposes an atlas's destinations in its atlas.md; a section the atlas skill derived before stays as it stands until the next proposing replaces it. — Atlas
72. An atlas's record says whether repeating work is expected; one that expects it is not activated until a pre-mapped destination naming it is approved, and the refusal offers the ways on. — Atlas
73. Making an atlas offers guidebook making and names the guidebooks the roadwork folder holds; the offer is answered by a guidebook written for the atlas, by guidebooks you name, or by a skip on your word, each recorded. — Atlas
74. A destination with nothing left to do is done: it holds at least one work item, and every one is archived; Roadwork tells you so when its last work item is archived, on the inventory page and on the bare destination list, and /roadwork-destination <destination-slug> archive moves its files to destinations/archive/ on your word. — Destination
75. A destination and a waypoint are both arrival points, of different scale: a destination is a discrete and whole arrival point, a necessary element of the final product, arrived at or not; a waypoint is a named state where part of it is usable or checkable. — Arrival point
76. A work item is the travel between arrival points; a waypoint is never itself worked, and holds only a name, an order and its work items. — Waypoint
77. A waypoint is a measure of progress: on the inventory page a destination on a route ends its line with how many of its waypoints are reached. — Waypoint
78. A navigation is a route of waypoints, drawn from the destination's map, or a plain breakdown; you correct the route in its read-back, and change it later through the sanity check, on your word. — Waypoint
79. A waypoint is reached when every work item under it is archived; the archive that reaches it tells you so and offers your acceptance, and nothing ever waits on a waypoint. — Waypoint
80. Every offer has a number, and typing the number alone sends the whole offer; one that runs a skill names its judgement level. — Offer form
81. A hand-back says which model the next step suits: switch now for a higher level, step down for a run of lower steps, stay for one. — Model cue
82. Several commands joined with ` && ` run each as far as it can without you, and everything that waits on you is asked once, at the end. — Deferring chain
83. A spec awaiting your acceptance, or a build awaiting your review, is offered again at every hand-back until you answer; nothing depends on the session that asked. — Parked
84. A switch of model has a cost: the new model reads the whole conversation again, so it costs more the longer the conversation is. — Model cue
85. Roadwork also reads settings from one environment key, `ROADWORK_CONFIG`; your settings file has the last word where both set a setting. — Settings
