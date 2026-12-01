## Context

See [proposal.md](proposal.md). The queue item `compositions` asks that a plate's figure be set as large and as cleanly
wired as its view allows. The house's bus serves relations of one label, drawn once on its bar. A card that several
relations of different labels enter takes a port, a track or label row and an arrowhead for each, and the card does not
grow; the channel into it deepens or cannot be wired as the type step grows. Two plates showed it after the Change
before this one, `draw-every-figure-without-stretched-cards`, withdrew the band that had carried such a card: DDWG's
Chinese `checks`, whose five wires into one card keep it at step 0, and Film Kit's English `film`, whose three wires
into its repository, one from two rows up, keep it at step 0 beside its summary. The diagnosis, the canon read and a
prototype's census of the 82 published plates are recorded in `docs/research/trunks.md`. This Change follows
`set-part-notes-and-title-blocks-on-plates`, whose plan of a plate in tiers it extends.

## Goals / Non-Goals

**Goals:**

- A card that many relations of different labels enter takes them on one trunk, each label on its own branch, where
  that wires better or sets a larger type step, or is otherwise weighed as any composition is.
- No published plate wires worse or is set smaller.
- Planning costs no more than the prototype the holder adopted, and less where it can without changing a plate.

**Non-Goals:**

- A trunk out of a card (a fan-out with different labels): its source has one port already and its targets each their
  own arrowhead.
- Larger cards or heavier lines for a card that many relations enter.
- A trunk choosing a plate's composition.

## Decisions

1. A card that at least three relations no bus takes enter from one side takes those of them from its adjacent row,
   two or more of one status, on one trunk.
   - Rests on: the diagnosis and the canon in `docs/research/trunks.md`: yFiles' edge grouping and bus router, ELK's
     `mergeEdges` and Graphviz's `concentrate` share a trunk or a port without tying it to equal labels; ELK's head
     and tail labels are the nearest analogue to a label on its own branch; C4 keeps one labelled line per relation.
   - Considered: the bus of one label only, as before, which leaves both plates at step 0; a larger card, which the
     owner withdrew on 2026-11-30 (a card is sized by its content alone); a trunk from two relations, which took Film
     Kit's two relations into `Thought takes` and wired them worse; a trunk chosen inside the layout, which on DDWG's
     Chinese `release` replaced the plain layout and lost it to one with more crossings when the plate refused the
     trunked one; the route measure reading two marks as one relation's where their relations nest, which only the
     grid's drawing guarantees; a trunk counted as one label where a long relation's label channel is chosen, which
     in the census on dev `0fc6d9db` sets Architecture Publisher's Chinese `files` at step 2 with (1, 0) rather than
     step 1 with (1, 1) but draws no trunk on DDWG's English `change` or the proxy's `handoff`.
   - Chosen because: the holder adopted the prototype on 2026-12-01 under the owner's delegation of 2026-11-15: one
     bar in the band next to the card, one stem and one arrowhead, each label on its own branch on one label row, no
     trunk where a label cannot stand clear, a relation from further away joining where its corridor reaches the
     card's channel, cards at their natural size, lines at their one weight and no dot at a tee, the house's buses
     drawing none. On the review of 2026-12-01 the holder decided that a trunk counts one label for each labelled
     branch where a long relation's label channel is chosen, so that the label goes where fewer labels stand rather
     than crowd the trunk out of its way across, and that the measure knows a trunk's marks by a tag, not by
     inference.
   - Applies to: `classifyRelations`, `trunkable` and `mayTrunk` in `src/layout/placement.mjs`; `buildWires` in
     `channels.mjs`, whose choice of a long relation's label channel counts a trunk's labelled branches, and
     `channelGeometry`, which tags a trunk's own marks with the trunk; the trunk's one way across (`branches`,
     `channel-solver/options.mjs`), its labels in `conflicts.mjs`, `search.mjs` and `solution.mjs`; `kin` in
     `measure.mjs`, by which a branch and the bar or stem of its trunk are one relation's marks; `trunked` in
     `grid.mjs`.
2. A trunk is a candidate beside the plain wires: each set of rows that gives one is laid out both ways; among a
   plate's compositions of the same rows and channels at one type step, the trunk follows the plain wires where they
   wire alike; otherwise it is weighed as any composition is; a layout laid out for a trunk that its placement splits
   is dropped.
   - Rests on: the prototype's censuses: a split trunk's layout, the plain wires on a placement costed for a trunk,
     won four plates that draw no trunk until it was dropped; in the census on dev `0fc6d9db` the proxy's `handoff`
     takes its trunk at the same wiring and step: with it the figure keeps its wiring in the box its notes leave
     beside it, where the notes' order tries them first.
   - Considered: a trunk only where it wires better or sets a larger step than every plain composition weighed with
     it. It would undo Film Kit's gain, which the holder accepted: with its summary above, its trunk wires as the
     plain rows do at step 2 and passes the blank gate they miss, so the ranked plan and the summary's place take it.
     It would also undo the trunk of the small fixture work, which covers more of its box at the same wiring and step.
   - Chosen because: the holder decided on 2026-12-01 that the trunked layout ranks after the plain one of the same
     rows and channels at equal wiring and step and is dropped where the layout splits its trunk, and that a trunked
     candidate may inform earlier choices where it can be drawn, with no special case keeping it out.
   - Applies to: `platesOf` and `wrappingsOf` in `src/poster/plate.mjs`; `inputOf` and `bestWithin` in
     `compose/plates.mjs`, which pass and key the scene's `trunks`.
