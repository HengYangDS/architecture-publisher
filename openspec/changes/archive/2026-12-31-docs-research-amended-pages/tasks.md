## 1. The pages

- [x] 1.1 Put the paragraphs under the 2026-12-23 amendment of `radial.md`, `spine.md` and `reading-above.md`
      into the past tense and name `RADIAL_RULE`, `SPINE_RULE`, `compositionOf` and `composition.mjs` as removed.
      Done when each page reads consistently with its amendment and cites no removed path.
      Met 2026-12-31: none of `RADIAL_RULE`, `SPINE_RULE`, `compositionOf` or `composition.mjs` is in `src`;
      the three paragraphs read "Until 2026-12-23".
- [x] 1.2 State in `figure-as-a-whole.md` that `src/poster/compose/rank.mjs` went with the ranked plan, and in
      `part-notes.md` name `src/plates/words.mjs`. Done when both paths the checkout lacks are gone.
      Met 2026-12-31: `src/plates/words.mjs` exists; `src/poster/compose/rank.mjs` and `src/edition/words.mjs`
      do not, and both sentences now name their fate.

## 2. Checks

- [x] 2.1 `npm run check:docs` and `npm run check:static` pass in the lane. Done when they exit 0.
      Met 2026-12-31: Markdownlint reports 0 issues in 87 files; `npm run check:static` reports 14 passed, 0
      failed.
