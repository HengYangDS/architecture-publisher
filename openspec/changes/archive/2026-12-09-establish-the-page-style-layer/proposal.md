## Why

A page style is the house's whole drawing language: its faces, its palette, its frame and foot, its cards, its line
weights and its naming convention. Today those choices are the product's source, in `src/house.json` and the classes
that read it, stated in one place with no way for a model to name another. The design of 2026-12-09
(`build/review/20261209-style-layer/DESIGN.md`) settled that the house holds named styles, that the present product is
the first of them (「考工」, `register`), and that a model names one in `edition.style`. This Change builds the layer
that holds them and nothing on top of it: one style, the present one, declared where the others will join. The owner
directed it on 2026-12-09 (「开第 1 步，立样式层」).

Queue: `maintenance`.

## What Changes

- `src/house.json` gains `styles`, a table of the house's page styles in the house's order. Its one member, `register`,
  declares nothing, which means the house's own values for every item a style may set.
- A model MAY name its print edition's page style in `edition.style`. The name SHALL be one of the house's styles; any
  other name is refused with `model_style_unknown`, and the message lists the names the house holds. An edition that
  names none takes the first style, as `palette` already defaults.
- The published schema states `edition.style` and fills its enumeration from `house.json` through
  `tools/docs/references/model.mjs`, as it already fills the palette's, so the house's table is the one statement of
  which styles exist.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `architecture-model`: "Edition palette" becomes "Edition style and palette", and states the optional `edition.style`
  and its refusal beside the palette it already states.

## Impact

`src/house.json`, `src/model/edition.mjs`, `src/model/schema.json`, `src/refusal.json`, `tools/docs/references/model.mjs`,
`docs/reference/model.md`, `docs/reference/refusals.md`, and the tests `edition-style`, `model-input`, `one-source-tokens`
and `poster-part`.

No delivered byte changes: the one declared style declares nothing, so every house value is as it was, and an edition
that names no style draws as it does today.
