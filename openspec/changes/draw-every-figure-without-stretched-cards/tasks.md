## 1. No card stretched

- [x] 1.1 Remove the band, the side card and the justified figure with their records and the categories' `spans`;
      done when `tests/plate-no-stretch.test.mjs` passes on the Change and its five tests fail on dev, and the tests
      of the withdrawn fills are removed. `tests/plate-no-stretch.test.mjs` passes; its five tests fail on dev (`figure-fill-20261130/run/red-plain`, 2026-11-30); `tests/layout-fill.test.mjs`, `tests/layout-side.test.mjs` and `tests/plate-fill.test.mjs` are removed.

## 2. The figure as a whole

- [x] 2.1 Offer each set of rows with a lone card set in a neighbouring row; done when
      `tests/layout-lone-cards.test.mjs` passes. `tests/layout-lone-cards.test.mjs` passes (six tests); it failed before `lonesMoved` existed (`run/red-lones`), and its test of the cards named as moved on the code before the independent review (`run/red-review`).
- [x] 2.2 Choose the figure in the plate's box, and its details, with the outline ranked after the type step, never at
      a smaller step nor with more crossings or route defects than the box's own figure; done when
      `tests/plate-outline.test.mjs` passes, its browser fixture fails without the rule, its AIGW fixture and its
      declared tier of two fail where the outline weighs declared tiers too, and its wiring bound and details in
      further rows fail on the code before the independent review. `tests/plate-outline.test.mjs` passes; its browser action plate fails on the code without the rule (`run/red-outline-plates`), its AIGW authority plate and declared tier of two on the code that weighed declared tiers too (`run/red-tiers`), and its wiring bound and details in further rows on the code before the independent review (`run/red-review`, `run/red-details`).
- [x] 2.3 Offer the rows layered under the limits 4, 3 and 2; done when `tests/plate-bounded.test.mjs` passes and
      fails without them. `tests/plate-bounded.test.mjs` passes; both tests fail on the code without the bounded rows (`run/red-bounded`).

## 3. The published works

- [x] 3.1 Plan every plate of the twelve published editions with dev's code and the Change's; done when no plate wires
      worse, the plates whose type step falls are the two the design names, and the compose time is recorded. Of the 82 plates 34 draw differently and 2 no longer take a ranked layout; 10 are set larger, 2 smaller (DDWG zh `checks`, Film Kit en `film`), none has more crossings or route defects; details on 3 plates against dev's 5; planning 1.39 times dev's wall time on a loaded host (`run/c82c/summary.txt`, 2026-12-01).

## 4. The record

- [x] 4.1 State the rules in the compositions and operations references, the product contract and the research page;
      done when `npm run check:docs` passes. `npm run check:docs` passes with the compositions and operations references, the product contract and `docs/research/figure-as-a-whole.md`.
- [x] 4.2 The Changelog's entry stands under the unreleased version. The Changelog's entry stands under the unreleased version.
- [x] 4.3 Every affected test, the heavy tests of the pre-run and `npm run check:static` pass. Every affected test, the heavy tests of the pre-run and `npm run check:static` pass.
