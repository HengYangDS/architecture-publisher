## Why

The owner read pages 17 to 28 of the published ETHOS edition (`ethos.pdf`, 2026-12-23) and found the repository's
structure and history pages visually unusable (「考工以及其他样式中，仓库结构和历史 milestone 部分视觉效果非常差」).
The repository's structure page is a 38 by 92 matrix at 4.1 percent density cut into nine pages, most cells drawn
as bars shorter than a point, with no page identity and one long path setting every column's width. The history
page is a two-column list of 45 releases with no time axis, whose first row's cumulative count shares the
incremental scale. The change page prints 34 rows of zeros before the four parts that changed. None of the pages
answers its own question, and the section has no place in the book. The product contract's queue holds `carriers`
as its first unfinished item.

## What Changes

- Set the four repository pages as one named section, «仓库» with four numbered questions: the repository's
  structure, an important part opened, the history in time, and the change between two pins. Each page carries its
  question and a one-sentence answer made from the record's counts and dates, and its continuation names its rows'
  or columns' range. The contents lists the section's four questions.
- Replace the repository's structure page's paged matrix with two registers on one axis: a shared-directories
  register and a parts register, each part with a bar of its total bytes and its directories with bytes; a matrix
  is kept only when the whole grid fits one page and its density is at least 0.20. The opened part page keeps its
  small matrix and gains an answer and spacing. The history page gains one shared date axis with a lane per
  release family and declared scale (linear, square root or log1p), with a precise list under it; the first
  cumulative release is kept out of the incremental scale. The change page puts changed parts first, states exact
  byte differences, sums unchanged parts once, and closes its account with the whole tree.
- Records of the four pages carry facts, deterministic selection and scale declarations, not layout values.
  A shared carrier shell and per-style tokens in `house.json` draw all four pages in the six styles with the same
  record; `drawing` gains the carrier page's own sheet block and page number when its foot is a sheet.
- Gates refuse a carrier page with no answer, a sparse matrix over its density threshold, an undeclared scale, a
  mark below 2 points for a non-zero value, zero rows, a row without its ancestors, and an unbalanced page.

**BREAKING**: the delivered pages and bytes change for every work with a checkout (page count, contents, manifest
page count and bookmarks shift).

Out of scope: any new model field, author-given positions, the portrait edition, and the other open queue items.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

`edition-delivery`: the repository's structure page, its rows, columns, fit and legend; the opened part page; the
history in time page, the releases it lists and its fit; the change between two pins page, the two pins it
compares and its fit.

## Impact

`src/plates/whereabouts.mjs`, `src/plates/history.mjs`, `src/plates/change.mjs`, `src/plates/record.mjs`,
`src/plates/*-words.mjs`, `src/sources/change.mjs`, `src/overview/house.typ`, `src/house.json`, their tests under
`tests/`, the contents and reading pages whose rows change, and the edition-delivery specification. Published
works rebuilt from this change take new page counts and bytes.

Queue: `carriers`.
