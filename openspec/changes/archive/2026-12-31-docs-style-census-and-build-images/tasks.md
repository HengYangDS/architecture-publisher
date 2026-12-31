## 1. The pages

- [x] 1.1 In `docs/research/palettes-and-styles.md`, put the census statements about the house's page styles in
      the past tense and name in the record the styles added and retired after the census and the tests that
      left the clause table. Done when the page says the house held four styles at the census and names
      `swiss`, `notebook`, `terminal`, the retirement of `signature` and the reconciled date.
      Met 2026-12-31: the short answer, findings and not-established list read "at the census"; the record
      names `swiss` (2026-12-22), `notebook` (2026-12-23), `terminal` (2026-12-24), the retirement of
      `signature` on 2026-12-26 and the reconciled date; `src/house.json` `styles` holds the six.
- [x] 1.2 In `docs/reference/design-methodology.md`, replace "effect images at 110 dpi; the effect-pages combined
      strips" and the closing step's "effect images" with the page images the build writes at the default
      3840 px. Done when neither phrase remains and the default width matches `src/delivery.json`.
      Met 2026-12-31: `src/delivery.json` `defaultWidth` is 3840; neither phrase remains.

## 2. Checks

- [x] 2.1 `npm run check:docs` and `npm run check:static` pass in the lane. Done when they exit 0.
      Met 2026-12-31: Markdownlint reports 0 issues in 87 files; `npm run check:static` reports 14 passed, 0
      failed.
