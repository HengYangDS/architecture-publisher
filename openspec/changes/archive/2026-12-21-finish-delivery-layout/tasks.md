# Tasks

## 1. The record

- [x] 1.1 Tick `delivery-layout` in `docs/product-contract.md`, add the dated note after the note of `page`, and add
      the changelog bullet under `[Unreleased]`. Done when the item is ticked, the note of 2026-12-21 for
      `delivery-layout` follows the note of 2026-12-21 for `page`, and `CHANGELOG.md`'s `[Unreleased]` says the item
      is finished.
      Met 2026-12-21: the item is ticked, the note of 2026-12-21 for `delivery-layout` follows the note of `page`,
      and the changelog bullet stands under `[Unreleased]` beside the bullet for `page`.

## 2. Checks

- [x] 2.1 `npm run check:static` passes in the lane. Done when it exits 0.
      Met 2026-12-21: exit 0, 14 of 14 spec checks passed.
- [x] 2.2 The CLI report tests expect the path display the CLI defines: `tests/cli-commands.test.mjs` and
      `tests/model-migrate.test.mjs` build expected paths with `near`, and `tests/cli-report.test.mjs` pins
      `near`'s rule. Done when both files pass with `TMPDIR` inside the lane's `build/tmp/.ethos-prove` and with
      the host `TMPDIR`.
      Met 2026-12-21: 23 tests of the two files pass inside and outside the lane; the report test file passes its
      6 tests; the same two files failed 4 tests inside the lane before the edit.
- [x] 2.3 `npm run check:static` passes again after the test edits. Done when it exits 0.
      Met 2026-12-21: exit 0, 14 of 14 spec checks passed.
- [x] 2.4 The active Change passes the queue check that `npm test` runs: `tests/evolution-queue.test.mjs` passes
      with this Change active. Done when all four tests of the file pass.
      Met 2026-12-21: 4 of 4 pass after `Rests on` named `docs/research/one-source.md`; before that, the file's
      repository test failed because the design named no research page.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the head lands, `dev` is published to the
  `github` remote, and the lane is retired. No release: the contract is not shipped behaviour.
