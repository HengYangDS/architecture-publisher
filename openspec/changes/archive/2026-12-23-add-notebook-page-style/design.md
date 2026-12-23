# Design

## Context

Rests on: `docs/research/palettes-and-styles.md`.

See the [proposal](proposal.md). The page style layer (`src/style.mjs`, `src/model/style.mjs`, the `styles` table of
`src/house.json`, the page class `src/overview/house.typ`) draws five styles: `register` (the house's own),
`drawing` (a drawing sheet, foot `sheet`), `monograph`, `signature` (one ink) and `swiss` (a grid poster). A style
declares its palette, faces, page and figure; the page class reads `styles.<name>.page` and the plates' code reads
`styles.<name>.figure`.

## Goals / Non-Goals

Goals:

- The page style `notebook` (札记) in the house's table, drawn as the 11-11 prototype (`notebook.typ`) draws it
  within the product's tokens and checks: dot-grid paper, hand-drawn strokes from a fixed seed, hatched fields for
  the accent's category, a double outline for the database, a heavy outline for the outside category, the title
  marked by a highlighter stroke, the view's summary on a sticky note, a key in the right margin and a foot line.
- LXGW WenKai Regular in the house supply with its SIL Open Font License; the style file's schema lists `notebook`
  from the table.
- Samples of two works in both languages, beside the prototype, for the owner to read.

Non-Goals:

- `terminal`, which has its own Change later.
- The prototype's marker callouts ("start here", "N checks end here"): they name the prototype model's own parts,
  and the product has no fact that says where reading starts or where a check ends. The style draws none.
- The portrait booklet and the web page: the style states the landscape plate only, as the design of 2026-12-09
  said.
- Changing any published work or the default style.

## Decisions

1. **The palette is dot-grid paper, ink and a blue accent.** `ground` `#fcfbf6`, `ink` `#2b2b2b`, the dye steps grey
   from the field to the ink, and `accent` the blue `#1d5fa8`, the colour of the relations the view emphasises. The
   orange hatch, the sticky note's yellow, the highlighter's yellow and the tape's grey are page and figure colours
   of this style, declared in its `page.notebook` and `figure` looks in `src/house.json`.
2. **LXGW WenKai ships with the product.** The owner decided on 2026-12-09 that every style's fonts ship with the
   product. LXGW WenKai Regular (霞鹜文楷) and its SIL Open Font License join `renderers/house/supply/lxgw-wenkai/`;
   the face sets Latin and Chinese alike, so the style names it for `sans`, `serif` and `display` and keeps it for
   `han`. Typst lists the face by the family name 霞鶩文楷 its name table gives, so the style and the supply manifest
   name the family so.
3. **Hand-drawn strokes come from one deterministic wobble.** The prototype's `rnd` and `wobble` functions are
   ported to the figure's drawing (`src/poster/hand.mjs`): a segment of length `l` takes `max(2, l / pitch)` points,
   each offset across the line by `amp * rnd(seed + k)`, and a stroke is drawn twice, the second pass thinner
   (`0.55` of the first). The seed of each element comes from its order in the figure, so the same model draws the
   same page on every build. No random source is read. Arrowheads are two short strokes at half a radian to either
   side of the wire's end.
4. **The figure's roles follow the kind's category, as in `swiss`.** The style fills its parts by kind
   (`figure.fill: "kind"`) and reads the roles `fillRoleOf` already gives (`src/kinds.mjs`): the accent's category
   is hatched in the orange at 30% transparency; the outside category takes a heavier ink outline; the database
   takes an inner double ink outline; every other category a plain paper field in a hand-drawn outline. The names
   print in the hand face in the ink, the kind's label smaller and lighter under them.
5. **Wires are hand-drawn too.** A relation's wire is a wobbled ink stroke at the house's relation weight, and a
   relation the view emphasises is a wobbled accent-blue stroke at the heavier weight. The style keeps the house's
   arrowheads and draws them by hand. Labels sit on the paper ground as the prototype's `patch-label` sets them.
6. **The page is its own branch, laid on regions.** `house.typ` draws the page (`foot: "notebook"`); its edges come from
   `page.regions`, below. A plate whose text would pass its places is refused with `overview_notebook_refused`.

## Survey

`tool-survey "hand-drawn wobble SVG strokes for poster figures"` (2026-12-23) found no deployed Skill, library package or
installed tool that draws the prototype's deterministic hand-drawn SVG strokes inside the poster engine's own
drawing; Inkscape, the one vector CLI listed, edits SVGs outside the engine and draws none of the wobble. The
shortfall: the engine's strokes must come from its own geometry, seeded by the element's order, so
`src/poster/hand.mjs` ports the prototype's `rnd` and `wobble` (about a hundred lines) and nothing else is built.

## The plate on a grid

The owner refused the version of commit `5c97f554` on 2026-12-23: its measures were tuned and its causes left standing.
Four seats read it apart (information design, the layout engine, a reader holding the owner's standards, and an audit
of the six styles) and named the same causes:

- **A style was a skin.** It stated colours, faces and a box; the engine still sized each figure from its words and
  centred it in that box. One work set its names in five sizes, and its cards were 107 to 221 pt wide by the
  reader's measure.
- **The words chose the structure.** Rows, columns and even the kind of composition followed the width of the labels, so
  the two languages of one view were two figures, though the graphs are the same: in the six published works every
  part, every relation and their order agree between the languages.
- **"Full" was read off a bounding box**, which one long wire fills. A side column stood empty for 400 pt.
- **The key was drawn again** by the page, one row to a kind: five kinds had one and the same sample, and the boundary
  had none.
- **The heavy line had vanished.** A view's hub is read from the model, but its lines were drawn only where a checkout had
  been read. The version before had answered by taking the line out of the key.

The owner then asked for a complete repair at the level of the cause, breaking changes allowed. What replaces it:

1. **Structure first, words last** (`src/poster/compose/structure.mjs`). A view's rows and the column of each card are chosen
   from its graph, the page's region and the type step, every part standing in for one card and every relation for one
   label. The words are set on that structure afterwards and choose only which way a wire takes. Two languages of a
   work therefore have one figure. Declared tiers are the author's statement and keep their rows.
2. **One grid for a work** (`src/poster/compose/grid.mjs`, `figure.grid`). Its figures share one type step, the largest of
   the style's at which every view stands, and one card. The first and the last column stand on the region's sides and
   the rows are spread from its top to its foot. The room left goes to the gaps, never to a card: the owner decided on
   2026-11-30 that a card is sized by its content and never stretched, so the one card is as wide as the widest name
   of the work asks, up to `card` ems. A name wider than that is set smaller with its row, as the owner ruled on
   2026-12-08, and the build warns its author (`plate_name_reduced`): in the two works below one name is, of 33 letters.
3. **A structure is judged by what a reader sees** (`COST`): crossings, then misread routes, wires round the outside of the
   region, the largest blank rectangle of the figure as spread, and channels drawn out by rows too few.
4. **Regions, not coordinates** (`page.regions`, `regionPage` in `src/house.mjs`). The style states a margin, where the
   figure starts and ends, and a side column; every edge follows, the figure and the column share their top and foot,
   and the engine and the page read one result. Where the figure stands is worked out once (`plateFrame`); the data named the register's
   place on a `swiss` page before.
5. **The key is cut from the figure** (`src/poster/key.mjs`). Its samples are drawn by the functions that draw the cards and
   the lines, at the figure's scale. Parts drawn alike share a sample with the kinds they are, and a mark the figure does
   not draw has none.
6. **A tier's name takes no column.** Of the 82 published views 4 declare tiers, so a lettered rail stood on two plates of
   one work and on no other. Declared tiers still fix a figure's rows. Their names are not printed on these pages, as the
   drawing sheet has never printed them.
7. **Too much is refused, not shrunk.** A view the grid does not hold with its words at the least step is planned by its
   model's groups, or refused with `plate_unfittable`, which names the part whose text no card holds, or the view's parts
   and relations, so its author knows what to change.

`swiss` takes the same contract in this Change. Its head gave up 176 pt of height to the figure, whose views it had drawn at
up to 1.4 times the density, and its names are no longer set in capitals, in which the longest did not fit any card.

### Measured

Both languages of ETHOS (11 views) and architecture-publisher (6), in `notebook`, 2026-12-23; the first span is the
reader's, read off the pages:

| Measure                                         | Commit `5c97f554` | On the grid |
| ----------------------------------------------- | ----------------- | ----------- |
| Type steps in one work                          | 5                 | 1           |
| Views whose cards stand alike in both languages | not kept          | 17 of 17    |
| Cards' span of the region's width               | 57 to 100%        | 100%        |
| Plates that draw their hub's lines, ETHOS       | 0 of 11           | 7 of 11     |

Of the other four works openai-responses-proxy stands alike in both languages, and one view of ddwg may take another
arrangement in one language where the first does not fit its words. Not reached: aigw-client takes the smaller step in
both languages, and filmkit's `narration` (9 parts, 17 relations) sets the work at the smaller step in Chinese and is
refused in English.

### The independent review

A reviewer who had not seen the change found seven defects in it on 2026-12-23. Each is repaired, six with a test: two
ways by which labels that agree still moved cards (an arrangement named by its columns alone, and trunks grouped by
their words); small views drawn in one column; declared tiers cut into more rows; a work of groups refused because the
plan did not ask its words; a refusal that gave the wrong reason; a planned line in the key of a figure with none; and
three documents that denied the hub's lines without a checkout.

### The other styles

`register`, `monograph` and `signature` compose each plate for itself beside a reading column, and `drawing` composes in
columns. The first three share the faults above: of the 11 ETHOS views 8 are set at another type step in Chinese than in
English. They are the house's published pages, so they move to the grid in a Change of their own, once the owner has
seen it on these two.

## Risks / Trade-offs

- [A new style's page could break the shared page class] → the page is a separate branch, and the published works
  keep `register`; the full suite and the samples are checked.
- [LXGW WenKai adds 26 MB to the package] → one weight only, measured in the supply manifest; the 2026-12-09
  design accepted the size of the styles' faces.
- [The prototype's measures may not suit the product's plate record] → the samples are built from two real works
  and read by the owner before archive.
