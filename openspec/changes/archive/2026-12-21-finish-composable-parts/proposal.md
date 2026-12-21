## Why

The queue item `composable-parts` asks that a part be a card of regions that compose — its outline, its name and
kind, the strip of what it owns, its counts and its details, each drawn where the part has the fact — that the
words of a measure be made from its fact, that a kind's icon stand by its label on the card, that a plate's key
keep the strip and the lines, and that one page at the front teach how the figures are read. The Change
`draw-the-reading-page` built the last piece and landed on the publisher's `dev` on 2026-12-21; the earlier pieces
landed through Changes such as `draw-a-part-as-one-card` and `name-a-measure-by-its-fact`. The item's tasks leave
the contract's tick to a follow-up Change.

## What Changes

- `docs/product-contract.md` ticks `composable-parts` and carries a dated note naming the Change that completed it,
  what the item now is, and where the reading page is recorded.
- `CHANGELOG.md`'s `[Unreleased]` says the item is finished.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The item's behaviour was specified and built by its Changes; this one records that the item is met, so
`.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `docs/product-contract.md` and `CHANGELOG.md`; added: `openspec/changes/finish-composable-parts/`. No source,
test or delivered byte.

Queue: `composable-parts`.
