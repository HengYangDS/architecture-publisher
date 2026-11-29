## 1. The rule

- [x] 1.1 Set a summary above a figure that leaves blank beside it only for a gain the reader sees, with no gate lost,
      and only for a view left in tiers; done when the light test finds the readiness view of the AIGW client edition
      set above a figure at step 4 and kept beside where its author names a radial figure, and each part of the rule
      taken out fails a test of it. `tests/plate-reading-above.test.mjs` finds the readiness view of the AIGW client edition set above a figure at step 4 with no gate missed, and the same view kept beside where its author names a radial figure; each part of the rule taken out alone (the rule, the strict gain, the other gates, the views left in tiers) fails a test of it (`standfirst-20261129/run/red-*`, 2026-11-29).
- [x] 1.2 Move the rules that choose a view's composition to `src/poster/compose/composition.mjs`; done when the
      planner holds at most 500 effective lines and the matrix, radial and spine tests pass unchanged but for their
      imports. The planner holds 484 effective lines and `src/poster/compose/composition.mjs` 29; `tests/poster-matrix-plate.test.mjs`, `tests/poster-radial-plate.test.mjs` and \X

## 2. The published works

- [x] 2.1 Plan every plate of the twelve published editions with dev's code and the Change's; done when four plates
      move, every one passes every gate, and no plate misses a gate it passed. Of the 82 plates of the twelve published editions four move and the plates passing the blank gate go from 35 to 39; every one of the four passes every gate, and no plate misses a gate it passed (`standfirst-20261129/run/census.txt`, 2026-11-29).

## 3. The record

- [x] 3.1 State the rule in the operations reference and the research page; done when `npm run check:docs` passes. `npm run check:docs` passes with the operations reference and `docs/research/reading-above.md`.
- [x] 3.2 The Changelog's entry stands under the unreleased version. The Changelog's entry stands under the unreleased version.
- [x] 3.3 Every affected test, the heavy tests of the pre-run and `npm run check:static` pass. Every affected test, the heavy tests of the pre-run and `npm run check:static` pass.
