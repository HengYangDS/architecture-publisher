## Context

The queue item `composable-parts` (see [the product contract](../../../../docs/product-contract.md), clause
`composable-parts`) asks that "one page at the front teaches how the figures are read". The rest of the item is in
the product: the part as one card of regions (`draw-a-part-as-one-card`), the words of a measure made from its
fact (`name-a-measure-by-its-fact`), the kinds' icons on the cards, the index's paragraphs. The research page on
the figure language records the key and the reading page as the item's, with "a key of at most two lines on each
plate" in the product; the page on the prototypes records the sample book's page "how to read a page" (2026-11-15)
and the four designs of a key and a guide page (2026-11-16). The working material of 2026-11-16 keeps that page
as a spike on the code of that day (`build/runtime/work/key-design/d`: `src/poster/specimen.mjs`,
`src/edition/guide.typ`, `guideRecord` in `src/edition/record.mjs`).

What the plates have today (`src/overview/house.typ`, `src/plates/record.mjs`, `src/poster/compose/plates/key.mjs`,
`src/poster/part.mjs`):

- The pages stand in this order: the title, the contents (with the scope, the limits and a reading note in words
  in its first left half), the overview, the plates, the index.
- Each plate's key holds the marks that plate draws: the kinds' icons, the strip's scale, its age bands and the
  pin's date, a count, the hub's line, and the rows of the table of lines the figure draws (boundary, outside,
  planned, retired, joint, crossing, implied), a matrix's cells and a spine's path.
- `drawPart` sets a part's regions — the bar and outline of its card, its name, its strip, its caption with the
  kind's icon and label and its count, and its details — and returns the card's box alone; it does not hand back
  where each region stands.
- `platesWordsOf(locale)` in `src/plates/words.mjs` holds the plates' words in en, zh-CN, zh-TW, es and ko.

## Goals / Non-Goals

**Goals:**

- One page after the contents and before the overview teaches the plates' marks once: one real part of the work
  drawn as a plate draws a part and enlarged, each of its regions named beside it; the kinds of the parts the work
  shows; and three groups of rows — a part, its strip, lines and grounds — each row a sample drawn as the plates
  draw that mark, beside one sentence.
- Every row stands only where the edition draws the mark it names, and every sample is the edition's own legend
  entry for it.
- The page's words are the plates' words in the five languages; a page whose sentences cannot be set is refused
  with `plates_reading_page_too_long`.
- The spec `edition-delivery` states the page; the references and the changelog state it.

**Non-Goals:**

- No change to a plate's key, to the contents' reading note or to any plate's figure.
- No reading page in the browser guide or the data: the item asks for one page at the front of the plates.
- No new mark: the page teaches the marks the plates already draw.

## Decisions

### D1. A page of its own after the contents, before the overview

