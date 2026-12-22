## Why

The queue item `carriers` asks for figures of the edition's own for what a work covers beyond its structure, each
drawn from what the model states and none from positions its author gives; first, from what the product already
reads: the structure of its repository, an important part opened, its history in time and the change between two
pins. The structure page, the opened part page and the history in time page landed on 2026-12-22
(`draw-the-repository-structure`, `open-an-important-part`, `draw-the-history-in-time`). The product reads the
releases reachable from the pin and, through the binding, each part's files and bytes at the pin; it does not yet
read what changed between the pin and the release before it. The `structure-and-change` prototype of 2026-11-15
([prototypes of the edition's figures](../../../../docs/research/figure-prototypes.md), round 3) drew a measured
change between two releases: files kept, altered, added and removed, with their bytes before and after.

## What Changes

- The plates gain one page after the history in time page and before the index, headed by its title and a lead
  and bookmarked, no row of the contents: the change between the pin and the release before it, one row for each
  part that owns a file at either pin, with the part's bytes at the two pins and the counts of its files kept,
  altered, added and removed. The rows take the pages they need, as the index's do.
- `src/sources/change.mjs` (new) finds the earlier pin and, through the scope's ownership at both pins, each
  part's files kept, altered, added and removed and its bytes at each pin; `platesRecord` gains `change` (null
  without a checkout or without an earlier release); `src/plates/change.mjs` (new) builds the page's record and
  `src/plates/change-words.mjs` (new) holds its words in en, zh-CN, zh-TW, es and ko.
- `plates_change_page_too_long` (with `plates_reading_too_long`): a title or lead wider than the body, or a row
  whose part name, bytes words or counts words do not fit the half, is refused.
- Every delivery built with a checkout holding an earlier release gains one or more pages, so its page count and
  bytes change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

`edition-delivery`: adds the change between two pins page, the files it compares and the fit of its rows, and
modifies "Print plates" for the page.

## Impact

`src/sources/change.mjs`, `src/plates/change.mjs`, `src/plates/change-words.mjs`, `src/plates/record.mjs`,
`src/plates/words.mjs`, `src/build.mjs`, `src/overview/house.typ`, `src/refusal.json`, `docs/reference/design.md`,
`docs/reference/refusals.md`, `docs/reference/operations.md`, `CHANGELOG.md`, and the tests under `tests/`.

Queue: carriers
