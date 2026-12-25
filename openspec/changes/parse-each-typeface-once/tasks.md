# Tasks

## 1. One parse per font file

- [x] 1.1 Test first that loading the house faces and the faces of two styles reads each font file once. Done
      when the test fails on the unchanged source, where the same file is read once for each role that names it.
- [x] 1.2 Keep the parsed face per font file in `src/poster/text.mjs`, and give every role that names the file the
      same face. Done when the test of 1.1 passes and the typeface tests (`tests/style.test.mjs`,
      `tests/poster-kerning.test.mjs`, `tests/text-breaks.test.mjs`, `tests/poster-faces.test.mjs`) pass unchanged.

## 2. The record

- [x] 2.1 Enter the measurements before and after in `docs/research/build-and-suite-time.md` and record the change
      under `Unreleased` in `CHANGELOG.md`. Done when `npm run check:static` passes.

## 3. Acceptance

- [ ] 3.1 Run the full suite through the host queue. Done when the suite passes. Passed at `1599cb86`
      (ticket 3540, released exit 0): 1171 tests, 1169 pass, 0 fail, 2 skipped; run again at `527d6bb4`.
- [x] 3.2 Obtain one independent review of the whole Change and resolve its findings. Done when the review's
      findings are resolved in code or design. Reviewed at `1599cb86`; findings resolved in `527d6bb4`.