- Rests on: [the figure language](../../../../docs/research/figure-language.md) (the key and the reading page; the
  sample book's page 3, "How to read a page") and the contract's end state, which lists the pages as "the title,
  the contents, how to read the figures, the overview, ...".
- Considered: growing the contents' reading note into the teaching; a section of the overview.
- Chosen because: the contents lists plates alone (spec `edition-delivery`, "Contents"), and its first left half
  is bounded by `plates_front_too_long`; the contract names "how to read the figures" a page of its own, before
  the overview. Its heading is a bookmark and no row of the contents, as the contents and the index are.
- Applies to: `src/overview/house.typ` (`plates`), the spec.

### D2. The specimen and the kinds are drawn by the engine's own part drawing

- Rests on: [the prototypes of the edition's figures](../../../../docs/research/figure-prototypes.md) (the sample
  book's page on how to read a page); `src/poster/part.mjs` (`partBoxes`, `drawCard`, `drawPart`).
- Considered: drawing the specimen by hand in Typst; re-deriving its regions' boxes in the specimen module.
- Chosen because: the specimen must be the part every figure draws ("the same part stands in every figure", the
  contract's end state). `drawPart` is the one place a card's regions are set and measured, so it returns the box
  of each region it drew (`bar`, `name`, `strip`, `kind`, `count`, `details`) beside the card's box, and the page
  names the regions where the engine put them. The specimen is the part chosen by rule among the model's
  components: one with details and a strip at least an eighth of the edition's longest, the one whose strip shows
  the most age bands counting files drawn at least 3 px wide, then the most such files up to twelve, then the
  longest strip, then the model's order; where none is such, the first with details and a strip, then the first
  with a strip, then the model's first component. A build that read no checkout draws no strip, and the specimen
  is the first component. The kinds are those the plates show, in the model's order of kinds, each once with its
  icon, its label and the count of the model's parts of that kind.
- Applies to: `src/poster/part.mjs`, `src/poster/specimen.mjs` (new), `src/build.mjs`.

### D3. The rows' samples are the edition's own legend entries

- Rests on: `src/poster/compose/plates/key.mjs` (`legendOf`), `src/poster/strip.mjs` (`stripKey`, `keyLine`),
  `src/overview/house.typ` (`_sample`, `_mark`).
- Considered: a fixed list of marks written in the record.
- Chosen because: the plates' legend already holds each mark as the plate draws it — a band's dye, the strip's
  length, a count, a hub line's weight and arrowhead, a joint, a crossing, a boundary or its bracket, a matrix
  cell. The reading page takes its rows from the legend of the edition's plates, so a row stands only where a
  plate draws its mark and a mark added to the legend later joins the list in its own Change. A matrix draws its
  count, its hub and its statuses as cells, and the row finds the legend's cell by what the cell holds: a count,
  a status, or neither for the hub. The three groups: "a part" names the regions the specimen has; "its strip"
  holds the scale, a segment and the age bands the edition shows; "lines and grounds" holds a relation's line
  (drawn as the table of lines draws one, since no plate's key holds it, and so standing always), the count, the
  hub's line, the implied line, a joint, a crossing, the boundary, the outside ground, planned and retired.
- Applies to: `src/plates/record.mjs` (`reading`), `src/overview/house.typ`.

### D4. The record, the staged specimen and the house class

`platesRecord` gains `reading`: title, lead, the specimen (file `plates/specimen.svg`, alt, width, height, card
box, runs, the link its name leads to), the labels (region id, label and box in the specimen's px), the groups
(heading; rows either `{ label, text }` for a region or the legend entry with `text` for a mark), `kindsHeading`
and the kinds. `typesetPlates` writes the specimen's SVG beside the plate SVGs in the plates directory.
`house.typ` sets the page (`_reading-page(r)`) after the contents and before the overview: the specimen centred
at the largest zoom at which its card fits its zone, enlarged by one zoom for its shapes and its text alike, each
region's label in the paper beside the card, level with the region; the kinds at the top right; the three groups
of rows side by side on one grid, each row's label or sample ending at one edge and its sentence beginning at
one. The specimen's runs are set as a plate's runs are, and the name links to the component's paragraph in the
index where the edition links names. A sentence that takes more than two lines at the page's pitch is refused
with `plates_reading_page_too_long`, and so is a page whose kinds and rows leave no room to draw the specimen at
least as large as a plate draws it; the specimen's zoom is capped so the rows keep at least 30 points of pitch.

### D5. Words in the five languages

`src/plates/guide-words.mjs` (new) holds the page's words in en, zh-CN, zh-TW, es and ko, as the plates' words
are held: the title,
the lead, the labels of the six regions, the headings of the three groups and of the kinds, a sentence for each
region and mark, the specimen's alternative text and the count of parts. The zh-TW, es and ko words are written
without a native reader, as the plates' other words were; a native reader's correction is a maintenance Change.

## Risks / Trade-offs

- [Every edition built gains a page, so a delivery differs from a pinned one] → pinned deliveries keep the bytes
  they were delivered with; the next release rebuilds the works, and the manifest records the page count.
- [A sentence too long for its row, or kinds and rows that leave no room for the specimen, refuse the build]
  → the sentences are short and the pitch bounded; the refusal names `plates_reading_page_too_long`.
- [A mark added to the legend has no row until its Change adds one] → the row list is explicit in the record
  builder beside the words, so a new mark is taught in the Change that draws it; until then the plate's key still
  names it.

## Migration Plan

None; the page is added by the next breaking release of the edition, as every delivery gains a page.
