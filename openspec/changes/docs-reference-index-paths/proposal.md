## Why

A read-only audit of the reference pages against the checkout found three statements that still say the edition's
index states source paths, which the product stopped doing on 2026-12-05 (the tests hold "no page states a source
path"; `src/plates/record.mjs` says no entry lists one) and whose `indexPaths` limit left `src/house.json` on
2026-12-07 (`410e2529`):

- `docs/reference/operations.md` lists the index's paragraphs as ending with the paths a part claims, each a link
  to the source at the pin, at "the house's `indexPaths` at most".
- `docs/reference/operations.md` says a card's title links to its component's paragraph in the index, whose paths
  link to the source at the pinned revision.
- `docs/reference/product-contract.md` words the finished item `parts-index` with the same path links.

## What Changes

- The index paragraph in the operations reference names its kind, plates, details and relations and no source path.
- The PDF link sentence says a card's title links to its paragraph and the index's entries state no source path.
- The `parts-index` item in the product contract drops the path links.

No requirement changes; `.openspec.yaml` sets `skip_specs: true`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

Changed: `docs/reference/operations.md` and `docs/reference/product-contract.md`. No source or test.

Queue: `maintenance`.
