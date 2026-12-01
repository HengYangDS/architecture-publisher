## Why

A plate carries too little of what its view states. Each part's notes, its details and the paths it claims, stand
only in the edition's index, though they are 1.5 to 22 times as long as the view's summary (4.2 times at the median
over the published views), while the blank beside many figures holds nothing. The owner decided on 2026-11-30 that
new elements on a plate carry this view's content bound to its object and never fill a blank merely to fill it, and
chose a numbered column of notes beside the figure, with a drawing sheet's title block and a locator in its foot.

## What Changes

- Each part of a plate in tiers that states details or claims paths has a note on the plate, its name, its details
  and its paths on a last smaller line, and a numbered disc of one size on its card's corner, numbered in reading
  order and moved clockwise to the next corner where it would touch another mark. The notes stand in the first place
  of a declared order whose notes fit and whose figure keeps the type step and the wiring of the plate without them:
  a column beside the figure, two columns beside it, a band under it; then the same with the paths left out, and with
  each part's first detail alone. Otherwise the plate is drawn as before. A plate with notes sets no details on its
  cards and no list of where its parts live.
- A note's details are set as a card's are: in a language written without spaces, every line but a detail's last is
  spread to one measure.
- Tiers carry capital letters, A, B, C and on, on every plate in tiers, so that they never read as one series with the
  parts' numbers; a tier was numbered before.
- A plate drawn as a matrix, a radial figure or a spine keeps its figure without notes.
- **BREAKING** Every plate's foot becomes a title block: the work's title and release, the plate's number among how
  many and its title, the commit's date, the commit, the editors, the language and the license, labelled in the
  edition's language, and at its right end a locator of every part that a plate draws under the number of the first
  plate that draws it, the plate's own parts inked. A title block wider than the body is refused with `edition_title_block_too_long`.
- The manifest records where each plate's notes stand, what they hold, the numbers in the order its cards and notes
  share, and why each earlier place was not taken; the reading `notes` names a plate whose notes stand beside it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `poster-composition`: a plate's part notes, their numbered cards and the declared order of their places; the
  plate's width and its summary's room give way to notes beside the figure; cards set their details only on a plate
  without notes; tiers are lettered.
- `edition-delivery`: the plate's page frame takes a title block with a locator in place of the foot; the plate's
  reading sets the notes and no list of paths on a plate with notes; the date stands in the title block.

## Impact

The planner (`src/poster/compose/plates.mjs`, and `notes.mjs`, new), the tier labels (`src/poster/figure.mjs`), the
edition's record and words (`src/edition/record.mjs`, `words.mjs`), the words the figure and the edition share
(`src/locale.mjs`, which takes the count of further paths), the house class (`src/overview/house.typ`), a plate's
frame in the data (`src/pinned/face.mjs`), the terminal report's wording (`src/cli/report.mjs`), the refusal registry
and the references written from it, the compositions and operations references, the product contract and a research
page, `docs/research/part-notes.md`. Every published plate's foot changes, every labelled tier's mark changes, and the
plates whose notes fit draw their figure anew beside or above them.

This Change follows `draw-every-figure-without-stretched-cards`, whose figure in a plate's box it fills; its delta of
the requirement `Details where a plate has the room` restates that Change's text, so it lands after that Change.

Queue: `compositions`.
