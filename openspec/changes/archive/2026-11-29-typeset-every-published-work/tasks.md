## 1. The head

- [x] 1.1 Plan a summary into the head only where the engine's lines fit it; done when the light tests find the files
      plate's summary not held in the head, a short summary held there in lines no wider than the head, the line back
      move the head as the page shows it, Typst set the answer where the engine measured the head for a question of
      Han and Latin letters, and the page set the engine's lines and refuse more lines than the head holds. `tests/plate-head.test.mjs` finds the files plate's summary not held in the head, a short one held on lines no wider than the head and the line back move the head as the page shows it; `tests/plate-answer.test.mjs` finds Typst set the answer where the engine measured the head for a question of Han and Latin letters (and not, measured as before), and the page set the engine's lines and refuse more than the head holds.
- [x] 1.2 Take the better of above and beside where the head cannot hold the summary; done when the heavy test finds
      a summary that leaves its figure too little height and passes the head set beside a figure of 80 percent. `tests/edition-plates.test.mjs` finds a summary that leaves its figure too little height and passes the head set beside a figure of 80 percent.

## 2. The front page

- [x] 2.1 Return the English reading note to three lines; done when Typst sets it in three lines on the contents' first
      page with the DDWG edition's page name, and the light tests of the contents pass. Typst 0.15.1 sets the English note in three lines on the first page with the DDWG edition's page name, and dev's in four (`typeset-regressions-20261129/scratch-typst`, 2026-11-29); `tests/edition-contents.test.mjs` passes.

## 3. The published works

- [x] 3.1 Build every published work's edition with the Change's code; done when all twelve typeset. The twelve published editions built with the Change's code all typeset (`typeset-regressions-20261129/works/run.log`, 2026-11-29 05:43).
- [x] 3.2 Measure every plate of the published works with dev's code and the Change's; done when no plate dev's code
      can set misses a gate it passed and every plate whose reading moves is named. Of the 82 plates only the files plate of the publisher's English edition moves: from a head dev could not set, at step 2, to above its figure at step 1, one route defect more, missing the blank gate; no plate dev could set misses a gate it passed (`typeset-regressions-20261129/runs-change.txt`, 05:52).

## 4. Documents, record and checks

- [x] 4.1 Describe the head's rule in the operations reference; done when `npm run check:docs` and
      `npm run check:generated` pass. `npm run check:docs` and `npm run check:generated` pass with the operations reference and `docs/research/head-and-front.md`.
- [x] 4.2 Record the change in the Changelog; done when its entry stands under the unreleased version. The Changelog's entries stand under the unreleased version.
- [x] 4.3 Run the checks; done when every affected test, the heavy tests and `npm run check:static` pass. Every affected test, the heavy tests of the pre-run and `npm run check:static` pass.
