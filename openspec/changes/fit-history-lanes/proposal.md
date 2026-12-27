## Why

Rebuilding the twelve published deliveries at `75450a62` and reading the rebuilt editions showed the history page's
family lanes compressed below a legible pitch on works with many release families: filmkit has 53 families and
architecture-publisher 34, so the lane height fell from 24 points to 3.4 points and the family labels overlapped.
The history page's fit requirement already refuses labels that do not fit their band, but the layout shrank the band
instead of holding the pitch.

## What Changes

- The lane height keeps a least pitch of 15 points; when the number of families leaves no room at that pitch, each
  release's lane is grouped by its series, the family name before its first point, and the answer counts the lanes
  drawn.
- When even the series leave more lanes than the band holds at that pitch, the page is refused with
  `plates_history_page_too_long`.

**BREAKING**: none; the page count and lane labels of works with more than twelve families change.

Out of scope: changing the releases, the scale, the list or the marks.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

`edition-delivery`: the history page's family lanes and the history page's rows fit.

## Impact

`src/plates/history.mjs`, `src/plates/carrier-rules.mjs`, `src/overview/house.typ`, `tests/plates-history.test.mjs`,
`tests/plates-history-fit.test.mjs`, `tests/carrier-rules.test.mjs` and the `edition-delivery` specification.

Queue: `carriers`.

Rests on: `docs/research/carriers-committee-2026-12-27.md`, whose committee set the history page's family lanes.
