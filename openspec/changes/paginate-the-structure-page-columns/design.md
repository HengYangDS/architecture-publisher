## Context

See [proposal.md](proposal.md). The repository's structure page (Change `draw-the-repository-structure`) draws the
directories that hold files as rows and the parts that own files as columns on one page, refusing with
`plates_structure_page_too_long: the parts leave no room for a column` when the columns fall below the least width
(72 points). A real work with 28 or 38 parts cannot fit one page: the columns measure 46.9 and 32.0 points.
Neighbouring list pages (index, history, change) already continue on further pages under the same head.

## Goals / Non-Goals

**Goals:**

- One page holds as many part columns as fit at the least column width; the rest continue on further pages under
  the same head, each page carrying the rows, the legend and the foot.
- A single part column still needs the least width; the refusal remains for a left column that leaves none.

**Non-Goals:**

- No change to the record (`whereaboutsOf`), the words or the ordering of rows and columns.
- No change to the other pages' pagination or to a plate's figure.

## Decisions

### D1. Columns continue on further pages

- The columns per page are `floor((body - gutter - cols-left) / least-column)`, at least one; the column width is
  `(body - gutter - cols-left) / per-page` and is the same on every page, so the last page's few columns align
  with the others.
- Each page repeats the head (title and lead), the directory rows and the legend; the first page's heading stays
  bookmarked `<archpub-whereabouts>`; the last page's foot is set by `plates()` as for every page.
- Applies to: `src/overview/house.typ` (`_whereabouts-page`).

### D2. The refusal

- When the rows' left column leaves less than the least width for one part column, the build refuses with
  `plates_structure_page_too_long: the parts leave no room for a column`, as before.
- The checks of a part's name, totals, directories, numbers and legend stay against the page's column width and
  the body.
- Applies to: `src/overview/house.typ`, the spec.

### D3. Tests

- The structure page tests gain a case with more parts than one page holds: the columns continue on further
  pages, the continued page carries the head, the rows and the legend, and the index follows the last page.
- The fit tests keep the refusals that still apply (rows, one column without the least width, a name or totals
  too wide, the legend wider than the body) and drop the expectation that many parts alone are refused.
- Applies to: `tests/plates-whereabouts.test.mjs`, `tests/plates-whereabouts-fit.test.mjs`.

## Risks / Trade-offs

- [A page with many rows and many parts repeats the rows on each page] → the rows fit the body at their least
  pitch as before; a work with too many rows is still refused.
- [Deliveries with many parts gain pages, so their page count and bytes change] → expected; the manifest records
  the page count.
