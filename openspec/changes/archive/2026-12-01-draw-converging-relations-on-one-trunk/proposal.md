## Why

A card that several relations of different labels enter takes a port, a track or label row and an arrowhead for each,
and the card does not grow, so the channel into it deepens or cannot be wired as the type step grows. The house's bus
serves only relations of one label. Since cards are sized by their content alone (owner, 2026-11-30), DDWG's Chinese
`checks`, five wires into one card, and Film Kit's English `film`, three into its repository, one of them from two rows
up, are set at the smallest type step. The canon shares a trunk or a port without tying it to equal labels; the holder
adopted a prototype that does so on 2026-12-01.

## What Changes

- Where at least three relations that no bus takes enter one card from one side, the relations from its adjacent row,
  two or more of one status, share one trunk: one bar in the band next to the card, one stem and one arrowhead into
  it, each relation's label on its own branch, all on one label row. A relation of that status from a row further on
  that side joins the trunk where its corridor reaches the card's channel. A trunk whose labels cannot stand clear of
  one another and of the other branches has no way across. Cards keep their natural size and lines their one weight.
- A plate lays each set of rows that gives a trunk out with it and without it. Among its compositions of the same
  rows and channels at one type step, the trunk follows the plain wires where they wire alike; otherwise it is weighed
  as any composition is. A layout laid out for a trunk that its placement splits is dropped.
- Where a view's plan with trunks draws one and the rules that choose a matrix, a radial figure or a spine read its
  figure, they read the plan without trunks, and the plate is composed without trunks unless both plans are drawn in
  tiers.
- The planner reads a view's composition from its full-width figure alone, and its placement shares the costs of every
  pair of rows a trunk does not join, so that planning costs less than the prototype did; no plate changes for that.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `grid-layout`: a trunk into a card that many relations enter, its labels on its branches, a relation from further
  away joining it, and a trunk that cannot be wired.
- `poster-composition`: a plate's candidates with and without trunks, a trunk dropped where the layout splits it, a
  trunk following the plain wires where they wire alike, and the composition chosen without trunks.

## Impact

The placement and the channels of the grid (`src/layout/placement.mjs`, `grid.mjs`, `channels.mjs`, `measure.mjs` and
the channel solver's `options.mjs`, `conflicts.mjs`, `search.mjs` and `solution.mjs`), the plate's candidates
(`src/poster/plate.mjs`) and the planner (`src/poster/compose/plates.mjs`, `composition.mjs`), the compositions and
operations references, and a research page, `docs/research/trunks.md`. Of the 82 published plates five draw
differently, each with a trunk: four are set at a larger type step and one wires better, none smaller or worse.
Planning them takes 1.15 times as long as on the Change before it.

This Change follows `set-part-notes-and-title-blocks-on-plates`, which follows
`draw-every-figure-without-stretched-cards`; its planner is that of both.

Queue: `compositions`.
