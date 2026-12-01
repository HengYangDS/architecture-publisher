## Why

Once no card is stretched, part notes stand beside or under a figure and converging relations run on one trunk, eight
of the 82 published plates are still drawn in tiers with their figure at the smallest type step, and no lever the
publisher holds sets them larger: notes beside or under the figure would set smaller type or wire worse. A view is its
author's question, and the model is the one source of the views; a publisher that split a view would ask questions its
author did not. The holder decided on 2026-12-01, under the owner's delegation of 2026-11-15, that the build tells the
author, naming the seams the model itself gives the view, and splits nothing.

## What Changes

- A build and a check with the edition warn of each view whose plate, in tiers, as a radial figure or as a spine, has
  its figure at the smallest type step, with the code `plate_type_smallest` and the view's path. For a view its author
  declared, the message says the view is set at the smallest type step and names the seams its author could split it
  along: the tiers the view declares, where it declares more than one, by their labels; otherwise the model's groups
  that hold some of the view's own parts and not all of them, each with how many it holds; otherwise it says the view
  has no tier or group to split along. For a view the publisher generated, it says that the model declares no views and
  that declaring views is how its author can split this one.
- A radial figure or a spine that a rule takes is drawn only at a type step no smaller than its view's figure in tiers
  would take, so one at the smallest step belongs to a view as large, and one its author names is the same case. A
  matrix at its smallest step is not warned of: its step is its cells' size, dense by design.
- The product splits nothing: no plate, no field of the manifest and no exit status changes, and the warning reads the
  plate's recorded composition and lays nothing out.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `poster-composition`: a warning of a view whose plate, a matrix aside, is set at the smallest type step, naming its
  seams.

## Impact

The planner's warnings (`src/poster/compose/seams.mjs`, gathered in `src/build.mjs`), the table of codes
(`src/refusal.json`) and the refusals reference written from it, the model reference, and the tests of the warning and
of a check that gathers it. Of the 82 published plates,
the warning names the eight drawn in tiers at step 0, since no published radial figure or spine is at step 0: two
with their tiers, and six with no seam, since their models
declare neither tiers nor groups. No plate changes, and the warning draws no layout.

This Change follows `draw-converging-relations-on-one-trunk`, which follows
`set-part-notes-and-title-blocks-on-plates` and `draw-every-figure-without-stretched-cards`. It is the last Change of
the queue item `compositions` and closes it: the contract ticks the item, and the research page on the figure
language (`docs/research/figure-language.md`) records how it ended.

Queue: `compositions`.
