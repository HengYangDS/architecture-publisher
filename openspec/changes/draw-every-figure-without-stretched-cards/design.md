## Context

See [proposal.md](proposal.md). The queue item `compositions` asks that a plate's blank space and balance be improved
by the product's own mechanism. Two fills of the tiers figure shipped on 2026-11-27 and 2026-11-28
(`docs/research/tiers-fill.md`): a lone outside card drawn as a band across the figure, an outside card set on its side,
and the figure with its rows spread across the width. On 2026-11-30 two prototypes drew the figure as a whole instead
(`docs/research/figure-as-a-whole.md`), and the owner and the holder settled what this Change carries.

## Goals / Non-Goals

**Goals:**

- No card is stretched to fill a plate.
- A plate in tiers whose rows follow its relations fills its box by the rows it draws, at no smaller type step and with
  no more crossings and no more route defects than its box's own figure; the outline never weighs declared tiers.
- Planning stays within a bounded cost of dev's.

**Non-Goals:**

- Text, notes or other elements set beside the figure in its blank (the next Change: a column of numbered notes beside
  the figure, with a title block and a locator).
- The matrix, the radial figure, the spine and the page's diagrams, which draw no rows.
- A larger type scale, whose 1.8 times cap stands.

## Decisions

1. No card is stretched: the band, the side card and the justified figure go.
   - Rests on: `docs/research/figure-as-a-whole.md`: dev drew a stretched card on 10 of the 82 published plates; the
     prototype that drew every plate plain changed none's wiring for the worse.
   - Considered: keeping the band where it sets a larger type step, as the fill-figure prototype did, which keeps two
     plates' step and, by that prototype's report, was most of its added planning time.
   - Chosen because: the owner decided on 2026-11-30 that a card is sized by its content only and never stretched to
     fill, and ruled on 2026-11-18 that type size never outranks a core design rule. DDWG's Chinese `checks` (step 1 to 0) and Film Kit's English `film` (step 2 to 0), whose band set the larger step, take the step their plain card
     allows; the publisher's English `files`, which drawn plain has at least two route defects in tiers at the full
     width, is drawn as a matrix. Gap spread within the token bounds (column gaps, channel depth) is not stretching
     and stays.
   - Applies to: every plate in tiers; the manifest's `bands`, `unbanded`, `sides`, `unsided` and `justified`, and
     the table of categories' `spans`, go with them.
