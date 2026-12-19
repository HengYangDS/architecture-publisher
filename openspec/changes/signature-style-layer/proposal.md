# Proposal

## Why

The plates hold one page style, `register`. A drawing set, a monograph and a page drawn in one ink each read an
architecture in a way the owner chose and the plates cannot give today, and a plate tells its lines apart by weight
alone, so a relation that repeats a chain, a joint and a crossing look alike. The style layer that adds them was built
and tested outside the accepted line; this Change brings it in under the repository's own governance.

## What Changes

- Three page styles join `register`: `drawing` (图样), a drawing sheet with a zone frame, schedules of parts and
  relations and a drawing block; `monograph` (书志), with its foot in a line; and `signature` (本色), drawn in one ink
  with the palette's accent kept for what the work does not vouch for.
- A style file gives a kind its `letter`, the capital a drawing sheet letters the kind's parts with.
- The column figure: a view's rows drawn as columns from left to right, its wires leaving and entering a card by a
  side, its top or its foot and running in lanes between the columns; a view the columns cannot draw is drawn in the
  grid of tiers.
- A plate tells its lines apart by type at one relation weight: the boundary in a dash-dot line, planned and retired
  lines in their own patterns, and, in a figure off the grid of tiers, implied relations in short dashes; a joint
  takes a dot and a crossing a gap.
- A one-ink plate tables the files each part claims at the pin, in its reading column or in its notes, and its foot
  counts the parts and relations it cannot verify.
- A plate's figure takes 75 percent of the body's width beside its reading or notes, which take the rest less the
  gutter. Every delivery's plates change.
- New refusals: `typeface_missing`, `plates_relations_wider`, `plates_schedule_over` and `overview_sheet_refused`;
  a drawing sheet's schedule also refuses with `plates_text_wider`.
- The model reference's guide section moves to a page of its own, and the research page on the column figure's
  layout gives its section on line weight and type to a page of its own, each document under the length the
  repository's policy sets.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `architecture-model`: the page styles the house holds, and a kind's letter in the style file.
- `poster-composition`: the figure's share of the body beside its reading, and the column figure.
- `value-table`: the rows of the table of lines, and how a plate tells its lines apart by type.
- `edition-delivery`: the drawing sheet's page, the one-ink page and its count of what it cannot verify, the faces a
  page style names, and the key's rows for a line's type.

## Impact

The plates' composition, typesetting and record (`src/poster/`, `src/overview/house.typ`, `src/plates/`), the house
tokens and the style file's schema (`src/house.json`, `src/model/`), the fonts' supply, the reference documents
(`docs/reference/`) and their tests. A model that names no style file, or `register`, keeps its style, but its plates
change width. The interactive page and its renderers are out of scope.

Queue: `palettes-and-styles`.

It is that item's third part, the house's further styles; style moved beside the model in
`move-style-beside-the-model` and the palettes landed in `take-in-the-research-palettes`.
