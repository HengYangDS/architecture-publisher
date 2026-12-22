## Context

See [proposal.md](proposal.md). The repository's structure page (Change `draw-the-repository-structure`) drew the
directories that hold files as rows and the parts that own files as columns on one page, refusing with
`plates_structure_page_too_long: the parts leave no room for a column` when the columns fell below the least width
(72 points). Real works do not fit: architecture-publisher has 28 parts, leaving 46.9 points a column, and ETHOS
has 42 parts and 92 directory rows. A part's name such as "Acceptance and publication" also needs more than two
lines at 72 points. Neighbouring list pages (index, history, change) already continue on further pages under the
same head.

## Goals / Non-Goals

**Goals:**

- Each part column takes the narrowest width, at least 72 points, that holds every part's name in two lines and
  its totals, directory count and numbers; the columns a page holds follow from that width.
- Rows and columns that do not fit one page continue on further pages under the same head, each page carrying
  its band of rows, its band of columns, the legend and the foot.
- Refusals remain for content that does not fit the body at all.

**Non-Goals:**

- No change to the record (`whereaboutsOf`), the words or the ordering of rows and columns.
- No change to the other pages' pagination or to a plate's figure.

## Decisions

### D1. The column width follows the content

- A `fits(width)` test holds when every part's name takes at most two lines in `width - 8pt`, every unbreakable
  piece of a name is at most `width - 8pt`, every totals and directory string at most `width - 8pt`, and every
  number beside a bar at most `width - 10pt`.
- The column width is the least width at or above 72 points where `fits` holds, found by bisection between 72
  points and the room the rows leave; when `fits` does not hold at the full room the width stays at 72 points and
  the checks below refuse.
- The columns per page are `min(count, floor(room / need))` at least one; the drawn column width is
  `room / per-page`, so the columns share the room equally and the last page's few columns align with the others.
- Applies to: `src/overview/house.typ` (`_whereabouts-page`).

### D2. Rows and columns continue on further pages

- Rows per page are `floor(room / least-pitch) + 1` at least one; the pitch is `min(28pt, room / (rows - 1))`.
- Pages run over the row bands first and the column bands within each: a row band repeats across its column
  pages, and each page repeats the head (title and lead), its directory rows, its column headings and the legend.
  A band of rows and a band of columns with no cell between them takes no page, so a work whose parts each stand
  in one directory does not gain blank pages; a row band of only forking ancestors (no cell at all) still takes
  one page so its rows are not lost. The first page's heading stays bookmarked `<archpub-whereabouts>`;
  the foot is set on each page as for every page.
- A line joins the topmost and bottommost directory of the page's row band a part places files in.
- Applies to: `src/overview/house.typ` (`_whereabouts-page`).

### D3. The refusal

- When the room leaves less than 72 points for one column, or the room holds less than one row at the least
  pitch, the build refuses with `plates_structure_page_too_long`, as before.
- A part's name over two lines in the room the rows leave, an unbreakable piece, totals, directory count or
  numbers wider than that room, and a legend wider than the body are refused.
- Applies to: `src/overview/house.typ`, the spec.

### D4. Tests

- The structure page tests gain a case with more parts than one page holds and a case with more rows than one
  page holds: the band continues on further pages, each page carries the head, its rows or columns and the
  legend, and the index follows the last page.
- The fit tests keep the refusals that still apply and check that many parts and wide totals widen the columns
  and continue on further pages instead of refusing.
- Applies to: `tests/plates-whereabouts.test.mjs`, `tests/plates-whereabouts-fit.test.mjs`.

## Risks / Trade-offs

- [A wide name widens every column of the page, so fewer columns fit a page] → the columns stay aligned and the
  parts continue on further pages.
- [Deliveries with many parts or rows gain pages, so their page count and bytes change] → expected; the manifest
  records the page count.
- [The legend names every mark the structure page draws somewhere, though a row band may draw none of a mark, such
  as a line for a part with one cell in that band] → accepted; the legend words stay one set for the page.