2. The plate's box is chosen as before; its figure is then chosen in that box.
   - Rests on: the fill-figure prototype's rule 4 and the probe's census: weighed for the box as well, the further rows
     changed four plates' width or reading and made them ranked, and every width, height and reading the plan tries
     would lay them out.
   - Considered: weighing the further rows for the box too, which in the probe set two of those four plates larger.
   - Chosen because: the box and the reading are chosen on the figure the engine's own rows draw, as the reading's
     rules were measured; the further rows fill a box already chosen, and are laid out only there and only at the type
     steps the figure may take, so they cost the planner least.
   - Applies to: each plan of a plate in tiers (`planOf`, `bestWithin` in `src/poster/compose/plates.mjs`), ranked or
     not, and its figure with its cards' details, which weighs the rows its engine draws and its further rows at the
     compact figure's type step, with no more crossings and no more route defects than that figure, even where no
     engine row lays out with details (the independent review's finding 1); a plate drawn as a matrix, a radial figure
     or a spine takes the box of its figure in tiers unranked, as before. A radial figure or a spine a rule takes is
     weighed against the type step of the figure in tiers its plate would draw in that box, further rows and all, so
     it is never set smaller than that figure; the holder confirmed on 2026-12-01 that this is intended (the review's
     finding 7), and no census plate is affected.
3. In its box the figure of a view whose rows follow its relations weighs the outline that covers most of the box right
   after the type step, never below the step the box's own figure sets; the outline never weighs a view that declares
   its tiers.
   - Rests on: the fill-figure prototype's rules 2 and 3; on the census the outline alone moves seven plates at the same
     rows and step.
   - Considered: the outline before the type step, which fills more boxes at a smaller step; and the outline weighed for
     declared tiers too, which wrapped the AIGW fixture's `authority` tiers at two cards and set a test model's tier of
     two related cards as a column.
   - Chosen because: the plate's composition order already puts the type step before the blank, and the outline is a
     measure of balance: how much of its box the figure covers, which no gate weighs. The further rows are drawn only
     to fill the box, so they never set type smaller, as the owner and the holder settled on 2026-11-30. Declared tiers
     are their author's statement, which outranks a measure of blank, and the reading-plan specification stays the one
     statement of how they are drawn: the holder decided so on 2026-11-30. The wrapping of declared tiers is still
     chosen by the type step, and in a ranked plan by the blank gate, as on dev: the ranked plan is unchanged from dev
     and outside this Change (the holder, 2026-12-01, on the review's finding 3).
   - Applies to: the figure's rank (`bestOf` in `src/poster/compose/rank.mjs`); a view that declares its tiers takes
     its figure as its box's own was taken (`bestWithin` in `src/poster/compose/plates.mjs`).
4. The figure has no more crossings and no more route defects than its box's own figure.
   - Rests on: the independent review's finding 2: in the census before this rule, seven views of 8 to 10 parts that the
     matrix's rule weighs drew tiers with two route defects or more, five where dev drew none, while the rule read the
     figure of the rows the engine draws.
   - Considered: the rule applied to the figure the plate draws, which ties the composition a view is drawn in to rows
     weighed only to fill its box.
   - Chosen because: the holder chose it on 2026-12-01: the rule's reading then stays true of the plate it chose, and
     the product contract's "never wiring worse" holds for both measures. A plate in tiers of a view the rule weighs
     records the route defects it read (`tiers.routes`), as a matrix does.
   - Applies to: `admittedOver` in `src/poster/compose/rank.mjs`, for the figure, its further rows and its details.
5. A lone card is also offered in a neighbouring row.
   - Rests on: the fill-figure prototype: a card alone in its row leaves a bay on each side; moved into the row above or
     below, where that row stays within its limit, it closes them; on the census it is taken on 4 plates.
   - Considered: checking that every relation still runs down after the move, as the prototype did; a lone card moved
     next to its own row cannot reverse a relation, so the check never refused one and is not kept, which a test
     states.
   - Chosen because: the owner and the holder settled on 2026-11-30 that the fill-figure prototype's rules 2 and 3
     enter the product.
   - Applies to: views that declare no tiers; at most six sets for one, each naming the cards that moved, so a lone
     card that another joins is not recorded as moved (`lonesMoved` in `src/layout/rows.mjs`).
6. Rows layered under the narrower limits 4, 3 and 2 are offered as moved cards are.
   - Rests on: the probe's census, `guarded82b` against `on82`, by the holder on 2026-11-30: 22 change, 13 to a larger
     step, none smaller, none with more crossings; and this Change's census: 13 plates take them.
   - Considered: the probe's limit 1, a column of single cards as wrapping at one card a row draws one, which no
     published figure took in the probe's census.
   - Chosen because: the owner and the holder settled the limits 4, 3 and 2 on 2026-11-30; a card set at another depth
     rather than a wide row cut is the width bound of a layered drawing.
   - Applies to: views that declare no tiers (`BOUNDS` in `src/poster/plate.mjs`); the manifest records `bounded`.
7. The rank stands once, in its own module; the planner keeps its size.
   - Rests on: the planner held 484 effective lines on dev; the repository's ceiling is 500.
   - Considered: the rank kept inside the planner, beside the plan it serves.
   - Chosen because: the order of the box's choice and of the figure's is one fact, read by the planner and by its
     tests; in `rank.mjs` (46 effective lines) it is a small surface over a measured composition, and the planner holds 438. The order of two ranks (`compare`) stands once, in `src/poster/plate.mjs`, which orders a plate's candidates.
   - Applies to: `src/poster/compose/rank.mjs`, `plates.mjs` and `terms.mjs`, whose terms keep only the ranked layout's.
8. Placement asks each card once whether it lies outside the system.
   - Rests on: a profile of the slowest plate: 40 percent of its time went to that question, asked again in
     placement's inner loops; on six slow plates the cut takes the Change's planning from 128.5 to 90.6 seconds of
     CPU, against dev's 55.5, and each plate draws the same figure.
   - Considered: laying out fewer further sets, which would change which plates they reach.
   - Chosen because: performance is the owner's direction for every repository, and the answer depends on the model
     and the card alone.
   - Applies to: `src/layout/grid.mjs`; over the census, planning takes 1.39 times dev's wall time (1.33 times its
     CPU) on a host other sessions loaded, against 1.86 for the prototype the holder measured; 1.26 before the
     independent review's fixes laid the further rows out for details and for centrings the engine's rows miss.

Where the next Change joins: a column of numbered notes beside the figure, or a band of them below it, takes its
width or height from the plate's box, which `widthOf` in `src/poster/compose/plates.mjs` chooses before the figure;
the figure then fills the box that remains, as this Change draws it.

## Risks / Trade-offs

- The stretched card was filling the blank: nine of the ten plates that drew one miss at least one gate more without
  it, and the plates passing every gate go from 30 to 27 of 82. The next Change's notes are the answer the owner chose
  for the blank that the figure cannot fill.
- Bounding the figure by its box's own wiring keeps three plates at dev's smaller step (AIGW Client's Chinese
  `adapters`, ETHOS's `admission` in both languages), which reached a larger one only by trading crossings for route
  defects; 10 plates are set larger, against 13 without the bound.
- Details follow the type step: four plates lose their cards' details, two with their band (DDWG's English `change`,
  Chinese `checks`) and two set at a larger step where no rows hold them (ETHOS's English `commits`, Chinese
  `structure`); two gain them in their further rows. Dev sets details on 5 plates, this Change on 3.
- Declared tiers keep their rows where rows wrapped narrower would cover more of the box at the same type step: the
  AIGW fixture's `authority` view keeps its rows of six, which cover 0.516 of its box against 0.569 wrapped at two.
- No person has looked at the 34 plates that draw differently, and no edition was built with this code; the census
  reads the engine's plates. Its input is the publications' dev at `d1eb830fd8d3`, which the brief named.
