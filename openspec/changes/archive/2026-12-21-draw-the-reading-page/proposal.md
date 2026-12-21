# Proposal: Draw the Reading Page at the Front of the Plates

## Why

The queue item `composable-parts` asks that "one page at the front teaches how the figures are read". The plates
today carry the marks each plate draws in its own key, and the contents carries a reading note in words; no page
teaches the figure language once. The sample book's page "how to read a page" (2026-11-15) and the four designs of
a key and a guide page (2026-11-16) were never carried into the product: the research page on the figure language
records the key and the reading page as the item's, with "a key of at most two lines on each plate" in the
product. The rest of the item is in the product — the part as one card of regions, the words of a measure made
from its fact, the kinds' icons on the cards, the index's paragraphs — so the reading page is what the item still
asks for.

## What Changes

- The plates gain one page at the front, after the contents and before the overview, that teaches how the figures
  are read: a heading and a lead; one real part of the work, drawn as a plate draws a part and enlarged, each of
  its regions named beside it (its bar, name, kind, strip, count and notes); the kinds of the parts the work shows,
  each with its icon, its label and the number of parts of that kind; and three groups of rows — a part, its strip,
  and lines and grounds — each row a sample drawn as the plates draw that mark, beside one sentence.
- The page is drawn from the edition's own facts: the specimen is chosen by rule among the model's components and
  drawn by the engine's part drawing; the rows' samples are the edition's own legend entries for the marks its
  plates draw, so no row names a mark the edition does not draw; the kinds are those the plates show.
- The page's words are the plates' own words, in the five languages the plates are read in.
- The plates' record carries the page, and the house class sets it. A page whose sentences cannot be set in the
  space it keeps is refused with `plates_reading_page_too_long`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `edition-delivery`: new requirement "The reading page".

## Impact

- `src/poster/specimen.mjs` (new), `src/plates/guide-words.mjs` (new), `src/plates/record.mjs`, `src/plates/words.mjs`,
  `src/plates/typeset.mjs`,
  `src/overview/house.typ`, `src/build.mjs`, `src/names.mjs`, `src/refusal.json`
- the tests of the plates' front pages, the record, the words and the delivery
- `docs/reference/`, `CHANGELOG.md`

Every edition built gains one page before the overview; the plates' numbers in the manifest and the page images
keep their order, and the overview's page number moves by one.

Queue: `composable-parts`.
