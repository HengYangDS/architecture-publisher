# Tasks

## 1. The data and the words

- [x] 1.1 `src/sources/history.mjs` (new): read the tags reachable from the pin, one release per commit by highest
      version, oldest first, each with its commit date, the commits since the release before and the files changed.
      Met 2026-12-22: `historyAt` reads reachable tags with `for-each-ref --merged`, one release per commit by
      `releaseOf`, commits by `rev-list --count` and files by `diff-tree --no-renames`; `tests/facts-history.test.mjs`
      proves reachable tags only, one release per commit, order, counts and none without tags.
- [x] 1.2 `src/plates/history.mjs` (new) and `src/plates/history-words.mjs` (new): build the record from the
      history alone, or null without a checkout, no release or no tags; words in en, zh-CN, zh-TW, es and ko.
      Met 2026-12-22: `historyOf` builds the rows, texts and ratio or null; `tests/plates-history.test.mjs` reads
      the record and the five languages.
- [x] 1.3 `platesRecord` gains `history`; `build.mjs` reads the history at the checkout when the plates are
      printed and passes it to the record; `src/plates/words.mjs` carries the history words in each language.
      Met 2026-12-22: `platesRecord` adds `history` from `historyOf(input.history, words.history)`; `build.mjs`
      reads `historyAt` at the checkout for printed plates; the record test covers present and null.

## 2. The page

- [x] 2.1 `house.typ`: `_history-page(h)` sets the rows through `_list` and `_halves` as the index's do, with the
      name, date, bar, commits words and files words, and `plates()` sets the page after the opened part page and
      before the index, bookmarked `<archpub-history>`.
      Met 2026-12-22: the page test reads the heading at page 7 after the opened page, its rows, and 80 releases
      continued on further pages before the index.
- [x] 2.2 `plates_history_page_too_long` in `src/refusal.json` (with `plates_reading_too_long`) and its meaning;
      the page refuses a title or lead, release name, date or numbers that leave the body or the half.
      Met 2026-12-22: the refusal is declared, its meaning names the title, the lead and the row's columns, the
      refusal test covers the title, the lead, the name, the date and both word columns, and
      `docs/reference/refusals.md` is regenerated. The quiet look's serif italic leads were measured
      separately (widest 808.25 pt against the body's 1504 pt) since the monograph reading page refuses Korean
      before the history page is reached.

## 3. The record of the change

- [x] 3.1 `docs/reference/design.md`, `docs/reference/operations.md` and `CHANGELOG.md` describe the page and
      the refusal.
      Met 2026-12-22: the design bullet stands before the HTML bullet, the operations page lists the history page,
      the changelog entry stands under `[Unreleased]`, and `check:static` passes.

## 4. Checks

- [x] 4.1 `tests/facts-history.test.mjs`, `tests/plates-history.test.mjs` and
      `tests/plates-history-fit.test.mjs` (new, with `tests/fixtures/history.mjs`): releases and their order,
      counts, the record, the five languages, the page's place, pagination, the refusals and no page without a
      checkout or tags; no existing page-count pin changes where no tag is reachable.
      Met 2026-12-22: the focused tests and the related regression tests (90 tests) pass; the real repository's
      56 releases typeset on two history pages before the index.
- [x] 4.2 `npm run check:static` passes in the lane, and the focused tests pass. The full suite is run by the
      proof.
      Met 2026-12-22: `check:static` exits 0, 14 of 14 spec checks passed; the focused tests pass.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the head lands, `dev` is published to the
  `github` remote, and the lane is retired.
