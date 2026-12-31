## 1. The check

- [x] 1.1 Add `tools/docs/paths.mjs --check` with the closed policy `.config/checks/docs-paths/policy.toml`.
      Done when the repository's documents pass and a missing path is refused by document and path.
      Met 2026-12-31: the check reports 68 documents and 22 declared records; `tests/docs-paths.test.mjs` shows a
      missing path refused as `docs_path_missing: docs/a.md: src/gone.mjs`.
- [x] 1.2 Add `tests/docs-paths.test.mjs` and wire the check into `npm run check:docs`. Done when the test passes
      and `npm run check:docs` runs it.
      Met 2026-12-31: 6 tests pass; `npm run check:docs` runs markdownlint-cli2 and then
      `node tools/docs/paths.mjs --check`.

## 2. The seven pages

- [x] 2.1 Rename the measured test in `build-and-suite-time.md`, `channel-search-cost.md` and the clause table of
      `edition-map.md`, with a reconciliation note on each. Done when each page names the test as it stands and
      says what became of the old name.
      Met 2026-12-31: the three pages name `tests/plates-pages.test.mjs`, `tests/plates-pages.test.mjs` and the
      contents, index and plate-answer tests as they stand, each with a `Reconciled 2026-12-31:` note.
- [x] 2.2 Add the 2026-12-23 amendment to `figure-language.md`, `layout-and-routing.md`, `tiers-fill.md` and
      `part-notes.md`, and state the replaced rule as what held until then. Done when no page states a removed
      rule as standing and every remaining removed path is a declared record with its reason.
      Met 2026-12-31: each page carries an `Amended 2026-12-23:` note; the check reports no missing path beyond
      the 22 declared records, each with its reason.

## 3. Checks

- [x] 3.1 `npm run check:docs` and `npm run check:static` pass in the lane. Done when both exit 0.
      Met 2026-12-31: markdownlint reports 0 issues in 87 files, the path check verifies 68 documents and 22
      declared records, and `npm run check:static` reports 14 passed, 0 failed.
