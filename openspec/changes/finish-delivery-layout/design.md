## Context

The queue item `delivery-layout` (see [the product contract](../../../docs/product-contract.md)) asks for a
delivery laid out by kind. The Change `delivery-layout` (archived 2026-12-21) built it: the print edition
`<model id>.pdf`, the page `<model id>.html` and `manifest.json` stand at the top; the overview's page is
`images/overview.png` and `images/overview-<width>.png` at other widths; each plate's page stays
`images/NN-<view>.png` and its figure `figures/NN-<view>.png` and `.svg`; the model, the pinned data and the reader
file move into `data/` as `data/model.json`, `data/<model id>.json` and `data/<model id>.md`; the manifest records
delivery version 11. A model whose id is `model` or `colophon` is refused with `delivery_name_taken`; `manifest`
and `acceptance` are accepted. The names come from one table, `src/delivery.json`, and the operations reference is
generated from it.

The Change's full ETHOS proof passed on its archived head `bdf3322f`, it landed to `dev`, `dev` was published to
the `github` remote, and the lane was retired. Its archived tasks leave the contract's tick to a follow-up Change.

## Goals / Non-Goals

**Goals:**

- The contract ticks `delivery-layout`, with a dated note naming the Change, the delivery version and where the
  names are recorded.
- The changelog says the item is finished.

**Non-Goals:**

- Any change to the publisher, its tests or the published works: the layout is in place.
- A spec delta: `skip_specs: true`.

## Decisions

**The note is dated 2026-12-21 and names the Change and its archive commit.** The contract marks an item finished
with a dated note; the note stands after the note of `page` of the same day.

**The changelog bullet sits under `Added` beside the note for `page`.** The feature bullets under `Changed`
already describe the new layout; this bullet records that the queue item is finished.

## Risks / Trade-offs

- None beyond a documentation edit. Rollback is the revert of this Change's commit.

## Rests on

`docs/reference/operations.md`, `docs/reference/data.md`, `CHANGELOG.md`.
