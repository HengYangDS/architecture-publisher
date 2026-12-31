## Why

A read-only audit of the reference pages against the checkout found one passage that no longer describes what
the product holds. The colour paragraph of `docs/reference/design.md` says a scheme states "a body, a meta and a
rule colour, an accent and a signal" and "the figure's surface, edge, exterior, boundary, retired, tint and
shadow roles". No scheme exists: a palette in `src/model/style.schema.json` holds a ground, an ink, four dye
steps and an accent, `src/house.json` names the figure's roles `card`, `cardStroke`, `outside`,
`outsideStroke`, `outsideMark`, `boundary`, `retired`, `tint` and `shadow`, and `src/model/palette.mjs` derives
the page's `paper`, `ink`, `green`, `mid`, `soft`, `rule` and `ochre` roles from a palette's own.

## What Changes

- The colour paragraph states the palette's own roles and the page and figure roles the house derives from them,
  and says where the values stand: the house's in `src/house.json`, and a work's own palette in its style file.

No requirement changes; the page describes the same product with the names the source holds.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. This corrects reference prose, so `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `docs/reference/design.md`. No source or test.

Queue: `maintenance`.
