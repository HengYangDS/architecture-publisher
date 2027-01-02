## Why

Two research pages state something the product no longer holds. `docs/research/static-architecture-pictures.md`
says "The product has four built-in palettes (indigo, persimmon, soot, patina)", but the house has had eight since
2026-12-14 (`baed087e`, gromwell, lavender, chestnut and kariyasu added). `docs/research/portrait-page-form.md` is a
composition brief for the portrait booklet and carries no note that the booklet was set aside on 2026-12-13 and left
the product in 0.28.0, so its page still reads as a form the product draws.

## What Changes

- `docs/research/static-architecture-pictures.md`: the palette sentence names the eight built-in palettes the house
  declares today.
- `docs/research/portrait-page-form.md`: gains an `Amended 2027-01-02:` note after the opening paragraph saying the
  booklet left the product in 0.28.0 and the brief stays as the record of its composition.

No requirement changes; `.openspec.yaml` sets `skip_specs: true`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

Changed: `docs/research/static-architecture-pictures.md`, `docs/research/portrait-page-form.md`. No source or test.

Queue: `maintenance`.
