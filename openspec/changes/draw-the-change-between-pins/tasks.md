# Tasks

## 1. The data and the words

- [x] 1.1 `src/sources/change.mjs` (new): find the earlier pin (the newest release reachable from the pin whose
      commit is not the pin's), resolve each component's owned files at both pins through `ownershipAt`, and
      classify them kept, altered, added or removed with the bytes of each pin.
      Met 2026-12-22: `pagesAt` reads the history once for both pages, takes the newest release whose commit is
      not the pin's, resolves ownership at both pins and reads each owned file's blob and bytes through
      `blobsAt` in `src/sources/bind.mjs`; `tests/facts-change.test.mjs` proves the two pins, the four counts and
      bytes, a path with spaces, annotated tags on one commit, and none without an earlier release.
- [x] 1.2 `src/plates/change.mjs` (new) and `src/plates/change-words.mjs` (new): build the record from the change
      alone, or null without a checkout or an earlier release; words in en, zh-CN, zh-TW, es and ko.
      Met 2026-12-22: `changeOf` builds the rows, bytes words and counts words, or null without a change or
      without a part owning a file; `tests/plates-change.test.mjs` reads the record and the five languages.
- [x] 1.3 `platesRecord` gains `change`; `build.mjs` reads the change at the checkout when the plates are
      printed and passes it to the record; `src/plates/words.mjs` carries the change words in each language.
      Met 2026-12-22: `platesRecord` adds `change` from `changeOf(model, input.change, words.change)`;
      `build.mjs` reads `changeAt` with the history in one lazy `pages` thunk for printed plates (500 effective
      lines); the record test covers present and null.

## 2. The page

- [x] 2.1 `house.typ`: `_change-page(c)` sets the rows through `_list` and `_halves` as the index's do, with the
      name, bytes at the two pins and the four counts, and `plates()` sets the page after the history page and
      before the index, bookmarked `<archpub-change>`.
      Met 2026-12-22: the page test reads the heading at page 8 after the history page and before the index, its
      rows, and 80 parts continued on further pages before the index.
- [x] 2.2 `plates_change_page_too_long` in `src/refusal.json` (with `plates_reading_too_long`) and its meaning;
      the page refuses a title or lead, part name, bytes words or counts words that leave the body or the half.
      Met 2026-12-22: the refusal is declared, its meaning names the title, the lead and the row's columns, the
      refusal test covers the title, the lead, the name, the bytes words and the counts words, and
      `docs/reference/refusals.md` is regenerated.

## 3. The record of the change

- [x] 3.1 `docs/reference/design.md`, `docs/reference/operations.md` and `CHANGELOG.md` describe the page and
      the refusal.
      Met 2026-12-22: the design bullet stands after the history page bullet, the operations page lists the change
      page and stays at 500 non-blank lines, the changelog entry stands under `[Unreleased]`, and `check:static`
      passes.

## 4. Checks

- [x] 4.1 `tests/facts-change.test.mjs`, `tests/plates-change.test.mjs` and `tests/plates-change-fit.test.mjs`
      (new, with `tests/fixtures/change.mjs`): the two pins, the files and bytes, the record, the five languages,
      the page's place, pagination, the refusals and no page without a checkout or an earlier release; no
      existing page-count pin changes where no earlier release is reachable.
      Met 2026-12-22: the three new suites (15 tests) pass, and the module-boundary test passes after
      `shortRevision` moved to the plates layer.
- [x] 4.2 `npm run check:static` passes in the lane, and the focused tests pass. The full suite is run by the
      proof.
      Met 2026-12-22: `check:static` exits 0, 14 of 14 spec checks passed; the focused tests pass.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the head lands, `dev` is published to the
  `github` remote, and the lane is retired.
