## Why

The queue item `page-figures` asks that the page's diagrams be laid out by the publisher: a guide's diagram file
states parts and relations and no position, size, row, column, repository or pin, the publisher lays out each kind
and refuses a file that places anything, and the published works' files lose what they placed. The publisher's part
was finished on 2026-11-25. The works' part landed in the publications on 2026-12-11 (`2d2ad75`, which removed the
603 keys the publisher sets from the guides' diagrams), and no Change has marked the item finished since.

## What Changes

- The product contract marks `page-figures` finished, and its notes say when the last step landed and what was read
  to show it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The item's behaviour was specified and built by its earlier Changes; this one records that the item is met, so
`.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `docs/product-contract.md`. No source or test.

Queue: `page-figures`.
