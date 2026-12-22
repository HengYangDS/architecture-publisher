## Why

The queue item `carriers` asks for figures of the edition's own for what a work covers beyond its structure, each
drawn from what the model states and none from positions its author gives; first, from what the product already
reads: the structure of its repository, an important part opened, its history in time and the change between two
pins. The product reads the files each part owns at the pin, their bytes and their directories; no page yet answers
where in the repository each part lives. The Whereabouts prototype of 2026-11-15 (figure-prototypes) ranked first
of its territory: rows are directories, columns parts, a bar for the bytes each part holds directly in each
directory.

## What Changes

- The plates gain one page of the repository's structure after the plates and before the index, headed by its
  title and a lead and bookmarked, no row of the contents: rows are the directories that hold a part's files at the
  pin (with the forking ancestors that lead to them), columns are the parts that own files; a bar is the bytes a
  part places directly in a directory on one scale, the part's largest directory dark, a line joins its topmost
  and bottommost directory, and a shared directory says how many parts place files directly in it; the legend
  under the rows states each mark the page draws in the page's words, in the five languages.
- `platesRecord` gains `whereabouts` (null without a checkout or with no part owning a file);
  `src/plates/whereabouts.mjs` and `src/plates/whereabouts-words.mjs` are new; `house.typ` gains
  `_whereabouts-page`.
- `plates_structure_page_too_long` (with `plates_reading_too_long`): rows at their least pitch, columns at their
  least width, a part's name over two lines or an unbreakable piece wider than its column, totals, directory
  counts or the numbers beside its bars wider than their column, or a legend wider than the body are refused.
- Every delivery built with a checkout whose parts own files gains one page, so its page count and bytes change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

`edition-delivery`: adds the repository's structure page, its rows, its columns, its legend and its fit, with
their scenarios, and modifies "Print plates" for the reading and structure pages.

## Impact

Changed: `src/plates/record.mjs`, `src/plates/words.mjs`, `src/overview/house.typ`, `src/refusal.json`,
`docs/reference/design.md`, `docs/reference/refusals.md`, `docs/reference/operations.md`, `CHANGELOG.md`, and
`tests/fixtures/record-facts.mjs`.
Added: `src/plates/whereabouts.mjs`, `src/plates/whereabouts-words.mjs`, `tests/plates-whereabouts.test.mjs`,
`tests/plates-whereabouts-fit.test.mjs`, `tests/fixtures/whereabouts.mjs`, the Change's documents.

Queue: `carriers`.
