# Tasks

## 1. The rule

- [x] 1.1 `openspec/config.yaml`'s `rules.design` states the link depth of a Change's design: a link to a
      repository file is written from the Change's own directory (`../../../docs/…`), and a link from an archived
      Change is not copied. Done when the rule stands under `rules.design`.
      Met 2026-12-21: the rule stands as the fourth bullet of `rules.design`.

## 2. Checks

- [x] 2.1 `npm run check:static` passes in the lane. Done when it exits 0.
      Met 2026-12-21: exits 0; `openspec validate --all --strict --no-interactive` reports 14 passed, 0 failed.
- [x] 2.2 `tests/evolution-queue.test.mjs` passes with this Change active. Done when all four tests of the file
      pass.
      Met 2026-12-21: 4 of 4 pass.
