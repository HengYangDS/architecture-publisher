## Why

The repository's structure page draws one column for each part that owns files on one page. Real works have more
parts than one page holds at the least column width (72 points): the architecture-publisher sample has 28 parts
and the ETHOS sample 38, whose columns measure 46.9 and 32.0 points, so the build refuses with
`plates_structure_page_too_long: the parts leave no room for a column` at `house.typ` (reproduced on
`publications/architecture-publisher/en` at pin `6163167a`). The page should continue its columns on further
pages, as the history, change and index pages continue their rows.

## What Changes

- `src/overview/house.typ` (`_whereabouts-page`): as many part columns as fit at the least column width stand on a
  page; the rest continue on further pages under the same head, each page carrying the directory rows, the legend
  and the foot. The column width is the same on every page. A page with one column at least stays required: the
  refusal stands when the rows' left column leaves less than the least width for a single part column.
- `edition-delivery` spec: the structure page is one or more pages; its columns continue on further pages; the
  fit refusal names one column and the least width.
- Tests: the structure page paginates many parts and the fit tests refuse a single column without the least
  width; existing page-count pins stay where the columns fit one page.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

`edition-delivery`: the repository's structure page may take more than one page and its columns continue on
further pages; its fit refusal applies when one column cannot hold the least width.

## Impact

`src/overview/house.typ`, `openspec/specs/edition-delivery/spec.md` (through this Change's delta),
`docs/reference/design.md`, `docs/reference/operations.md`, `docs/reference/refusals.md` (meaning only, if
reworded), `CHANGELOG.md`, and the structure page tests under `tests/`.

Queue: maintenance.
