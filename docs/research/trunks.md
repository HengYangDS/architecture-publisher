---
subject: architecture-publisher:research-trunks
role: research
state: canonical
relations:
  governed_by: ../reference/product-contract.md
---

# A trunk into a card that many relations enter

A research page. It records why two plates were set at the smallest type step once every card was drawn at its
natural size, what the canon of diagram layout offers for many wires into one node, the trunk prototyped from it, and
what the census of every published plate measured with the Change's code against the Change before it and against the
prototype, its compose time included. It decides nothing itself: the rules enter the product through the
`compositions` item's Change `draw-converging-relations-on-one-trunk`, whose design repeats them as Rests on /
Considered / Chosen because / Applies to.

## Question

Why are DDWG's Chinese `checks` and Film Kit's English `film` set at type step 0, and can relations of different
labels that converge on one card share a trunk without hiding which relation is which?

## Short answer

The house's bus serves relations of one label; relations of different labels into one card each take their own port,
track or label row and arrowhead, and the card does not grow, so the channel deepens or cannot be wired at a larger
step. The canon shares a trunk or a port without tying it to equal labels, and says nothing of where different labels
go. A trunk with each label on its own branch serves both plates: DDWG's Chinese `checks` is set at step 1 and Film
Kit's English `film` at step 2. Of the 82 published plates five draw differently, each with a trunk, four set larger
and one wiring better, none smaller or worse; planning them takes 1.15 times as long as on the Change before it.

## What was read or measured

### The two plates

Measured with the census input of the published works (`d1eb830fd8d3`) on the Change before this one as it stood on
the base the Change was written on, by a load hook that records the composer's attempts and the layout's relation
classes and channel solutions without changing the code. The census on dev `0fc6d9db` draws both plates as that base
did.

- DDWG's Chinese `checks` (hub 已安装的 ETHOS): tiers at step 0, rows 2/6/1, summary above, notes in a band below, box
  2256 x 705 px, wiring (crossings, route defects) (2, 0), largest blank 0.114. Five relations enter the hub, all from
  the adjacent row, each with its own label; no bus forms, since a bus groups one label. The channel into the hub's
  row holds 6 wires on 3 label rows, 172 px of the layout's 666. In the full body the rows wire (2, 0) at step 0,
  (2, 2) at step 1 and (3, 2) at steps 2 and 3, and are too tall at step 4; every route defect at steps 1 to 3 is
  between two of the hub's own wires. Route defects rank before the type step, so step 0 wins.
- Film Kit's English `film` (hub Film repository): tiers at step 0, rows 3/2/2/1, summary beside (0.8 of the width),
  wiring (1, 0), largest blank 0.170. Three relations enter the hub: two from the adjacent row with different labels,
  one from two rows up, which no bus takes. With the summary beside, steps 1 and 2 are refused as unroutable in the
  hub's channel and step 3 is 7 px too tall; with the summary above (2256 x 831) the rows 3/4/1 wire (1, 0) at step 2,
  but their largest blank, 0.122, is over the 12 % gate, so the summary stays beside.

### The house's own records

- `openspec/specs/grid-layout/spec.md`: a bus is relations sharing a source or target, label, details, status and
  row, split where it would pass another wire leaving its hub on the same side; two relations' labels on one row keep
  48 px apart or the row reads as one labelled bus.
- `openspec/specs/architecture-model/spec.md`: presentation never merges model elements, and relations on one bus keep
  their identity in the data; `openspec/specs/pinned-edition/spec.md` describes a relation stroked on a trunk and a
  branch, so the data already carries a shared trunk.
- `src/poster/lines.mjs`: a fan's branch is its own relation's and its trunk every relation's, so the emphasis on
  lines into a view's hub reads a trunk as it read the wires.
- `docs/research/tiers-fill.md` and `figure-as-a-whole.md`: the band that carried such a card was withdrawn, a card
  being sized by its content alone (owner, 2026-11-30), and a bus was named as the next step.

### The canon

