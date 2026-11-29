## Why

Two published works do not typeset with dev's code, though 0.19.0, with which the publications build their editions,
typesets both (2026-11-29). The English edition of Architecture Publisher, pinned at v0.22.0, is refused for its files
plate: the planner keeps the full body for the figure and puts the view's summary in the plate's head, where it needs
more than the three lines the head holds. The English DDWG edition is refused for its first page: the overview's
entry, the scope, the limits and the reading note are 720 points tall, and the page holds 714. The work's own words
did not change; the publisher's English reading note grew from three lines to four there. `check` plans plates
without typesetting them, so neither refusal was seen for a day. A committee of three seats read both on 2026-11-29.

## What Changes

- The planner sets a view's summary in the plate's head only where the engine's lines fit it there: right of the
  title and of the question with its line back, 48 points clear of the wider, in at most three lines at least 8 ems
  wide, every width as Typst sets it. It hands those lines to the page, which sets the summary in no more lines than
  they take.
- Where the head cannot hold the summary, the plate takes the better of the summary above the figure and the summary
  beside a figure of 80 or 65 percent of the width, by crossings, route defects, the blank gate where the plan weighs
  it, and type step.
- The English reading note says "gives its" for "states each component's", and takes three lines on the contents'
  first page again, as 0.19.0's did.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `edition-delivery`: "A summary above the figure" and "An answer in the head band": the head holds a summary
  only where the engine's lines fit it.
- `poster-composition`: "Room for a view's summary" sets the summary above the figure or in the head only where
  either holds it, and a new requirement, "A summary that neither the space above nor the head holds", takes the
  better of above and beside.

## Impact

The planner (`src/poster/compose/plates.mjs`); the edition's measure of a plate's head (the new
`src/edition/head.mjs`), which the build hands the planner in the edition's style (`src/build.mjs`,
`src/poster/strip.mjs`), since the poster's unit may not import the edition's; the line back's words, moved from
`src/edition/record.mjs` to `src/edition/back.mjs` so that the head reads them; the display face measured as Typst
sets it (`src/poster/text.mjs`); the house class and its values (`src/overview/house.typ`, `src/house.json`); the
English reading note (`src/edition/words.mjs`); the test of the house's values, their tests, the operations reference
and the research page `docs/research/head-and-front.md`. The manifest's `reading` keeps its values.

Queue: `compositions`.
