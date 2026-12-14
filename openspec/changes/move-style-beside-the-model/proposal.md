## Why

The queue item `palettes-and-styles` opens with "style moves beside the model". A model states what a system is; how
its plates look is a separate choice, and today the two share one file. The cost shows in the published works: each
of the six works holds its model twice, once for each language, and the two copies state the same palette and the
same icon for every kind (read 2026-12-14 in the publications at `e1a0621e`). The look is written twice and can drift
apart; nothing but the author's care keeps the copies equal. The look is also about to grow: the drawing style adds a
design letter for each kind and two page styles, `drawing` and `monograph`.

## What Changes

- **BREAKING** The model format goes from version 4 to version 5.
- A work's look moves to a style file, a JSON file beside the model that both languages of a work can share. It holds
  the house page style the work is set in, its palette, and for each kind its icon and, once the drawing style lands,
  its design letter.
- A model names its style file by a relative path in `style`, as it names its guide in `guide`. A model that names
  none is drawn in the house's first page style, the default palette and each category's icon, as a version 4 model
  that stated none is today.
- A kind's `category` stays in the model: it says whether the kind's parts lie outside the described system, which
  decides where the plates draw them, so it is part of what the model claims, not of its look.
- A version 5 model refuses `palette` at the top level and `icon` in a kind, naming the style file as their place.
- The delivery's data records the style file a model names, by its path and SHA-256, as it records the guide.
- `archpub migrate` brings a version 4 model to version 5 by writing its look into a style file beside it.
- The model reference, the schema and the agent Skill state the style file; a schema for the style file helps an
  author's editor.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `architecture-model`: the input is a model and the files it names; the palette, page style and kind icons are
  stated in the style file; version 4 models migrate.

## Impact

- Source: `src/model/` (loading, validation, the schema), the reading of a model at the command's boundary, the
  build's data record, `archpub migrate`, `tools/docs/references` and the documents it writes, the Skill.
- Tests of the model's input, palette, page style, migration and the delivery's data.
- The publications: their twelve models move to version 5 and gain one style file per work, in their own lane after
  this Change is released; their input checks admit the file.
- Order: the drawing style's patch from the session 样式设计 lands after this Change, as the owner decided on
  2026-12-15. It adds `letter` to a kind and two page styles, and this Change moves `letter` with `icon`; whoever
  rewrites the patch rebases it onto the `dev` this Change leaves.

Queue: `palettes-and-styles`.

It is the first of that item's three parts; the palettes part landed in `take-in-the-research-palettes`.
