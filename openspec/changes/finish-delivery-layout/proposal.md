## Why

The queue item `delivery-layout` asks that a delivery be laid out by kind: the print edition, the page and the
manifest at its top; each page's image in `images/`, named by what it shows; the model, the pinned data and the
reader file in `data/`. The Change `delivery-layout` built it and landed on the publisher's `dev` on 2026-12-21;
the archived tasks leave the contract's tick to this Change: "After the change lands, the contract's
`delivery-layout` item is ticked with a dated note naming the Change."

## What Changes

- `docs/product-contract.md` ticks `delivery-layout` and carries a dated note naming the Change that built it, what
  it delivered and where the names are recorded.
- `CHANGELOG.md`'s `[Unreleased]` says the item is finished.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The item's behaviour was specified and built by `delivery-layout`; this one records that the item is met, so
`.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `docs/product-contract.md` and `CHANGELOG.md`; added: `openspec/changes/finish-delivery-layout/`. No source,
test or delivered byte.

Queue: `delivery-layout`.