3. The rules that choose a composition read the figure without trunks.
   - Rests on: the prototype's first census, in which DDWG's English `checks` left its matrix for tiers with three
     crossings once a trunk took the route defects the matrix's rule reads.
   - Considered: the rules reading the plan with trunks; the rules reading the plan without trunks for every view
     and every plate in tiers planned with trunks, which sets ETHOS's `lanes` at step 0 in both languages, where the
     prototype sets step 3, and changes a try of ETHOS's English `admission` for its notes.
   - Chosen because: the holder decided on 2026-12-01 that the composition is chosen from the figure without trunks,
     as in the prototype: where the plan with trunks draws one, in its figure at the full width or in its box, and the
     rules read that figure, they read the plan without trunks, and the plate is composed without trunks unless both
     plans are drawn in tiers. The rules read the figure in tiers at the full width alone, which is the same with or
     without the summary beside it, and the plan with trunks is laid out only where the plate takes it or its box's
     figure is asked for, so a plate of another composition is planned once, not up to four times.
   - Applies to: `readsTiers` in `src/poster/compose/composition.mjs`; `composePlates` in `compose/plates.mjs`.
4. A larger type step wins over a blank-gate pass at the same wiring.
   - Rests on: the census: DDWG's Chinese `checks` is set at step 1 with its trunk, where its largest blank, 0.122,
     misses the 12 % gate it passed at step 0 (0.114).
   - Considered: weighing the gate before the step on this plate.
   - Chosen because: the holder decided on 2026-12-01 that the gate is a reference measure, not a rule; type size and
     wiring decide, as a plate's order already says for a plan not ranked.
   - Applies to: no code; the plate's order (`bestOf`, `compose/rank.mjs`) stands.
5. Planning is cut where the cut changes no plate.
   - Rests on: the counts in `docs/research/trunks.md`, on the base the Change was written on: of the 97,422
     attempts of the 82 published plates, 16,157 are for a trunk, on 46 plates, and take 66 s of the 376 s of
     attempts; their placements take 27 s and their layouts 38 s, of which 22 s draw the 2,912 layouts whose trunk the
     placement split. A profile of DDWG's Chinese
     `checks` puts most of a placement in the lattice's pair costs and its exact search.
   - Considered: skipping a trunked attempt that cannot wire better or set a larger step than a plain one. It does not
     hold exactly: a trunk at the same wiring and step can still be taken, by the blank gate in a ranked plan or a
     summary set above (Film Kit's `film`) and by its outline in the box (the small fixture work). Dropping a split
     trunk before its channels are routed holds only if the caption's second layout and the lane's second placement
     are replayed where they could keep the trunk; it is not cheap, and is left.
   - Chosen because: performance is the owner's direction for every repository. Three cuts change no plate: a pair of
     rows' placement costs depend on the wires between them alone, so a trunked lattice shares the plain one's for
     every pair the trunk does not join, and each pair's wires are found once, not for every pair of states; the
     composition is read from the full-width figure alone (decision 3); and whether a set of rows gives a trunk is read
     once per set.
   - Applies to: `latticeOf`, `wiresBetween` and `pairCost` in `src/layout/placement.mjs`; `composePlates`;
     `wrappingsOf`.

## Risks / Trade-offs

- Film Kit's `film` gains two steps on a margin of 0.002: with its summary above, its figure's largest blank is 0.118
  under the 12 % gate. A small change elsewhere can send it back beside its summary at step 0.
- DDWG's Chinese `checks` is set at step 1 and misses the blank gate (decision 4).
- Architecture Publisher's Chinese `files` is set a step lower, with one more route defect, than a trunk counted as one
  label would set it (decision 1).
- A trunk at the same wiring and step as the plain wires is drawn where the box's figure, a ranked plan or the
  summary's place takes it: on the small fixture work its outline covers more and its largest blank grows from 0.171
  to 0.179.
- A trunk can move a plate's notes at the same wiring and step: the proxy's English `handoff` sets its notes beside
  its trunked figure rather than below the plain one (decision 2), and misses the blank band and holes gates it passed,
  its largest blank 0.137 to 0.151.
- Compose time: planning the 82 plates on dev `0fc6d9db` takes 409.7 s against 357.7 s on the Change before it (1.15
  times; 352.6 s against 298.4 s, and 392.9 s on the prototype, on the base the Change was written on); the plates that
  gain most CPU time are Architecture Publisher's Chinese `edition`, 6.1 s to 11.8 s, and DDWG's English `practice`,
  6.0 s to 11.5 s, neither drawing a trunk. A trunked attempt that wires as the plain one does cannot simply be skipped
  (decision 5).
- No person has looked at every plate with a trunk; the census reads the engine's plates. Six plates of the earlier
  census were built and seen at 1600 pixels; none of the census on dev `0fc6d9db` was built.
- A card with two trunks from one side, of two statuses, has two arrowheads; no published plate has one.
