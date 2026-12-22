## Why

The queue item `carriers` asks for figures of the edition's own for what a work covers beyond its structure, each
drawn from what the model states and none from positions its author gives; first, from what the product already
reads: the structure of its repository, an important part opened, its history in time and the change between two
pins. The structure page landed on 2026-12-22 (`draw-the-repository-structure`). The product reads at the pin each
part's owned files with their bytes and age bands, each relation's ends, label and cited files, and each part's
kind and details; no page yet opens one part: its files by name and the file that carries each relation. The
Part Plate prototype of 2026-11-15 ([prototypes of the edition's figures](../../../../docs/research/figure-prototypes.md),
round 3, `local-expansion`) was kept to build first: the part opened on its own plate lists its files by name and
the file that carries each relation; the round 4 system keeps it, and the contract's end state names "a plate of
its own that lists its files and the file that carries each relation" as the part's third size.

## What Changes

- The plates gain one page after the plates (and after the repository's structure page, where that stands) and
  before the index, headed by its title and a lead and bookmarked, no row of the contents: one part opened, chosen
  by rule from what the model states, with its kind and counts, its details, a row for each file it owns (its
  path, a bar of its bytes on one scale with the number in KB, its age band) and a column for each relation that
  starts or ends at it (the other part, the relation, which way it runs) with a dot in each file row of the part
  that the relation cites.
- `platesRecord` gains `opened` (null without a checkout or with no part owning a file); `src/plates/opened.mjs`
  and `src/plates/opened-words.mjs` are new; the KB text is held in one module for both pages (`src/plates/sizes.mjs`).
- `plates_opened_part_too_long` (with `plates_reading_too_long`): files at their least pitch, a file's path or a
  relation's heading over its column, relation columns at their least width, the numbers and bands in their
  columns, or a legend wider than the body are refused.
- Every delivery built with a checkout whose parts own files gains one page, so its page count and bytes change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

`edition-delivery`: adds the opened part page, the part it opens, its files, its relations, its fit and its legend,
with their scenarios, and modifies "Print plates" for the page.

## Impact

Changed: `src/plates/record.mjs`, `src/plates/words.mjs`, `src/plates/whereabouts.mjs`, `src/overview/house.typ`,
`src/refusal.json`, `docs/reference/design.md`, `docs/reference/refusals.md`, `docs/reference/operations.md`,
`CHANGELOG.md`.

Added: `src/plates/opened.mjs`, `src/plates/opened-words.mjs`, `src/plates/sizes.mjs`,
`tests/plates-opened-part.test.mjs`, `tests/plates-opened-part-fit.test.mjs`, `tests/fixtures/opened-part.mjs`,
the Change's documents.

Queue: `carriers`.
