## Why

`notebook` and `swiss` set a work's figures on one grid: structure before words, one type step and one card for a work,
every figure on its region's sides. The owner accepted the look on 2026-12-23 and asked for the same on the other four
styles: 「接受，继续迁移另外四种样式」. Until then `register`, the default and the style of all twelve published editions,
`monograph`, `signature` and `drawing` composed each plate for itself. Of the 11 ETHOS views 8 were set at another type
step in Chinese than in English, and the publisher kept two engines for one job.

## What Changes

- **BREAKING**: every page style sets its figures on the grid. The house states the grid once (`plates.grid` in
  `src/house.json`); a style states none.
- The columns of a region follow from its width: a card holds a name of 24 letters in the style's own face, the wires
  have a way of 4.5 ems between two cards, and the region takes the number of columns that comes nearest.
- A work takes the largest of three type steps at which every view stands. Below the largest the build names what holds
  it there, `plate_type_reduced`: the part whose text to shorten, or the view and the seams to split it along. It
  replaces `plate_type_smallest`.
- A row of several cards may be spread to the region's sides, and wires stay between the outermost cards unless the
  figure is much the better for it.
- **BREAKING**: a part's details stand in its note in the column beside the figure, never on its card. The number and the
  size of its files stand there too. Notes the column does not hold are left out with a warning, `plate_notes_unset`.
- **BREAKING**: the rules that drew a view as a matrix, a radial figure or a spine unasked are gone. A view whose author
  names one is drawn so in the region, on every style, with its notes beside it.
- **BREAKING**: a summary stands beside the figure on every plate, never above it or in the plate's head.
- Strips are as long as 11 ems of a card's name at the work's type step, on one scale, planned once.
- A drawing sheet's schedules share the band by their own words; its names, its work and its views are written as their
  author writes them, not in capitals; and it draws implied relations as before.
- The per-plate engine is removed: the column figure, the ranked plan, the plate's width and reading, tier labels and
  their rail.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `poster-composition`: figures on the grid in every style; the older plan's requirements are removed.
- `edition-delivery`: the reading beside the figure, the sheet's schedules and the grid's requirements for every style.
- `grid-layout`: wires kept between the outermost cards, and lanes the boundary takes in.
- `value-table`: implied relations on a drawing sheet.

## Impact

- `src/poster/`, `src/layout/`, `src/plates/`, `src/overview/house.typ`, `src/house.json`, `src/house.mjs`,
  `src/build.mjs`, `src/map/page-run.mjs`, `docs/reference/`, `CHANGELOG.md`, tests.
- Every published work takes another layout at its next build. The model's format does not change.
- The manifest's plates lose `share`, `composition.centring`, `composition.tierLabels`, `composition.details` and
  `composition.tiers`, and gain `composition.grid` in every style and `composition.held`.

Queue: `palettes-and-styles`.
