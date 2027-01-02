## 1. The page

- [x] 1.1 In `docs/reference/command-line.md` replace the big-bank sample with the current report. Done when the
      block matches `archpub check examples/big-bank/model.json` and the prose cites `emptyShare 0.183`.
      Met 2027-01-02: the block is the 0.32.0 output of `archpub check examples/big-bank/model.json` and the prose cites `emptyShare 0.183 (limit 0.12)`.
- [x] 1.2 Run `npm run check:docs`, `npm run check:static`, `node --test tests/docs-objective-prose.test.mjs` and
      prettier check in the lane. Done when all exit 0.
      Met 2027-01-02: prettier clean, markdownlint 0 issues in 87 files, paths verified 68 documents and 22 records,
      static 14 passed 0 failed, prose test 2 pass 0 fail.
- [x] 1.3 In `tests/references-measures.test.mjs` set the expected count of `(limit …)` mentions in
      `command-line.md` to 3. Done when `node --test tests/references-measures.test.mjs` passes.
      Met 2027-01-02: the test expects 3 and its file passes 4 tests, 0 failed.
