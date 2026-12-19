---
subject: architecture-publisher:research-layout-and-routing
role: research
state: active
relations:
  governed_by: ../product-contract.md
---

# Laying out a column figure and routing its wires

A research page. It records the problem a drawn view's layout and routing has to solve, why the engine's own attempt
kept failing, what the established systems do, what the algorithms and the evidence on reading say, and the strategy
the owner chose on 2026-12-15 after several days of patch-by-patch work failed to reach a readable sheet.

## 1. The problem

**Input.** One view: 8–12 cards, each a fixed box the style's type step sizes (288×90 px at the plate's own step), 10–15
directed relations, and optionally a package boundary that marks cards inside and outside it. The field is the page
less its margins: 1600×900 px.

**Output.** A position for every card; for every relation an orthogonal polyline from a port on its source card's edge
to a port on its target card's edge; a place for each relation's label (a circled number, or words) on its own run.

**Hard constraints**, each set by the owner and not negotiable by the engine:

1. A wire's end stands on a card's edge; where a side carries n wires they stand at its n+1 equal parts, one at the
   middle (owner, 2026-12-13).
2. A dashed boundary is drawn only where the view holds both inside and outside cards, and no wire between two inside
   cards leaves it (owner, 2026-12-13).
3. Cards and wires fill the field; a label stands by its own wire and is never broken inside a word (owner, 2026-12-13).
4. No hand-written coordinate: every number is declared once in `src/house.json` and every position is computed (owner,
   standing).

**Objective**, in the order the evidence supports: crossings first, then continuity (few turns, no run that climbs past
its target and comes back), then length, then clearance from cards, then port balance, then alignment. Purchase's
studies hold crossings to be the dominant impediment to reading a graph, and Ware et al. (2002) put continuity and
crossings first after path length; both are cited in `figure-language.md`'s line about reading a drawn figure.

**Acceptance.** On the ten ETHOS Chinese views: at most 2 crossings a figure (5 on the one view whose hub fans out six
relations), no run along a card's edge, ports at their equal parts, no inside wire out of the boundary, every figure
inside 1600×900, and a build no slower than twice today's.

## 2. Why the engine's own layout and routing kept failing

The record of the failed attempts is in this page's sibling `trunks.md` and in the session that made them. The failures
are structural, not tuning:

- **The column count was an assumption.** `columnsOf` fixes 3–4 columns from `viewRows`, then packs the cards into
  them. The number of layers a graph asks for is a property of the graph (longest path, or network simplex), not of the
  sheet; a view whose chain is six deep had its layers folded into one column, and a folded layer becomes a wire that
  climbs past its card and comes back.
- **Crossing reduction was local.** One candidate order per grouping, improved by swapping neighbours in place. The
  established systems generate several whole candidates and **route every one of them**, then rank by the crossings the
  router actually produced.
- **Routing was a set of rules, not a search.** Straight, one-turn, Z and by-row shapes, each with its own guards, plus
  exceptions layered on exceptions. A search over a visibility grid with one cost function (length + turns + crossings)
  is both smaller and better.
- **The side a wire leaves by was a direction test.** It took the side facing the other card, falling back to the flow's
  side; capacity, length and crossings never entered. yFiles prices port candidates; archify tries all sixteen side
  pairs.
