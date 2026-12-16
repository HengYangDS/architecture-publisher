# Tasks

## 1. Refusal

- [x] 1.1 With a checkout, a build or a check refuses with `guide_range_missing` a guide citation, in the draft or a
      diagram, whose last line lies past its file at the pin, for `--media plates`, `page` and both. Done when the
      new cases in `tests/delivery-guide-files.test.mjs` pass and fail without the change.
      Met 2026-12-16: without the change the new test failed at its first case ("Missing expected rejection", check
      with `--media plates`); with it the guide, pin and registry tests pass, 5 of 5. After the review it also
      refuses a range from line 0, and the pin test counts CRLF, CR, an unended last line and an empty file.
- [x] 1.2 `src/refusal.json` and `docs/reference/refusals.md` name `guide_range_missing`. Done when
      `tests/refusal-registry.test.mjs` passes. Met 2026-12-16: it passes, 2 of 2.

## 2. Record

- [x] 2.1 `CHANGELOG.md` records the refusal. Done when `npm run check:static` passes.
      Met 2026-12-16: each of its eight checks passes.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket, and a proposal branch's hosted run passes
  before `dev` is published.
