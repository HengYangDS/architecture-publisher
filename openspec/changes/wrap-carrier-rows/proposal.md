## Why

The carriers redesign (`carriers-repository-pages`, landed as `5fb81b94`) was checked on small fixtures only. Rebuilding
the twelve published deliveries with that head refused eleven of them with `plates_structure_page_too_long` or
`plates_change_page_too_long`: a shared-directory row of a real work names more parts than half a page holds, a part's
directory line lists more directories than one line holds, and the change page's summary sentence names more unchanged
parts than the body holds. Each guard refused text that could wrap within its column at the house's small size.

## What Changes

- The shared-directories register wraps the count-and-parts line within the body width; each row grows by the lines it
  wraps, and the register paginates by measured heights.
- The parts register wraps a part's directory line within its half; a row grows by the lines it wraps, and the
  pagination uses each row's measured height.
- The change page wraps its summary and account notes within their half and paginates by each item's measured height.
- Each of the three refuses only an unbreakable piece wider than its column, never a line that wraps.

**BREAKING**: none for models that fit; the delivered pages of works whose rows wrap change their row heights and page
count.

Out of scope: shrinking text below the house's small size, changing the records, and the deferred carrier items.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

`edition-delivery`: the fit and column-width requirements of the repository's structure page and the change page's rows
fit.

## Impact

`src/overview/house.typ`, `tests/plates-whereabouts-fit.test.mjs`, `tests/plates-change-fit.test.mjs`, and the
`edition-delivery` specification.

Queue: `carriers`.
