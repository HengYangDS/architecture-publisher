## 1. No card stretched

- [ ] 1.1 Remove the band, the side card and the justified figure with their records and the categories' `spans`;
      done when `tests/plate-no-stretch.test.mjs` passes on the Change and its five tests fail on dev, and the tests
      of the withdrawn fills are removed.

## 2. The figure as a whole

- [ ] 2.1 Offer each set of rows with a lone card set in a neighbouring row; done when
      `tests/layout-lone-cards.test.mjs` passes.
- [ ] 2.2 Choose the figure in the plate's box, and its details, with the outline ranked after the type step, never at
      a smaller step nor with more crossings or route defects than the box's own figure; done when
      `tests/plate-outline.test.mjs` passes, its browser fixture fails without the rule, its AIGW fixture and its
      declared tier of two fail where the outline weighs declared tiers too, and its wiring bound and details in
      further rows fail on the code before the independent review.
- [ ] 2.3 Offer the rows layered under the limits 4, 3 and 2; done when `tests/plate-bounded.test.mjs` passes and
      fails without them.

## 3. The published works

- [ ] 3.1 Plan every plate of the twelve published editions with dev's code and the Change's; done when no plate wires
      worse, the plates whose type step falls are the two the design names, and the compose time is recorded.

## 4. The record

- [ ] 4.1 State the rules in the compositions and operations references, the product contract and the research page;
      done when `npm run check:docs` passes.
- [ ] 4.2 The Changelog's entry stands under the unreleased version.
- [ ] 4.3 Every affected test, the heavy tests of the pre-run and `npm run check:static` pass.
