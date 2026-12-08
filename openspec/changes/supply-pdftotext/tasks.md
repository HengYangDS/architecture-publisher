## 1. Supply and test

- [x] 1.1 Declare `conda:poppler` 26.12.0 in `.config/mise/config.toml` and lock it for the declared platforms. Done
      when `mise lock --check` passes and `mise install --locked` puts `pdftotext` on the lane's path. Done on
      2026-12-09: both pass, and `pdftotext -v` reads 26.12.0 from mise's install.
- [x] 1.2 Skip the booklet spread test with its reason when `pdftotext` is not found. Done when the test runs and
      passes with Poppler installed, and reports a skip naming the program when it is absent. Done on 2026-12-09:
      it passed in the lane's `mise run check`, and with `pdftotext` blocked by `sandbox-exec` it was skipped with
      the reason.
- [x] 1.3 Record the change under `Unreleased` in `CHANGELOG.md`. Done when `npm run check:static` passes.
- [x] 1.4 List `pdftotext` in knip's `ignoreBinaries` beside the other tools mise supplies. Done when
      `npm run check:dead-code` passes.

## 2. Checks

- [x] 2.1 Run `mise run check` on the lane under a host ticket and fix what it finds. Done when each failure it
      reports is fixed on the lane's head and that failure's own check passes there. Done on 2026-12-09: the run on
      55b640b4 passed 943 tests and skipped 2 (no browser); its one failure, `tests/evolution-queue.test.mjs`,
      passes once the proposal names its queue item. The proof runs the whole check on the archived head.