| Source                                                                                                                                                   | What it offers                                                                                   | Fits or falls short                                                                      |
| -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Schematic drawing (IEEE 315 / IEC 60617, through secondary pages; the standards' texts were not opened)                                                  | A tee with a dot is a connection; a crossing without one is not                                  | Supports a tee on a trunk; says nothing of labels on taps                                |
| ELK Layered, [`mergeEdges`](https://eclipse.dev/elk/reference/options/org-eclipse-elk-layered-mergeEdges.html)                                           | Edges without ports into one node share one input port                                           | Merges at the node, not into a trunk; label behaviour undocumented; one arrowhead a side |
| ELK, [`edgeLabels.placement`](https://eclipse.dev/elk/reference/options/org-eclipse-elk-edgeLabels-placement.html)                                       | A label at an edge's head, tail or centre                                                        | The nearest analogue to a label on its own branch                                        |
| yFiles, [edge grouping](https://docs.yfiles.com/yfiles-html/dguide/layout-edge_grouping/)                                                                | Edges of one target group share segments, "a bus-like style"; port grouping shares only the last | The geometry wanted; grouping is the caller's choice, not tied to labels                 |
| yFiles, [bus router](https://docs.yworks.com/yfiles/doc/developers-guide/orthogonal_bus_router.html)                                                     | Backbone segments with short connections                                                         | Its own caveat: heavy overlap obscures direction                                         |
| Graphviz, [`concentrate`](https://graphviz.org/docs/attrs/concentrate/)                                                                                  | Merges multiedges; partly parallel edges share part of their paths (dot only)                    | Not tied to labels; labels undocumented                                                  |
| C4, [notation](https://c4model.com/diagrams/notation)                                                                                                    | Each line one unidirectional relationship with a specific label                                  | No merging; the trunk keeps one label a relation                                         |
| Structurizr, [relationship styles](https://docs.structurizr.com/dsl/cookbook/relationship-styles/)                                                       | Colour and dash only                                                                             | No merging found                                                                         |
| LikeC4 ([relationships](https://likec4.dev/dsl/relationships/); merging read in a GitHub discussion and the v1.57.0 release notes, not in primary pages) | Relations between the same two elements merge, titles shown as `[...]`                           | Merges one pair and hides its labels, the opposite of what is kept here                  |

The KIELER paper on crossings in layered hypergraphs was not opened.

### The census

Every plate of the twelve published editions (82 plates, the census input `d1eb830fd8d3`) was planned by the engine
alone with two trees in one batch on dev `0fc6d9db`: the Change before this one and the Change, with the review's
answers; the same three plates with each tree in turn, each run alone at low priority within two minutes, so that both
are timed under the same load. Each plate's record holds its composition, type step, reading, wiring, blank measures,
gates missed, the trunks its figure draws, a digest of everything it draws, its compose time and CPU time, and the
layouts it drew. An earlier census, on the base the Change was written on, planned the prototype the holder adopted in
the same batch as both; a second run of the Change alone there counted, per plate, the placements, layouts and
attempts made for a trunk and without one, and the trunked layouts whose trunk the placement split.

## Findings

- Both plates are held at step 0 by convergence alone: the wires into one card of its natural width, each with its
  own port, label row and arrowhead.
- The canon has the geometry, a shared last stretch and one arrowhead, and ties it to no label; none of the sources
  opened says where different labels go. A label on its own branch, as ELK's head and tail labels suggest, is this
  house's choice; it meets the canon's warning, a trunk that hides where each relation comes from, by keeping every
  branch and its label distinct.
- The census on dev `0fc6d9db`, the Change before this one against the Change, all 82 plates composed both ways and
  none refused:

  | Plate                               | Type step | Reading                              | Wiring           | Largest blank                         | Trunk (relations) |
  | ----------------------------------- | --------- | ------------------------------------ | ---------------- | ------------------------------------- | ----------------- |
  | DDWG zh `checks`                    | 0 to 1    | above, notes below                   | (2, 0) to (2, 0) | 0.114 to 0.122 (now misses 0.12)      | 5                 |
  | Film Kit en `film`                  | 0 to 2    | beside to above                      | (1, 0) to (1, 0) | 0.170 to 0.118                        | 3                 |
  | Architecture Publisher zh `files`   | 0 to 1    | above to notes beside                | (1, 1) to (1, 1) | 0.244 to 0.106                        | 4                 |
  | DDWG en `change`                    | 0 to 2    | beside, notes below, to above        | (3, 0) to (1, 0) | 0.088 to 0.053                        | 3                 |
  | OpenAI Responses proxy en `handoff` | 2 to 2    | beside, notes below, to notes beside | (0, 0) to (0, 0) | 0.137 to 0.151 (now misses two gates) | 4                 |

  Five plates draw differently, each with a trunk; four are set larger and none smaller; one wires better and none
  worse. The gates missed over the 82: the largest blank 45 to 44, the blank band 7 to 8, holes 16 to 16, the centroid
  6 to 6; the mean largest blank 0.1211 to 0.1186. No plate draws two trunks.

- A trunk can move a plate's notes at the same wiring and step. The proxy's `handoff` tries its notes beside the figure
  before below it; without a trunk the figure in the box they leave beside it wires worse than the full one, so they
  stood below; with its trunk it wires (0, 0) at step 2 there, so they stand beside, and the plate misses the blank
  band and holes gates it passed, its largest blank 0.137 to 0.151.
- A trunk at the same wiring and step as the plain wires can be taken: Film Kit's `film`, above its summary, wires
  (1, 0) at step 2 with or without its trunk and passes the blank gate (0.118) only with it, which the ranked plan and
  the summary's place weigh; and in a test fixture, a small work's four relations into one card, the trunk is drawn
  at the same wiring and step in the figure of its box, its largest blank 0.171 to 0.179.
- A trunk chooses no composition. ETHOS's `lanes`, nine parts, wires (1, 0) in tiers at the full width without trunks
  and (0, 5) with them in English, (0, 4) in Chinese (read on the base the Change was written on), which the matrix's
  rule would read as a matrix; the plate is composed without trunks, at step 3 as before. Read the other way, with the
  plan without trunks choosing the composition and every plate in tiers planned with trunks, `lanes` is set at step 0
  in both languages.
- Before the review's answers, on the base the Change was written on, the Change drew every plate as the prototype
  drew it: the digests of all 82 agreed, and again for its final code.

## Compose time

The two trees planned the 82 plates in one batch on dev `0fc6d9db`, one plate after another at nice 15, each tree's
run of a plate beside the other's (`run/rebase3/run/r82b/` in the working material), the host's one-minute load read
as high as 46 during it:

| 82 plates     | The Change before | This Change |
| ------------- | ----------------- | ----------- |
| Wall time     | 357.7 s           | 409.7 s     |
| CPU time      | 377.3 s           | 459.5 s     |
| Layouts drawn | 58,106            | 69,467      |

This Change plans in 1.15 times the wall time of the Change before it. The plates that gain most CPU time are
Architecture Publisher's Chinese `edition`, 6.1 s to 11.8 s, and DDWG's English `practice`, 6.0 s to 11.5 s, neither
drawing a trunk: their trunked attempts add 120 and 168 layouts.

The earlier census, on the base the Change was written on, planned three trees in one batch
(`run/c82f/three.txt`): 298.4 s, 392.9 s and 352.6 s of wall time, 351.1 s, 463.3 s and 420.8 s of CPU time and
54,174, 67,255 and 64,683 layouts for the Change before this one, the prototype and the Change, which planned in 1.18
times the wall time of the Change before it and 0.90 times the prototype's. There the time added lay in the trunked
attempts: of the 97,422 attempts, 16,157, on 46 plates, were for a trunk and took 66 s of the 376 s spent in attempts,
as counted by a load hook that slows them; their placements took 27 s and their layouts 38 s, of which 22 s drew the
2,912 layouts whose trunk the placement split. The plates that gained most CPU time were Architecture Publisher's
Chinese `files`, 7.9 s to 16.7 s, and DDWG's Chinese `checks`, 13.5 s to 17.9 s; a profile of the latter puts 4.1 s
of its 21.9 s in the lattice's exact search and 2.1 s in its pair costs.

Three cuts change no plate; in the earlier census they took the CPU time from the prototype's 463.3 s to 420.8 s, and
DDWG's English `checks` from 13.1 s to 8.0 s, ETHOS's Chinese `lanes` from 9.5 s to 5.6 s. The lattice with trunks
shares the plain lattice's costs for every pair of rows its trunk does not join, and each pair's wires are found once;
the composition is read from the full-width figure alone, the plan with trunks laid out only where it is needed; and
whether a set of rows gives a trunk is read once per set.

A trunked attempt that cannot wire better or set a larger step than a plain one cannot simply be skipped: Film Kit's
`film` takes its trunk at the same wiring and step, by the blank gate in its ranked plan with its summary above, and the
small fixture work by its outline in its box; a trial that skipped such attempts sent `film` back to step 0. Dropping a
split trunk before its channels are routed would save most of the 22 s, but only by replaying the caption's second
layout and the lane's second placement where they could keep the trunk; it is left.

## What was compared

- A trunk from two relations: the first trial took Film Kit's two relations into `Thought takes` and wired them worse.
  Three is the threshold.
- A trunk chosen inside the layout: on DDWG's Chinese `release` the trunked layout replaced the plain one, the plate
  then refused it as drawn outside its field, and the plain figure (1, 3) was lost to one with (3, 0). As a candidate
  beside the plain wires, the plate's own order and refusals choose.
- A trunked layout whose trunk its placement split: it draws the plain wires on a placement costed for a trunk, and
  it won four plates that draw no trunk (ETHOS's `admission` and `proof` in both languages, Film Kit's `acceptance`)
  until it was dropped.
- A trunk choosing the composition: DDWG's English `checks` left its matrix for tiers with three crossings once a trunk
  took the route defects the matrix's rule reads. The rules read the figure without trunks.
- A trunk only where it wires better or sets a larger step than every plain composition: it would undo Film Kit's
  gain, whose trunk wires as the plain rows do at step 2 above its summary and passes the blank gate they miss.
- A trunk counted as one label where a long relation's label channel is chosen, as before the review of 2026-12-01:
  in the census on dev `0fc6d9db` it sets Architecture Publisher's Chinese `files` at step 2 with (1, 0), the long
  relation's label on its branch, rather than at step 1 with (1, 1), but DDWG's English `change` and the proxy's
  `handoff` then draw no trunk (`run/red-review-probe/labels82.jsonl`). A trunk counts one label for each labelled
  branch, so that a long relation's label goes where fewer labels stand than on the trunk's branches.
- A dot at a tee: the house's buses draw none, and a trunk's tees are never crossings.

## What follows for the product, and where it applies

A layout asked for trunks runs, where at least three relations that no bus takes enter one card from one side, those
from its adjacent row, two or more of one status, on one trunk, each label on its own branch, a relation from further
away joining where its corridor reaches the card's channel (`src/layout/placement.mjs`, `channels.mjs`, the channel
solver). A plate lays each set of rows that gives one out with and without it, drops a layout whose trunk its
placement splits, and ranks the trunk after the plain wires of the same rows and channels at the same wiring and step
(`src/poster/plate.mjs`). Where the plan with trunks draws one, the rules that choose a matrix, a radial figure or a
spine read the plan without trunks, and the plate is composed without trunks unless both plans are drawn in tiers
(`src/poster/compose/plates.mjs`). The compositions reference states the rules.

## What is not established

- No person has looked at every plate with a trunk; the census reads the engine's plates. Six plates of the earlier
  census were built and seen at 1600 pixels; none of the census on dev `0fc6d9db` was built.
- Film Kit's `film` takes its larger step on a margin of 0.002 under the blank gate.
- Whether readers take a trunk's branches as separate relations was judged by agents on those six built plates, not
  by people.
- The schematic standards and the KIELER paper were not opened; LikeC4's merging was read second-hand.

## Record

2026-12-01. The diagnosis, the prototype, the censuses, the builds and this page were made by the agent that prototyped
and then implemented the Change, under the holder's briefs; the decisions they rest on are the owner's and the holder's,
as the Change's design records. The working material lies in `build/runtime/work/bus-20261201/`, ignored and local to
one checkout: the diagnosis in `run/diag-*`, the prototype in `tree/` with its census `run/b82d/` and pictures in
`out/`, the Change's census of all three in `run/c82f/` and of its final code in `run/c82g/`, its counts in `run/p82/`
and `run/p82b/`, and its pictures in `out/change/`; after the review's answers, the census of both trees on dev
`0fc6d9db` in `run/rebase3/run/r82b/`.
