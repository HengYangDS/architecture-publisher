# Tasks

## 1. The pages

- [x] 1.1 Name `.config/checks/knip/knip.toml` in the configuration page. Done when the page names the file the
      checkout holds.
      Met 2026-12-30: the path is `.config/checks/knip/knip.toml`; `node tools/docs/references.mjs --check` passes.
- [x] 1.2 Name `src/plates` in the roadmap's maintenance rule and state the measurement record as that round's
      reading with where the values live now. Done when the rule matches `tests/evolution-queue.test.mjs` and every
      path the paragraph names exists.
      Met 2026-12-30: the rule names `src/plates`; the paragraph names `src/plates/typeset.mjs`,
      `src/house.json`, `src/poster/tokens.mjs` and `src/poster/figure.mjs`, all present.
- [x] 1.3 Name the chair's rulings ledger without a repository path in the roadmap's unverified items. Done when
      the entry names no file a reader cannot open.
      Met 2026-12-30: the entry reads "the chair's rulings ledger and the dossier ... kept outside the repository".
- [x] 1.4 Give the model reference's component example real paths. Done when the example's claims and its
      explanation name files the checkout holds.
      Met 2026-12-30: `src/cli/report.mjs` and `src/cli/outcomes.json` exist; `tests/evolution-queue.test.mjs`
      passes on the page.

## 2. Checks

- [x] 2.1 `npm run check:docs` passes in the lane. Done when it exits 0.
      Met 2026-12-30: Markdownlint reports 0 issues in 87 files; the generated reference check passes.
