## Why

The owner decided on 2026-11-30 that a card is sized by its content only and never stretched to fill a plate. Three
fills of the tiers figure stretch one: a lone outside card drawn as a band across the figure, an outside card set on
its side to stand the figure's height, and the justified figure whose rows are spread across the width. What fills a
plate instead is the figure as a whole: which rows its cards stand in, and how much of its box their outline covers.

## What Changes

- **BREAKING** No card is stretched: the band, the side card and the justified figure go, with their records in the
  manifest (`bands`, `unbanded`, `sides`, `unsided`, `justified`) and the table of categories' `spans`. A plate whose
  band set a larger type step takes the smaller step its plain card allows; a view whose band kept its full-width
  figure under two route defects may be drawn as a matrix.
- For a view that declares no tiers, the plate also tries each set of rows with a lone card set in a neighbouring row,
  and the rows its engine layers under the narrower row limits 4, 3 and 2.
- The plate's box, its width and its reading, is chosen as before; in that box the figure of such a view is chosen
  with those rows too, and with the outline that covers most of the box ranked right after the type step, never at a
  smaller step than the box's own figure and never with more crossings or more route defects. The outline never
  weighs a view that declares its tiers. A plate's cards set their details from those rows too, where they hold them.
  The manifest records `moved`, `bounded`, and for a plate in tiers whose view the matrix's rule weighed, the route
  defects it read (`tiers.routes`).
- The planner asks each card once whether it lies outside the system, which cuts the compose time that the further
  rows add.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `poster-composition`: cards are never stretched; the composition order chooses the plate's box alone, and new
  requirements state the figure in that box, its outline and the further rows; the matrix rule and the ranked layout
  read the plain figure, and the matrix rule's reading is recorded; details may be set in the further rows; five requirements of the band, the side card and the justified figure are removed, and two
  that named the band ("Cards as large as their text", "Recorded plates") are replaced by "Cards sized by their text"
  and "Recorded plates and their rows".

## Impact

The layout engine (`src/layout/grid.mjs`, `src/layout/channels.mjs`, `src/layout/rows.mjs`; `src/layout/fill.mjs`
removed), the poster (`src/poster/plate.mjs`, `figure.mjs`, `part.mjs`, `justify.mjs`, `tokens.mjs`), the planner
(`src/poster/compose/plates.mjs`, `composition.mjs`, `terms.mjs`, and `rank.mjs`, new), the table of categories and the
model reference written from it, the compositions and operations references, the product contract, the Changelog, and
the research pages
`docs/research/figure-as-a-whole.md` (new) and `docs/research/tiers-fill.md` (amended). Three test files of the
withdrawn fills are removed; four are added, with two fixture models of published views.

Queue: `compositions`.
