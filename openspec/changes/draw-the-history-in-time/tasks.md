# Tasks

## 1. The data and the words

- [ ] 1.1 `src/sources/history.mjs` (new): read the tags reachable from the pin, one release per commit by highest
      version, oldest first, each with its commit date, the commits since the release before and the files changed.
      Done when a Git fixture proves reachable tags only, one release per commit, order, counts and none without
      tags.
- [ ] 1.2 `src/plates/history.mjs` (new) and `src/plates/history-words.mjs` (new): build the record from the
      history alone, or null without a checkout, no release or no tags; words in en, zh-CN, zh-TW, es and ko.
      Done when the record's rows, texts and ratio and the five languages are read in a test.
- [ ] 1.3 `platesRecord` gains `history`; `build.mjs` reads the history at the checkout when the plates are
      printed and passes it to the record; `src/plates/words.mjs` carries the history words in each language.
      Done when a delivery at a tagged checkout carries the page's record and one without tags carries null.

## 2. The page

- [ ] 2.1 `house.typ`: `_history-page(h)` sets the rows through `_list` and `_halves` as the index's do, with the
      name, date, bar, commits words and files words, and `plates()` sets the page after the opened part page and
      before the index, bookmarked `<archpub-history>`.
      Done when a page test reads the heading, its place, the rows and a continued page for many releases.
- [ ] 2.2 `plates_history_page_too_long` in `src/refusal.json` (with `plates_reading_too_long`) and its meaning;
      the page refuses a title, release name, date or numbers that leave the body or the half.
      Done when the refusal test covers each and `docs/reference/refusals.md` regenerates.

## 3. The record of the change

- [ ] 3.1 `docs/reference/design.md`, `docs/reference/operations.md` and `CHANGELOG.md` describe the page and
      the refusal.
      Done when the reference bullets and the changelog entry stand and `npm run check:static` passes.

## 4. Checks

- [ ] 4.1 `tests/facts-history.test.mjs`, `tests/plates-history.test.mjs` and
      `tests/plates-history-fit.test.mjs` (new, with `tests/fixtures/history.mjs`): releases and their order,
      counts, the record, the five languages, the page's place, pagination, the refusals and no page without a
      checkout or tags; no existing page-count pin changes where no tag is reachable.
      Done when the focused tests pass.
- [ ] 4.2 `npm run check:static` passes in the lane, and the focused tests pass. The full suite is run by the
      proof.
      Done when `check:static` exits 0 and the focused tests pass.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the head lands, `dev` is published to the
  `github` remote, and the lane is retired.
