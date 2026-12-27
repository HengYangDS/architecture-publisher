# Tasks

## 1. The model and the choice

- [x] 1.1 Read the smallest node text from Archify's verdict in `drawingOf` and keep the 9-unit boundary assumption.
      Met 2026-12-27: `drawingOf` takes `desktopReadability.minimumSourceTextPx`; `tests/map-choice.test.mjs` holds
      the measured and bounded cases.
- [x] 1.2 Add `previewLabelPx` and rank candidates below the 13.25 px floor after those that meet it.
      Met 2026-12-27: the model predicts the measured 13.2195 px and 13.3727 px within 0.001 px; the ranking test
      holds the floor ahead of crossings.
- [x] 1.3 Update the tests in `tests/map-choice.test.mjs` and the `CHANGELOG.md` entry under `[0.31.0]`, and
      correct the 9-unit comment in `src/map/archify.mjs`.
      Met 2026-12-27: the entry stands in the `[0.31.0]` section; the comment states the reader and the floor.

## 2. Acceptance

- [x] 2.1 The browser test `delivered pages fit every preview ...` passes on the lane with the browser installed.
      Met 2026-12-27: 1 pass, 0 fail in 73.5 s; the Big Bank tiered view now takes a 960-wide diagram.
- [x] 2.2 `npm run check:static` passes in the lane.
      Met 2026-12-27: 14 of 14 OpenSpec items passed.