- **The numbers it optimised were its own approximations.** The rank cost counted `routeDefects` that a reader does not
  see and missed crossings that a reader does (a wire along a card's edge was 30 of 124 ends before this was found).

## 3. What the established systems do

Measured on the same three views (proof, peers, surfaces: 10 cards each, 15/12/13 relations), with one crossing
counter — orthogonal segments of different relations that meet strictly — and cards at their drawn size:

| Layout                                          | proof | peers | surfaces | Note                                |
| ----------------------------------------------- | ----- | ----- | -------- | ----------------------------------- |
| this engine, columns                            | 9     | 4     | 7        | 31 over the ten ETHOS Chinese views |
| Graphviz 16.1.2, `splines=ortho`, top to bottom | 2     | 1     | 13       | no ports, no edge labels            |
| Graphviz 16.1.2, `splines=ortho`, left to right | 1     | 1     | 10       | as above                            |
| ELK layered, orthogonal, downward               | 2     | 0     | 10       | 1125×804, 1318×666, 1872×580 px     |
| ELK layered, orthogonal, rightward              | 2     | 0     | 10       | 1992×419, 1656×493, 1372×684 px     |

**ELK layered** (Sugiyama 1981; Gansner et al. 1993; Brandes–Köpf 2001) runs cycle breaking, layering by network
simplex, crossing minimisation by layer sweep plus two-sided greedy switch, node placement by Brandes–Köpf, and
orthogonal routing in the gaps between layers, where several edges leaving one port share a run (Sander, GD'03). Its
JS port `elkjs` 0.12.2 is EPL-2.0 OR GPL-3.0-or-later, 8.2 MB unpacked, `elk.bundled.js` 1.65 MB, asynchronous
(`layout()` returns a promise; the bundled worker is a `setTimeout` shim). **Its free port constraint uses only the west
and east sides** — inputs to the left, outputs to the right; a north or south port must be stated as `FIXED_SIDE` with
`port.side`, which inserts dummy nodes. So ELK does not by itself choose among four sides. Its orthogonal router handles
east–west connections between adjacent layers only; a north or south port is unsupported there, and edge labels are a
layered-layout feature, not part of that generator (read in the Rust port, `p5edges.rs`, and in ELK's own docs).

**libavoid** (Wybrow, Marriott, Stuckey, GD'09) routes orthogonal connectors among shapes whose positions are fixed: an
orthogonal visibility graph, A* over (node, entry direction) minimising bends then length, then nudging that pushes
parallel segments apart without introducing crossings. **It does not optimise crossings globally**: the Würzburg
pipeline paper says so plainly and adds a post-pass so every pair crosses at most once (arXiv:2309.01671). Its JS port
`libavoid-js` 0.5.0 is LGPL-2.1-or-later, WASM, 0.98 MB; draw.io and JointJS use it. It does not place cards, and its
crossing penalty is documented as experimental.

**Topology-shape-metrics** (Tamassia 1987) minimises bends exactly by a min-cost flow after planarisation, but needs a
planar embedding, degree at most 4, and has no JS implementation that is both maintained and permissively licensed
(yFiles is commercial; ogdfjs last shipped 2021 and wraps GPL code). Choosing the embedding that minimises bends without
one is NP-hard (Garg & Tamassia 2001), and exact orthogonal compaction is NP-complete (Patrignani, WADS'99).

**yFiles** is the only established system documented to choose an edge's side by cost: each anchor is a candidate with
an edge, a cost and a capacity, and `PortSides.ANY` opens all four. Its docs publish the knobs (`crossingCost`, per-label
crossing cost factors, bend costs) but not their defaults.

**Archify**, the installed skill whose diagrams are the closest to what this product draws, does this (read from
`renderers/architecture/`, files cited by line in the session that read them):

- placement: Sugiyama-like layers (longest path, heaviest path as a spine), one barycentric pass inside a column, then a
  generate-and-test search over whole placements in which **every candidate is routed afresh** and ranked by crossings,
  bends, length and area, within a budget of 12 re-routes;
- sides: **all sixteen pairs** tried, ordered by how far they depart from the facing side;
- ports on a side: sorted by the other end's coordinate, then centred and spread, at least 14–22 px apart;
- routing: cheap shapes first (straight, Z, L, stepped parallel channels), any shape that would cross an unrouted
  relation rejected outright, then a sparse-grid Dijkstra that cannot reverse and charges 48 a turn;
- one cost per route: length + 48 a bend + 160 a crossing; shortest edges routed first;
- repair: re-route one edge at a time against the rest fixed, swap port slots where elbows cross, push parallel runs
  22 px apart, move a hub card when that removes crossings.

## 4. What the algorithms and the evidence say

Four lines were researched from primary sources on 2026-12-15, and three were measured on this engine's own figures.
The results change the strategy of section 5 in one decisive way: **orderings are not where the crossings are.**

**Exact crossing minimisation.** Two-layer crossing minimisation is NP-hard (Eades & Wormald, _Algorithmica_ 11, 1994).
The standard ILP (Jünger & Mutzel, GD'95 / _JGAA_ 1(1), 1997) solves sparse instances exactly where the smaller layer
holds ≤15 vertices; freedom of layering is only ever gained heuristically (Chimani et al., _ACM JEA_ 15, 2010, reports
~50% fewer crossings against layer-based methods). At our size a HiGHS WASM ILP over orderings (MIT, 25 boxes / 35
edges) solves in 53–77 ms, init included. **Measured on the engine's own layering**, a dynamic program over layer
permutations — exact for fixed layering, and available without any solver — reaches **0 crossings on all ten views**
under the engine's own crossing metric. The layer orders the engine chooses are therefore not the bottleneck.

**Where the 31 crossings stand** (every drawn crossing classified by its x against the card columns): 14 in the corridor
between columns 0 and 1, 16 in the corridor between columns 1 and 2, 1 inside a column, none in a page margin. Two
mechanisms account for them:

- **Lane order in a one-sided corridor.** Where several wires enter their targets from the same corridor, the lane each
  takes must follow the _far_ end's height, not the near end's: the wire turning highest takes the lane farthest from
  the column it returns to. The router orders lanes by the exit height, which is nearly the same for all of them, so in
  `surfaces` the three wires from `operation-catalog` to `status`/`planning`/`publication` cross each other three
  times for that reason alone.
- **Backward wires.** A wire that runs against the columns (e.g. `planning → paradigm`, right column to left) descends
  through a corridor and crosses every forward wire whose horizontal run spans it. Where it descends, and whether it
  goes around the outside, is a routing decision the current rules never price.

**Does a better router fix it?** libavoid-js was run on `surfaces` with the engine's own cards and its own port points:
crossings 12 at penalty 0, 7 at penalty 200, 6 at penalty 1000 (20 bends, length 8975 px) — against the engine's 7. So
a general router at equal ports is worth one or two crossings; the rest are held in place by the ports and lanes it is
handed.

**What the reading evidence orders.** Purchase (GD'97; _JGAA_ 1997): crossings are by far the most important aesthetic,
bends and symmetry less, grid alignment not significant. Ware, Purchase, Colpoys & McGill (2002): after path length,
continuity and crossings dominate. Huang & Huang (2010): crossings and crossing angle together explain 33% of the
variance in four usability measures, and a right-angled crossing — which orthogonal wires always make — is the cheapest
kind. Labels are a correctness constraint (Imhof's cartographic rules: close to the object, not confused with a
neighbour, not covering other symbols), not a weighted term. Junction conventions (IEC 60617, IEEE 315): a solid dot
means connection, a bare crossing means none; the no-four-way rule exists so the dot's meaning stays unambiguous. No
published experiment compares dots with hops, or measures the cost of parallel proximity; the drafting minimum is a
line width's multiple, ~0.7 mm.

**Global optimisation of the whole drawing** — layering, ordering, compaction, labels in one MIP (Klau & Mutzel IPCO'99;
Nöllenburg & Wolff, TVCGA 2011) — is feasible at this size but single-purpose and unproved beyond small instances; the
published evidence supports spending exactness on crossings, not on area or compaction.

## 5. The strategy

The established pipeline — layering, ordering, coordinate assignment, orthogonal routing — stays, and exactness is spent
only where the measured crossings live: **routing and ports**.

1. **Corridor lanes by the far end.** Within each corridor, order the lanes by the height of the far end each wire
   reaches, and price the height at which a wire traverses a corridor by the crossings that height costs. This is the
   measured three-of-seven on `surfaces`, and the same mechanism is behind most of `proof`'s and `runtime`'s crossings.
   Acceptance: the ten ETHOS Chinese views drop from 31 crossings to 15 or fewer, with no increase in route defects and
   no new run along a card's edge.
2. **Sides priced with the corridor in view.** The priced side choice in the tree (`pairsOf`, capacity per side) gains
   the crossings each candidate side forces in the corridor it opens onto, so a side is not chosen ahead of the route it
   will cost. Acceptance: crossings fall again, and no side crowds past its capacity.
3. **Routing by search, if the first two leave a gap.** Only where steps 1–2 leave a figure above its acceptance, replace
   the rule-based route shapes with a visibility-graph search carrying length, bends and a crossing penalty, plus the
   "any two wires cross at most once" post-pass. libavoid-js (LGPL-2.1, WASM, mature) measures equal to a custom router at
   equal ports, so this step is judged by the remaining crossings it removes, not by its pedigree; and a dependency
   entering the shipped CLI needs the licence decision recorded before it lands.

**What does not change:** the four hard constraints, the tokens, the rings, the boundary, the label rules, and the
"no hand-written coordinate" rule — `house.json` keeps declaring the weights.

**Withdrawn:** the earlier step ①, taking the layers and order from ELK. The exact DP showed the engine's own orderings
already reach 0 crossings on its metric, ELK's coordinates obey its own placement rules rather than this sheet's, and its
orthogonal router cannot take north/south ports. `elkjs` is removed from `package.json`; the probe that measured it is
recorded above.

## 6. What was surveyed before anything was written

`tool-survey "layered graph layout and orthogonal edge routing for box diagrams"`, on 2026-12-15, before the first
line of the new module:

- **Deployed Skills and the Skills library/market**: nothing covers graph layout or edge routing. `diagram-design` authors
  diagrams as HTML and Mermaid; `archify` has its own pipeline (read in section 3) but is a renderer for its own JSON,
  not a layout library this product can call.
- **Agent-native CLI catalogue**: the image and graphics entries (`inkscape`, `cloudcompare`, `nsight-graphics`, …) are
  for pictures and point clouds. `graphify` and `understand-anything-viewer` draw code-structure graphs for browsing,
  without sized boxes, ports or a shelf of rules for a drafting sheet.
- **Installed tools**: Graphviz `dot` 16.1.2 is present and was measured (table above); its `splines=ortho` mode handles
  neither ports nor edge labels, so it can order a view but cannot draw one.
- **Conclusion**: the piece wanted — layering, crossing minimisation and orthogonal routing as a library — exists only as
  a library. ELK's and libavoid's were both measured; the evidence keeps the drawing here and takes ideas, not code.

## 7. Unproved

- Whether lane order and traverse heights alone reach 15 crossings on the ten views: measured on one view's mechanism,
  not yet on all ten.
- The weight of a crossing against a bend or a detour when choosing a traverse height: Purchase ranks them but no
  published ratio exists; the choice needs the engine's own A/B.
- Whether libavoid-js, given free sides rather than fixed ports, would beat a corrected in-engine router; the probe
  held the ports fixed.
- Costs and licences of a solver on the build path (HiGHS WASM is MIT and 20–30 ms to init; unused while the exact DP is
  enough).
- Whether EPL-2.0 or LGPL-2.1 dependencies satisfy the repository's distribution rules: no decision recorded.

## 8. The side pair and the placement decide each other (measured 2026-12-15, after §5 was written)

§5 step 2 prices a wire's side pair inside `wireColumns` before any lane stands: each pair is tried, the route it would
take is counted, and the cheaper pair is kept. A first experiment held that placement fixed and forced every alternative
pair of each relation in turn — and every alternative drew worse (on `surfaces`, ten or nine crossings against the
champion's seven). The price was right; the placement was the trap. A pairing and a placement cost little apart and
much together, and the search over columns had settled its placement before any pair could see a corridor.

**The mechanism now in the engine.** After the step's plain search finds its champion, each round holds one relation's
side pair to each pair its own figure priced, runs the whole step search again under that pin (every limit, every
grouping — not only the champion's own start order), and keeps a pinned figure only where the house's rank is strictly
cheaper. The rounds stop when no pin draws a cheaper figure; the budget is `COLUMNS.search` (`rounds: 3`,
`trials: 12`) in the engine, declared once. Two narrower versions were measured first and both failed to find the wins:
restarting from the champion's own start order (every alternative was refused by the gates), and restarting within the
champion's own limit (`runtime`'s one-crossing figure lives at limit 3 while its champion stood at limit 6).

**A gate inside `rank` had to go.** The tuple `rank` returned carried `offRows ? 1 : 0` before the cost — a
lexicographic gate contradicting the comment three lines above it ("standing on shared rows is one term of that cost,
not a gate before it"). Under it, every pinned figure standing off the shared rows lost to a figure on the rows even
when it crossed once instead of six: `runtime`'s best pinned figure cost 4.15 against the champion's 13.40 and was
rejected on the gate alone. The gate existed only in the uncommitted working tree. Removed; `offRows` stays a cost
term at weight 1 (`house.json`).

**Measured on the ten ETHOS Chinese views** (`measureLayout` crossings, wall time summed):

| state                           | crossings | per view                                                                 | wall   |
| ------------------------------- | --------- | ------------------------------------------------------------------------ | ------ |
| before this day's work          | 31        | proof 9, surfaces 7, runtime 6, peers 4, lanes 2, admission 1, commits 1 | ~26 s  |
| gate removed, plain search      | 20        | proof 5, peers 4, runtime 3, surfaces 3, lanes 2, commits 2, admission 1 | ~84 s  |
| gate removed, side re-search on | 14        | proof 1, runtime 3, surfaces 3, admission 2, lanes 2, peers 2, commits 1 | ~260 s |

The acceptance of §5 step 1 — 15 crossings or fewer — is reached by step 2's mechanism, before the corridor lanes of
step 1 are built. What the re-search buys with its time is placement diversity, not side pricing alone.

**One trade the rank makes, recorded not hidden.** `admission` moved from one crossing to two: the pinned figure cleared
two `route_wires_close` defects and two bends, and at the declared weights (crossing 1, route 1, bend 0.25) that is
1.50 cheaper. On `runtime` the converse nearly won: a one-crossing pinned figure lost by 0.12 to the three-crossing
clean one, because it added an alongside run and nine bends. Both outcomes follow the declared weights; if the owner
wants crossings priced above near-parallel runs, the change belongs in `house.json`, not in the search.

## 9. What one card's side can carry, and the rule that had to give (measured 2026-12-15)

The owner's drawing rules (his words, verbatim, still in force): a wire lies on the side of its card that faces the
other card and takes its port on that side's n+1 division; the dashed boundary needs both inner and outer cards and
no wire across it; the cards and wires fill the page, and a label sits on its own wire, unbroken. Four findings from
making `surfaces` draw the owner's own layout (columns `cli | planning… | paradigm`, `mcp-server` right) now stand as
mechanisms in `wire-columns.mjs` and `measure.mjs`:

1. **A side's capacity follows from `ROUTE.parallel`.** At n+1 division a side of length L places n wires at pitch
   L/(n+1), and every port needs `ROUTE.parallel` (24) of the side to itself, so a side carries at most
   `floor(L/ROUTE.parallel) − 1` wires: a 90 px side carries 2, a 288 px side 11. A fan that asks more than its side
   carries must spill to another side or the wire is misplaceable from the start.
2. **The fan is the unit of side choice.** Wires of one card that head the same way leave and enter on one side
   together; choosing sides wire by wire produced ports of one fan on opposite sides and the crossings that follow.
3. **Top and bottom are reachable only through a corridor.** A wire leaves by the top or bottom only where the strip
   between that edge and its row is clear of every card that overlaps the card's x-span; where a card stands in that
   strip, the side's port would open into a card, and the wire must use a level side or climb a gap instead.
4. **The row a cross wire stands at is a window, not a choice.** Where the wanted row falls outside the card bands,
   the row must lie between the source (or target) card and its nearest stacked neighbour, `ROUTE.join + 1` clear of
   it; where that window meets no free band the wire climbs a gap rather than squeeze past the stack. `spanOf` must
   measure the cross run by the face it enters — a run into a card's left edge ends at `target.x`, one into its
   right edge at `target.x + width` — and only an entry by top or bottom spans the target's whole width; measured as
   spanning the column, it closed windows that stand in open gaps.

**The rule that had to give, and how little of it.** Rule ①'s n+1 division and the measure's
`route_wires_alongside` (two wires 30 apart that overlap over more than 96 are a defect) cannot both hold on one
card's side: a 90 px side with two wires places them 30 apart. The first answer excused every two wires that share a
card from the spacing rules wherever they ran. That was too wide: it silenced defects away from the card, and the
crowd figure of `tests/poster-radial-plate.test.mjs` lost the route defects its composition rule reads. What rule ①
forces is narrower, and the measure excuses exactly that: **two stretches that stand on one side of one card are that
side's ports** (`ports` in `routeDefects`) and are not measured against each other; the same two wires laid
alongside anywhere else are read as any two are. `fan` keeps the meaning it had.

**No port at a corner.** A top or foot that carries an upright (a wire within one column, whose x both its cards must
give it) set its other wires as near their wants as fitted, which is 6 px off the corner for a wire heading into the
gap. They now share the room the upright leaves as a whole edge is shared: at the even parts between the upright, or
the corner, on either hand. The move showed what the corner had hidden: the wire then runs along its own card's top
for 72 px, which `measureSheet` counts as outline; 6 px long, it had passed unseen. Rule 1 of
`tests/drawing-sheet-rules.test.mjs` now reads every top and foot port a wire's room off the corners.

**Rows are searched, not only given.** A column with fewer cards than the sheet has rows stood them where the threads
put them. `settled` slides each card of the step's cheapest figures (`COLUMNS.search.settled`) to every other row
of its column and keeps a slide that draws a cheaper sheet; `onRows` takes the rows held and returns the grid it
set. On `surfaces` this stands `operation-catalog` on the third row and `mcp-server` on the fifth: 15 bends for
16, and two more wires straight.

**A wire that turns back is priced.** The router's own exchange (`settleOrders`) counted a run past its end and back
as a fault and the rank did not, so a search strong enough drew figures of fewer bends whose wires ran round the
sheet. `measureSheet` counts them (`returns`) and `rank` prices each as a route defect; `turnsBack` has one
definition, in `measure.mjs`.

**Why the owner's arrangement was out of reach.** At its widest reading the view's rows are `cli` | `mcp-server`,
`operation-catalog` | the six modules | `paradigm`: the layering every layered tool takes, and ten crossings
between the second row and the third (K2,5 drawn between two layers). The owner's arrangement is one move from the
grouping that stacks the first row over the second: `mcp-server` out of the column `cli`, `mcp-server`,
`operation-catalog` and over to `paradigm`'s. Two rules of the search kept it out. Only the most columns that
drew a figure were searched, so that grouping was never a start; and the grouping itself is refused (its wires cannot
be laid), and a refused start was dropped with its neighbours unseen. Both are changed: the search draws the widest
count that draws and every grouping one column narrower, and a start that cannot be drawn is replaced by the cheapest
figure one move from it (`moved`). The owner's arrangement is now the engine's own, by construction and not by the
path a search happens to take.

**Withdrawn: the two-part exchange.** Earlier the same day `moved` was given a swap of two parts between columns,
which found the arrangement once. It is withdrawn: it reached the figure by the luck of its path (after the measure
changed, the same search no longer drew it), it scattered one row's cards over three columns to save bends, and it
cost 3.6 times the draws of a round.

**The side pin, restored and bounded.** `columns.mjs` prices side-pair exchanges (§8) by drawing a figure with one
relation's pair held, but `wireColumns` accepted the `forced` map and never read it. `forced` is now applied
after the fan assignment and before the pairs go out, and the side counts follow it. A pair is held for the lines it
clears, so only a wire that crosses another, or that a route defect names, is tried (`measureLayout` returns the
relations that cross, `crossed`); a figure with neither runs no held search. A second bound was tried and withdrawn:
searching again only the groupings the cheapest 8, 16 or 32 figures were reached from took 295 s for the ten views
where the whole search takes 925 s, and drew `lanes` at 4 crossings for 2 and `proof` at 16 bends for 10. The
figure a held pair wins with comes from a grouping that ranked lower, so each trial runs the whole search.

**Time.** A profile of one view put 38% of the run in `settleOrders`, which priced every exchange of two wires by
the whole sheet. It now prices only what the two wires take part in, which is all the exchange can change; the
decisions are the same.

**Measured** (ten ETHOS Chinese views, 2026-12-15 evening, one process at nice 10; crossings, route defects, bends):
`status` 0, 0, 18; `intent` 0, 0, 11; `proof` 2, 0, 10; `admission` 0, 0, 12; `lanes` 2, 0, 10; `commits` 1, 0, 8;
`peers` 1, 0, 11; `structure` 0, 0, 7; `runtime` 1, 0, 9; `surfaces` 0, 0, 15. In all: 7 crossings, no route
defect, 925 s, of which `proof` took 409 s and `lanes` 170 s in their held searches. The acceptance of §1 asks
for a build no slower than twice the 26 s the ten views took when it was written; the search does not meet it, and
that is open.

## 10. What the search costs, and what is still open (measured 2026-12-15, night)

**The sheet's scale was chosen by a whole search.** `plateScaleOf` asks, at each scale a plate offers, only which
type step draws a figure, and it asked `columnsPlate`, which ran the whole search to answer. On two hubs joined to
one row of five (`tests/columns-two-hubs.test.mjs`) the scale cost 82 s and 28,637 drawings where the figure itself
cost 1.7 s and 616. `columnsStepOf` now answers from the first figure any grouping draws, taken from the same
groupings in the same order as the search, and `tests/drawing-sheet-rules.test.mjs` holds that the step it names is
the step the figure is drawn at.

**A figure is drawn once.** The search asks for one figure from many starts: `commits` asked for 8,973 drawings of
which 4,645 were distinct, `peers` 9,443 and 5,219, `surfaces` 4,002 and 3,321, `structure` 2,346 and 1,689. A
drawing is now kept by its columns, the rows held and the side pairs that move a wire of it. A held pair moves
nothing where the figure drawn without it already gave that wire the pair, or where the wire stands on a trunk, which
no pair moves (`pinnable`); the figure already drawn is then the answer, and a held run draws again only the figures
its pair changes.

**The exchange prices what it kept.** `settleOrders` keeps each wire's stretches instead of making them again for
every price. Skipping a pair of wires that each meet nothing was tried as well: it is exact, since the cost is never
under nothing, and the search of `commits` took 12.7 s of CPU with it and without, so it is not kept.

**The port excuse is the drawing sheet's.** §9's excuse (two stretches on one side of one card are that side's ports)
was applied to every layout, the grid of tiers included, where no rule divides a side evenly. `measureLayout` takes
`evenSides` and only the column figure sets it; the grid is read as it was.

**Three regressions the tests of 2026-12-13 found.** A path's record had lost its colour, so a joint's dot was drawn
with no fill; the boundary's name read its left edge after a wire had widened the region and stood left of its
cards; and the count of line weights in `tests/poster-spine-plate.test.mjs` had not followed the implied line
(`docs/reference/lines.md`). All three are corrected, and the four files over 500 effective lines are split by the
step each part performs (`wire-columns/`, `columns/`, `plates/`, `measure/`), each original file staying the entry
its callers import.

**What the whole suite then found.** Run under one host ticket on 2026-12-16, the suite failed seven more tests for
the same days' work, none of them among the tests that work had run: a stroked run reported the points its rounded
corners are drawn through beside its corners; a joint two wires share was drawn twice; the line table held the
implied row as tested by a work and its tests held two levels of weight; the rank's weights had no registered
reader; and the pinned bytes of the small works and of the bank's plates had moved with the labels, the boundary and
the joint's dot. With these repaired the suite passes: 1007 tests of 1007.

**Tried and withdrawn: reading closeness between one side's ports.** Narrowing the excuse so that two ports of one
side nearer than a wire's room still count left every champion's own measure unchanged and changed three
champions all the same (`commits` 8 bends to 9, `peers` 1 crossing and 11 bends to 1 route defect and 13 bends,
`intent` 11 bends to 9): the search climbs through figures the narrower rule prices differently and arrives
elsewhere. One better, two worse, so it is withdrawn; what it shows is that the search's result follows its path.

**Measured** (one process a view at nice 15, each with 10 to 12 s of loading; the host's load between 18 and 31).
Before, at the commit that holds §9, and after:

| View        | Before (s) | After (s) |
| ----------- | ---------- | --------- |
| `structure` | 14         | 13        |
| `commits`   | 29         | 24        |
| `peers`     | 25         | 19        |
| `surfaces`  | 35         | 18        |
| `intent`    | 18         | 15        |
| `admission` | 24         | 19        |
| `runtime`   | 36         | 22        |
| `status`    | 113        | 53        |
| `lanes`     | 182        | 66        |
| `proof`     | 466        | 189       |
| All ten     | 942        | 438       |

Every view draws the same figure before and after, compared as full-precision coordinates. The file
`tests/drawing-sheet-rules.test.mjs` runs in 20 s for 642 s.

**Still open.**

1. **Time.** §1 asks for ten views in 52 s. What is left is the search's own shape: a held trial is a whole search, up
   to twelve a step (`COLUMNS.search.trials`), and `moved` is about half of one search. The bounds tried in §9 changed
   champions; what stays exact is the cost of one drawing.
2. **The weights** (`rank.crossing` 1, `rank.bend` 0.25 in `house.json`): a figure of one crossing and ten bends
   outranks one of no crossing and fifteen bends. The numbers are the owner's.
3. **The router's clearance from a card.** As of 2026-12-15, `clearBands` kept a run `ROUTE.outline + 1` (13) from a
   card it passes, and the measure read a run as a card's edge only when nearer than `ROUTE.outline` (12): a run could
   follow a card's edge 13 off for the card's whole width unpriced. One figure the search drew ran 768 px so. Keeping
   `ROUTE.parallel` (24) from a card in the router alone was measured on nine views: `status`, `peers` and `intent`
   lose 3, 3 and 2 bends, five draw the same figure, and `lanes` goes from 2 crossings and 10 bends to 4 and 14
   (`proof` was not measured). Preferring that room, and taking less only where no such track is free, was measured on
   the same nine: `peers` loses its crossing and two bends, `intent` two bends and `status` three, `commits` gains a
   crossing, and `lanes` gives a crossing for six bends. Neither was taken. Closed on 2026-12-16 by changing the measure
   as well as the router, so the search prices the run (§12).
4. **Two definitions of a fault.** The exchange counts a crossing, a wire that ends on another, two runs on one line,
   two nearer than a wire's room, a run along a card and a wire that turns back. It does not know
   `route_wires_alongside` or a hook, which the rank prices, so an exchange may be kept that the rank prices dearer.
   Measured on four views by drawing every figure of the search traded and untraded: the rank prices the traded figure
   dearer in 0.8% to 4.7% of the figures both draw (8 of 1,047 on `commits`, 56 of 1,185 on `structure`) and cheaper
   in 36% to 84%, and what the trades save is 34 to 340 times what they lose.
5. **A card moved to another column stands at its foot.** `moved` appends, and an arrangement that needs the card
   above the column's own is reached only from a start that already has it so. Trying the head as well as the foot was
   measured on seven views: `commits` loses its crossing and `intent` two bends, `admission` gains a crossing and two
   bends, `runtime` gains three bends, and `peers` takes 89 s for 19. It is not taken: a wider neighbourhood on a
   greedy climb moves where the climb ends, for better and for worse.
6. **A lone wire and a pair do not line up.** Rule 1 sets one wire at its side's middle and two at its thirds, so a
   wire that leaves a side alone and enters a side it shares jogs by the difference (12 to 15 px on `surfaces`).
   Drawing it straight changes rule 1, which is the owner's.
7. **The implied line has no reading.** A relation other relations already lead to is drawn at half weight by the
   owner's ruling of 2026-12-14. Since 2026-12-16 the key of a plate and the key of the booklet hold its sample
   where a figure draws one, a line at its own weight named in the reader's language; the table still marks its row
   untested, and `docs/reference/lines.md` says what the trials' limit makes of it.

## 11. Fewer turns, larger type, and one line two names (measured 2026-12-16, after the owner read the ten sheets)

The owner read the ten built sheets and named three faults: wires that cross where they need not (`01-status`'s R1,
R3 and R14), runs with needless bends and small jogs, and text and marks small enough to leave the sheet blank; and
the key's C1 and R1 stood at different centres and sizes. Each is answered at its cause.

**A probe must bind the checkout.** Read without the ETHOS checkout bound, a probe draws different figures from the
build: the build binds `sources`, sets the strip's length and draws cited-file counts, so the search picks other
figures. Every number below is from a probe passed the checkout as `build.zsh` passes it (`PORT_REPO`,
`PROBE_REPO`); a probe whose numbers were read unbound was withdrawn and all of them re-measured.

**The side a wire enters by is the one that turns least.** `takeSides` (wire-columns/sides.mjs) priced the entry
side as "the side facing the source" and offered a top or a foot only when the side overflowed. A wire whose row lay
over its target therefore stepped down in the gap beside it: three turns where the foot facing the track takes two.
Each end now takes the side whose turns to the row are fewest (`turnsAt`), a top or a foot only through a clear
corridor, and each side only as many wires as it has room for (`roomOf`).

**A crossing two wires share is traded in both places at once.** Two wires that leave one card's side and cross each
other where their tracks separate need both the port order and the track order changed; neither pays alone. The
exchange (`settleOrders`, wire-columns/exchange.mjs) tries both together, trades the tracks of one band between the
rows of cards, and draws straight a wire that steps aside between two runs along one direction (`straighten`: its
port moves level with the run it steps to, if it keeps a wire's room off the side's corners and the drawing costs no
more).

**Two wires laid on one line are one line.** `measureFree` now counts `shared`: pairs of wires whose level runs
overlap on one line beyond a point. The layout measure excuses such a run when two relations meet at a card (a bus,
each wire followed through it), so the count is of the drawing's own, and `rank` prices it at 1 like a crossing.
A card's two wires may cross only where every side either of them could move to stands at its room; wherever a side
has room, the crossing is theirs to undo (rule 6 of `tests/drawing-sheet-rules.test.mjs`, stated with `roomOf`).
Measured on the self model's `layout` view: the shared run and two sibling crossings before the price, one sibling
crossing after, and that one is forced (the card's right side holds two wires and its top is blocked).

**The type is the largest the sheets carry without a new fault.** Steps print at 12, 13.33, 16 and 18.67 pt; the
prototype sets 12. The new code at 12 pt, at 13.33 pt (`cardType` 13) and at 16 pt, on the same ten views
(crossings / route defects / bends / jogs):

| View        | 12 pt, before  | 12 pt, new code | 13.33 pt, before the shared-run price | 13.33 pt, committed | 13.33 pt, settled sides | 16 pt          |
| ----------- | -------------- | --------------- | ------------------------------------- | ------------------- | ----------------------- | -------------- |
| `status`    | 1 / 0 / 12 / 1 | 0 / 0 / 8 / 0   | 0 / 0 / 8 / 0                         | 0 / 0 / 8 / 0       | 0 / 0 / 8 / 0           | 0 / 0 / 8 / 0  |
| `intent`    | 0 / 0 / 7 / 0  | 0 / 0 / 4 / 0   | 0 / 0 / 5 / 0                         | 0 / 0 / 5 / 0       | 0 / 0 / 5 / 0           | 0 / 0 / 5 / 0  |
| `proof`     | 2 / 0 / 10 / 1 | not measured    | 2 / 0 / 10 / 0                        | 2 / 0 / 10 / 0      | 2 / 0 / 10 / 0          | 2 / 0 / 13 / 0 |
| `admission` | 0 / 0 / 12 / 1 | 0 / 0 / 12 / 0  | 1 / 0 / 8 / 0                         | 1 / 0 / 8 / 0       | 1 / 0 / 8 / 0           | 0 / 0 / 12 / 0 |
| `lanes`     | 2 / 0 / 10 / 0 | 1 / 0 / 13 / 0  | 2 / 0 / 9 / 0                         | 2 / 1 / 9 / 0       | 1 / 0 / 13 / 0          | 1 / 0 / 12 / 0 |
| `commits`   | 1 / 0 / 9 / 0  | 1 / 0 / 10 / 0  | 0 / 0 / 4 / 0                         | 0 / 0 / 4 / 0       | 0 / 0 / 4 / 0           | 1 / 0 / 8 / 0  |
| `peers`     | 0 / 0 / 15 / 1 | 1 / 0 / 6 / 0   | 1 / 0 / 7 / 0                         | 1 / 0 / 7 / 0       | 1 / 0 / 7 / 0           | 3 / 0 / 12 / 1 |
| `structure` | 0 / 0 / 4 / 0  | 0 / 0 / 5 / 0   | 0 / 0 / 4 / 0                         | 0 / 0 / 7 / 0       | 0 / 0 / 7 / 0           | 0 / 0 / 4 / 0  |
| `runtime`   | 1 / 1 / 11 / 3 | 1 / 0 / 7 / 0   | 1 / 0 / 7 / 0                         | 1 / 0 / 4 / 0       | 1 / 0 / 4 / 0           | 1 / 0 / 4 / 0  |
| `surfaces`  | 0 / 0 / 15 / 1 | 0 / 1 / 12 / 0  | 0 / 1 / 12 / 0                        | 1 / 0 / 13 / 0      | 0 / 1 / 12 / 0          | 0 / 0 / 12 / 0 |

Totals: 7 crossings, 105 bends and 8 jogs before; 7 crossings, 74 bends and no jog at 13.33 pt before the
shared-run price; 8 crossings, 75 bends, one route defect and no jog at 13.33 pt as committed; 8 crossings, 90 bends
and one jog at 16 pt. No view draws two wires on one line at 13.33 pt as committed; `lanes` does at 16 pt. The type
rises 11% at 13.33 pt and 33% at 16 pt. 13.33 pt is chosen: a third fewer bends than the owner saw, no jog, no
shared run, and the largest type the sheets carry without a new fault; 16 pt is one token away. The shared-run price
costs one crossing and one bend: it forced `surfaces`' collinear pair apart, which put one crossing there, and
`lanes` gained one route defect at the same time. That defect is an in-line gap the price does not see: two vertical
wires end on one x, 40 px apart (`operation-catalog-lease` downward at 1448 from 372 to 421, `work-lane-git-effects`
downward at 1448 from 148 to 332), and a reader sees one line with a break in it.

**A larger type does not shrink the blank.** The mean share of the plate's field left empty is 9.43% at 12 pt, 9.48%
at 13.33 pt and 10.1% at 16 pt: the blank is the margin around the cards and the gaps between them, not inside them,
so the type grew and the blank did not close. Smaller blank needs the field's own margins, which the prototype sets.

**The key stands on one axis.** C1 and R1 were each set flush left at their own widths (17 and 21 pt), their centres
two points apart and their heights 11 and 21 pt. Every specimen now stands centred in one column as wide as the
widest of them (`relationWidth` 24), the plaque and the ring both 24 pt, the mark 10 pt and the key's text 12 pt;
`status`'s marks and `relationWidth` grew with the type.

**One route defect moves with the side change, and stays open.** `surfaces` drew none at 12 pt before and one at
12 pt with the new sides, unchanged at 13.33 pt; with the shared-run price `surfaces` is clean and `lanes` carries
one in-line gap instead. It is recorded here as open rather than traded: closing it needs a cost on collinear ends,
which the rank does not have yet.

**Tried and kept: the sides chosen again from the rows the ports settled at.** `takeSides` reads the row each
wire wants before `seatPorts` moves the rows, so a wire whose side was chosen from a row that side cannot reach is
stepped in a gap by the drawer, and crosses the runs beside it. Choosing the sides again from the settled rows,
seating the ports again, and repeating until the two agree (at most four passes), closes that case. The ten views at
13.33 pt then measure six crossings, 78 bends, one route defect and no jog, against eight crossings, 75 bends, one
defect and no jog as committed: `surfaces` loses the crossing the owner named and takes one route defect, `lanes`
takes another placement whose figure holds one crossing and no defect where its committed figure held two and one,
at four more bends, and `proof` takes another placement at the same measures. Kept: two crossings fewer in the
book, one of them on the last sheet, for three bends.

**Tried and withdrawn: choosing the pairs at the drawn rows, over the cheapest few.** The rows are assigned twice
(`seatPorts`), so the row a wire finally stands at may face another side than the one `takeSides` chose from its
first row. Reading the pairs after the drawing and letting the cheapest few try any pair of fewer turns, measured on
the ten views at 16 pt, cleared `peers` and `runtime` (3 crossings and 12 bends to 0 and 11; 3 and 8 to 1 and 7)
and cost `status` and `structure` (0 and 8 to 1 and 11 with a 15 px jog; 0 and 4 to 1 and 8). Withdrawn: a pass
that moves where the climb ends, for better and for worse, as §10's wider neighbourhoods did.

## 12. A run along a card, and what a reader needs the key to say (measured 2026-12-16, evening)

The owner had named a run along a card's edge on `03-proof` (R5) before, and named it again: it was still there
because nothing priced it. The router keeps a run `ROUTE.outline + 1` off a card it passes and the measure read a run
as the card's edge only nearer than `ROUTE.outline`, so a run 13 px off a card for the card's whole width cost
nothing, and the search had no reason to move it (§10, open item 3). Three of the ten views drew such runs: four on
`proof` (one of them R5, `operation-catalog` to `evidence-store`, along three cards) and one on `structure`.

**What was measured.** Every variant was drawn on the ten views at 13.33 pt with the checkout bound, against the
committed figures. A run is counted as hugging when it runs within 24 px of a card's edge for 40 px or more; the cost
is the rank's, in the house's weights (a crossing and a route defect 1, a bend 0.25), with each hugging run priced as
a route defect.

| Variant                                                          | Crossings | Route defects | Bends | Hugging runs | Cost  |
| ---------------------------------------------------------------- | --------- | ------------- | ----- | ------------ | ----- |
| Committed                                                        | 6         | 1             | 78    | 5            | 31.5  |
| The runs of a channel spread evenly across it, kept if no dearer | 5         | 1             | 88    | 1            | 29    |
| The same, only where the even pitch exceeds the edge's room      | 4         | 0             | 86    | 5            | 30.5  |
| `ROUTE.outline` 24, the room two wires keep, alone               | 4         | 2             | 81    | 0            | 26.25 |
| `ROUTE.outline` 24 and the spread, kept if no dearer             | 7         | 0             | 79    | 0            | 26.75 |
| `ROUTE.outline` 24 and the spread, kept only if cheaper          | 7         | 2             | 86    | 0            | 30.5  |

**Taken: a card's edge keeps from a wire the room a wire keeps from another.** `ROUTE.outline` and `ROUTE.parallel`
are now one value, 24: a run within that room of a card's edge reads as its edge, the router keeps the room, and the
measure prices it, so the search no longer takes a figure that runs a wire along a card for nothing. How long a run
must follow the edge to read as it stays 12 (`ROUTE.along`), as before. On the ten views
it clears every run along a card, R5 on `proof` among them, draws two crossings fewer and three bends more than the
committed figures, and is the cheapest variant by the rank's own weights. It draws one route defect more: on
`proof` two wires leave `operation-catalog`'s right side 29 px apart and run alongside for some 400 px before one
turns down. It passes every rule of the drawing sheet.

**Withdrawn: the spread.** Setting the runs of a band or a gap at its even divisions, as a channel router nudges its
segments apart, kept only where the drawing costs no more, clears the runs along cards too, but with the outline at
24 it draws three crossings more than the outline alone, and it breaks rule 6 of the drawing sheet on the self
model's `overview` (two wires of one card cross where a side has room for one) and two of the exchange's own tests.

**The key names every mark the figure draws.** The drawing sheet's key listed a part's number, a relation's number,
the lighter line and the package boundary, by hand; the count of a relation's cited files, a joint's dot, a
crossing's gap, the outside ground and the statuses were drawn and never named. The sheet's key now sets every entry
of the plate's own key after the part's number and the relation's number. The joint's dot and the crossing's gap are
rows of the table of lines (`joint`, `crossing`, with their factors of the line's weight), recorded where a
figure draws them, so the key names them only where they stand. Standards for this: the C4 model's review checklist
asks whether a diagram has a key explaining its shapes, line styles and arrowheads, and a map's legend names every
non-obvious symbol as drawn.

**The lighter line is lighter in tone, not only thinner** (replaced on 2026-12-17; see §13). A relation another relation already leads to was told from
a relation by weight alone, 0.64 px against 1.28 px at 1920 px, under the limit the trials fixed. Studies of line width
find no reading of differences that small, and anti-aliasing makes a thin line read paler anyway. The line is now drawn
in the line's colour carried toward the paper as far as keeps the 3:1 contrast WCAG 2.2 asks of a graphic that
carries meaning (success criterion 1.4.11): on the drawing's ink, #7e96b0 against #11406b. UML, ArchiMate and
Structurizr tell kinds of relation apart by dash, arrowhead, colour or opacity, not width; Graphviz's `tred` and
Hasse diagrams leave such edges out. Dropping them is the owner's to choose and is not done.

## 13. Line weight and line type, one scheme for the sheet (decided 2026-12-17)

The owner read the sheets of §12 and found the weights still unsettled: the frame, the cards, the block and the
relations each kept a weight of their own, and the lighter line read as faint rather than as a kind. The question was
what a drawing standard does with weight and with type, and how few of each a sheet needs.

**What the standards say.** ISO 128-20 sets line widths in the ratio 4:2:1 and gives each line type, not each width,
its meaning; its dash is 12 line widths, its gap 3 and its long dash 24. ISO 128-24 draws the main representation of a
diagram in a wide continuous line and grid lines narrow, two widths in the ratio 1:2, and frames a field in a
long-dash double-dot line. ISO 5457 draws the frame at 0.7 mm and the grid at 0.35 mm, and GB/T 14689 the frame thick and
the sheet's edge thin. IEC 61082-1 draws a boundary frame in a dash-dot line and keeps two widths of one type at least
2:1 apart. ASME Y14.5-2018 §4.4.6 and ISO 129-1 set a reference dimension, one derived from others, in parentheses.
Structurizr styles a relationship as solid, dashed or dotted, and UML marks a derived association with a slash.

**What the evidence on reading says.** Sterzik et al. (VIS 2023) measured the just noticeable difference of line
attributes and found width gives the most levels; Akbulut (2023) found width and lightness interfere, so a thinner line
in a paler tone is read as one change, not two. Schwank (2016) found dashed lines read best for secondary edges.

**The scheme.** Three weights, 1:2:4 as ISO 128-20 sets them: 0.53 pt for the inner grid, the plaques and the rings and
the sheet's outer edge; 1.07 pt (1.6 px) for a relation, a card, the inner frame and the block's outer cells; 2.13 pt
(3.2 px) for the hub lines. A line's type carries the rest, every one at a relation's weight: continuous for a relation,
short dashes of 9 px with gaps of 6 px for a relation others already lead to, long dashes of 24 px with gaps of 6 px for
a planned one, dots for a retired one, and the boundary in a dash-dot line, 24 px dashes broken by 2.5 px dots. The
implied relation's number is set in parentheses, `(R3)`, after the reference dimension, and its ring is drawn wider,
30 pt (45 px) against a plain ring's 22 pt (33 px). The plain ring was made smaller at the same time (24 pt before) and
set at 22 pt rather than 20 pt, because the ring's width decides which column grouping the rank picks: at 20 pt the
best crossing-one grouping of the peers view ranked first (cost 3.675 against the zero-crossing grouping's 4.041), and
at 22 pt the zero-crossing grouping ranks first (4.004 against 4.504), so the peers view has no crossing. Measured
on the ten ETHOS Chinese views at 20 pt and 22 pt, crossings fall from 5 to 4, route defects from 2 to 1 (`proof` 1
to 0) and bends from 82 to 78; no view gains a crossing, a route defect or a bend. A cited-file count stands 9 px from
its line, 6 px further out, or on a short run past the widest ring a sheet sets on it — half that ring's width and 2 px
of paper from the line (`ringWidestOf` in `tokens.mjs`, `drawCount` in `lines.mjs`) — so a count never stands under
an implied relation's 45 px stadium: before that rule the count of `cli-ref-admission` stood under the `(R8)` stadium
on the peers view, and on the ten views at 22 pt no count stands under a ring.

**Not done.** No reading has tried the dashed line or the parentheses, and the row stays marked not yet tested by a work.
Dropping implied relations from the figure, as Graphviz's `tred` and a Hasse diagram do, remains the owner's to choose.
