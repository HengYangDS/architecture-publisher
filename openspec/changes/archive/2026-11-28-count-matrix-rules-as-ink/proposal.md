## Why

The owner holds that a plate must not leave large blank space, and that a figure must not say what the model does
not. All 11 matrix plates of the published works miss the blank gate, because the measure leaves a matrix's rules out
and counts its empty cells, the half of the grid an acyclic view leaves empty by construction, as blank. Measured on
the rendered pictures with every visible pixel as ink, the same 11 plates fall from 0.207–0.458 to 0.026–0.070, under
the gate's 0.12. A committee of three seats read the 11 pictures; all three read the empty cells as a table that says
"no relation", not as blank, and voted to count the rules as a tiers figure's wires are counted
(`docs/research/matrix-choice.md`).

Queue: `compositions`.

## What Changes

- A matrix's rules, round the grid and between every two rows and every two columns, are ink to the balance measure
  as strokes, as a wire's run is: they divide the largest blank rectangle and the holes, and leave a blank band blank.
- Its diagonal and the boundary's brackets stay out of the measure.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `poster-composition`: the requirement "Balance measurement regions" measures a matrix's rules as strokes.

## Impact

`src/poster/compose/matrix-draw.mjs` and its test, the compositions reference and the research page. On the
published works the 11 matrix plates are measured with their rules; no plate drawn in tiers, radial or as a spine
changes, and no view changes its composition, since the balance gates never choose a matrix.
