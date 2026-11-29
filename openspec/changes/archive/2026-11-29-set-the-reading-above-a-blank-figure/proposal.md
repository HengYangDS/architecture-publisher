## Why

The owner has said since 2026-10-28 that a plate must not hold large blank space. On the twelve published editions,
four plates drawn in tiers set their view's summary beside a figure that leaves a large blank and is set at a small type step,
though the same figure at the full width, below the summary, passes the blank gate at a larger step or with better
wiring. The planner sets the summary beside the figure wherever that wires no worse, and never weighs the blank.

## What Changes

- Where a view's figure beside its summary misses the blank gate, the summary stands above the figure at the full
  width when the figure there passes the blank gate, wires no worse, and is set at a larger type step or, at the same
  step, with fewer crossings or route defects. A figure that would only move its blank keeps its summary beside it.
- On the twelve published editions four plates move and the plates passing the blank gate go from 35 to 39 of 82;
  none misses a gate it passed. Three of the four set the list of each part's files in the edition's index only.
- A view its author or a composition rule draws as a matrix, a radial figure or a spine keeps its summary beside, as
  dev sets it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `poster-composition`: "Room for a view's summary" gives up a fifth of the body except where the summary stands above
  a figure that leaves blank beside it; a new requirement, "A summary above a figure that leaves blank beside it",
  states when.

## Impact

The planner (`src/poster/compose/plates.mjs`), whose rules that choose a view's composition move unchanged to
`src/poster/compose/composition.mjs` so it stays within the repository's 500 effective lines, with the three tests and
two research pages that name them; a fixture model of one published view
(`tests/fixtures/models/aigw-client-readiness.json`) and its test (`tests/plate-reading-above.test.mjs`), the
operations reference and the research page `docs/research/reading-above.md`. The manifest's `reading` keeps its
values.

Queue: `compositions`.
