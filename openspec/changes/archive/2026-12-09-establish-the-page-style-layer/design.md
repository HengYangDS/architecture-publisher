## Context

See [proposal.md](proposal.md). The design of 2026-12-09 (`build/review/20261209-style-layer/DESIGN.md`, not in this
checkout) settled that the five things a reader sees on a plate — style, composition, parts, line types and palette —
are not five free axes: a style is a complete drawing language that absorbs the plate's part drawing, its line drawing,
its frame, its faces, its note and table conventions, its key layout, its default palette, and which compositions it
supports. Only the carrier and the style are chosen independently. The design named seven styles, the product today
being the first. This Change builds the table that holds styles and the model field that names one, and declares the
first. The other six join each in its own Change with its samples, after the owner accepts its design.

`palette` is the precedent this Change follows in the model: an optional `edition` field, one of the house's named
values, refused by name with the names listed, and given a published schema whose enumeration the reference writer
fills from the house's table so the values are stated once.

## Goals / Non-Goals

**Goals:** the house's page styles stated once, in `src/house.json`, with the present product declared as the first;
a model able to name one, refused by name when it names none the house holds; every delivered byte as it is today.

**Non-Goals:** the other six styles and their samples; fonts shipped with the product; a class reading a style's
declared values; any composition, part or line the present product does not draw. Those are later Changes of the
queue item `palettes-and-styles`, each resting on its own accepted design.

## Decisions

1. **The styles are a table in `src/house.json`, not a second file.** Rests on: the house already holds the palettes,
   the faces, the frame, the figure's appearance and the sizes a plate is set by, and a style declares exactly those.
   Considered: `src/styles.json` beside the house, which would split one drawing language across two tables and make a
   style's palette and its faces sit in different files. Chosen because: one table whose keys a style overrides is the
   shallowest form of "a style declares its differences from the house's own". Applies to: `src/house.json`.
2. **The first style declares nothing.** Rests on: the design's rule that a style writes only its differences, so an
   item a style omits is the house's value with no hidden blank. Chosen because: `register: {}` is then literally "the
   present product", and the byte-identity proof is the statement that the layer is a pure refactor. When the second
   style joins it will write its differences and nothing else. Applies to: `src/house.json` and, in the Change that
   adds a style, the class that reads it.
3. **The style is read where the palette is read.** Rests on: `palette` is the field a model names an edition's look by,
   and a style is the same kind of choice. Chosen because: `readStyle` beside `readPalette` in `src/model/edition.mjs`
   gives the field the same validation, the same frozen result and the same refusal shape, and `STYLES` beside
   `PALETTES` gives the order the schema's enumeration and the default are taken from. Considered: validating the style
   in the loader that reads the schema, which the palette does not do and which would make two validators for one
   object. Applies to: `src/model/edition.mjs`, `src/model/schema.json`, `src/refusal.json`.
4. **The schema's enumeration is filled from the house's table.** Rests on: `tools/docs/references/model.mjs` already
   fills the palette's, the categories' and the languages' enumerations from their tables, and refuses a schema that
   does not hold the enumeration it is told to fill. Chosen because: writing seven style names into the schema would
   state "which styles exist" twice, and the second copy would drift the moment a style joins. The schema now states
   the enumeration's place and the writer states its members, so a check of generated inputs refuses a schema whose
   enumeration differs from `house.json`. Considered: leaving the seven names in the schema and refusing the six that
   are undeclared at load, which would make the schema claim styles the house does not hold. Applies to:
   `tools/docs/references/model.mjs`, `src/model/schema.json`.
5. **No field reaches the delivery's manifest for a style.** Rests on: the design's rule to build no part that only a
   future need uses. Considered: recording the edition's style name in `manifest.edition`, which is constant
   `register` today and which no reader would consume until a second style exists. Chosen because: the manifest's
   `supplies.house` digest already changes when `house.json` changes, so nothing about the delivery is hidden; the
   name joins the manifest in the Change whose class reads a style. Applies to: `src/style.mjs`, unchanged.

## Risks / Trade-offs

- A model that today writes `edition.style` expecting the field to be unknown now has its value read: it is refused
  with `model_style_unknown` unless it names `register`, where before the field itself was refused as unknown
  (`model_field_unknown`). The refusal is still a refusal and its path is still `/edition/style`; the code differs. No
  published work names `edition.style`.
- `register: {}` declares no value, so the layer's correctness rests on the byte-identity proof rather than on a test
  that a style's value reaches a plate. That proof is the acceptance of this Change; the Change that adds a style with
  values carries the test that its values reach the class.

## Migration Plan

None. The field is optional and defaults to the first style, which declares nothing; no model, no delivery and no
published work changes.
