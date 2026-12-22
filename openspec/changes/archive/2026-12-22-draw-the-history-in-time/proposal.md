## Why

The queue item `carriers` asks for figures of the edition's own for what a work covers beyond its structure, each
drawn from what the model states and none from positions its author gives; first, from what the product already
reads: the structure of its repository, an important part opened, its history in time and the change between two
pins. The repository's structure page and the opened part page landed on 2026-12-22
(`draw-the-repository-structure`, `open-an-important-part`). The product already reads at the pin its commit's
date and time, the release that tags it, and every owned file with its bytes and last-change time; it does not yet
read the releases reachable from the pin nor what each brought. The Chronicle prototype of 2026-11-15
([prototypes of the edition's figures](../../../../docs/research/figure-prototypes.md), round 3, `flow-and-time`)
ranked first of its territory: the releases of one work on a time axis, each with a bar of what it brought.

## What Changes

- The plates gain one page after the opened part page and before the index, headed by its title and a lead and
  bookmarked, no row of the contents: the repository's releases reachable from the pin, oldest first, each a row
  with its name and date, a bar on one scale for the page for the commits its release brings since the release
  before with the number of commits, and the files those commits changed. The rows take the pages they need, as
  the index's do.
- `src/sources/history.mjs` (new) reads the releases reachable from the pin and each one's commits and files
  changed since the release before; `platesRecord` gains `history` (null without a checkout or with no release
  reachable); `src/plates/history.mjs` (new) builds the page's record and `src/plates/history-words.mjs` (new)
  holds its words in en, zh-CN, zh-TW, es and ko.
- `plates_history_page_too_long` (with `plates_reading_too_long`): a title wider than the body, or a row whose
  release name, date, commits words or files words do not fit the half's columns, is refused.
- Every delivery built with a checkout that holds a release tag gains one or more pages, so its page count and
  bytes change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

`edition-delivery`: adds the history in time page, the releases it lists, and the fit of its rows, and modifies
"Print plates" for the page.

## Impact

`src/sources/history.mjs`, `src/plates/history.mjs`, `src/plates/history-words.mjs`, `src/plates/record.mjs`,
`src/plates/words.mjs`, `src/build.mjs`, `src/overview/house.typ`, `src/refusal.json`, `docs/reference/design.md`,
`docs/reference/refusals.md`, `docs/reference/operations.md`, `CHANGELOG.md`, and the tests under `tests/`.

Queue: carriers
