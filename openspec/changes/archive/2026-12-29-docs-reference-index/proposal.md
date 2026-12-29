## Why

The second content-audit pass found the reference index missing two pages that the directory holds, `design.md`
and `lines.md`, and the documentation index naming only part of the references. A reader who trusts either index
misses pages.

## What Changes

- The reference index lists the design system and the line values.
- The documentation index's reference entry names the reference sections instead of an incomplete list.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

`product-identity`: every section index lists every page its directory holds.

## Impact

`docs/reference/README.md`, `docs/README.md`, and the `product-identity` specification.

Queue: `maintenance`.
