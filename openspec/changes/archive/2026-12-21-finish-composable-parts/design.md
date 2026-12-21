## Context

The queue item `composable-parts` (see [the product contract](../../../../docs/product-contract.md)) asks that a part
be a card of regions that compose, drawn where the part has the fact, with the words of a measure made from its
fact, its kind's icon by its label, a plate's key that keeps the strip and the lines, and one page at the front
that teaches how the figures are read. The Changes of the item built those pieces; the last, the reading page, is
`draw-the-reading-page` (archived 2026-12-21): one page after the contents and before the overview, on one part of
the work, with the kinds the plates show and three groups of rows whose samples are the edition's own legend
entries. It landed on `dev` at `e42c8a23`, its full ETHOS proof passed on its archived head, `dev` was published
to the `github` remote, and the lane was retired.

## Goals / Non-Goals

**Goals:**

- The contract ticks `composable-parts`, with a dated note naming the Change that completed it and the pages that
  record it.
- The changelog says the item is finished.

**Non-Goals:**

- Any change to the publisher, its tests or the published works: the item is met.
- A spec delta: `skip_specs: true`.

## Decisions

**The note is dated 2026-12-21 and names `draw-the-reading-page` and its landing head `e42c8a23`.** The contract
marks an item finished with a dated note; the note stands after the note of 2026-12-21 for `delivery-layout`.

**The changelog bullet sits under `Added` beside the bullet for `delivery-layout`.** The feature bullets under
`Added` already describe the reading page and the card; this bullet records that the queue item is finished.

## Risks / Trade-offs

- None beyond a documentation edit. Rollback is the revert of this Change's commit.

## Rests on

`docs/reference/design.md`, `CHANGELOG.md`.
