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
   ported to the figure's drawing (`src/poster/hand.mjs`): a segment of length `l` takes `max(2, l / 26)` points,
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
6. **The page is its own branch, like the drawing sheet's and the grid poster's.** The style's `page` declares
   `foot: "notebook"` and its measures; `house.typ` gains the page branch that draws the dot grid as the page
   background and sets the title with its highlighter stroke, the question, the plate line, the summary on a
   sticky note with its tape, the figure in its box, the key in the right margin and the foot line from the record
   it already receives, so the register page's layout is untouched. A plate whose text would pass its places is
   refused with `overview_notebook_refused`.
7. **The figure takes the prototype's box.** The figure takes `page.body`, the prototype's 60 to 1260 by 310 points,
   and no notes or reading column stands beside it, as on a drawing sheet and the grid poster (`wholeFigure` in
   `compositions.mjs`), so the page draws a view its box refuses at a denser step on the same plate.

## Survey

`tool-survey "hand-drawn wobble SVG strokes for poster figures"` (2026-12-23) found no deployed Skill, library package or
installed tool that draws the prototype's deterministic hand-drawn SVG strokes inside the poster engine's own
drawing; Inkscape, the one vector CLI listed, edits SVGs outside the engine and draws none of the wobble. The
shortfall: the engine's strokes must come from its own geometry, seeded by the element's order, so
`src/poster/hand.mjs` ports the prototype's `rnd` and `wobble` (about a hundred lines) and nothing else is built.

## Composition

The owner's principles of 2026-12-23 govern the page: one paradigm, no hand-set coordinates, a whole-page
composition, the page filled, zones in a strong logical order, clean and tidy, friendly to the reader, and taste.
The page follows them as the Swiss page does: every measure stands in `styles.notebook.page` of `src/house.json`
and the page class reads it, deriving positions from the page's edges and the body's box rather than writing
coordinates in the Typst source. Its regions, in points on the 1600 by 900 page:

- **Header band**, 60 to 1540 across and 40 to 206 down: the title on its highlighter swash, the question and the
  plate's line at the left, and the sticky note with its tape at the right (1060 to 1530).
- **Figure region**, 60 to 1260 across and 216 to 846 down: the figure in the box the page states (`page.body`),
  filling the left and centre of the page below the header and above the foot.
- **Key column**, 1280 to 1540 across and 216 to 846 down: the key anchored at the bottom of the column, its last
  row on the figure's bottom edge, so the right foot of the page stands full.
- **Foot line**, at 866 down, under the figure.

The sticky note is a memo, not a paragraph: it holds the first sentence of the view's summary and nothing more.
A note that would pass the header band into the figure is refused (`overview_notebook_refused`), so the author
shortens the view's summary rather than the page hiding or shrinking it. The same rule refuses a key whose rows
cannot fit its column.

## Risks / Trade-offs

- [A new style's page could break the shared page class] → the page is a separate branch, and the published works
  keep `register`; the full suite and the samples are checked.
- [LXGW WenKai adds 26 MB to the package] → one weight only, measured in the supply manifest; the 2026-12-09
  design accepted the size of the styles' faces.
- [The prototype's measures may not suit the product's plate record] → the samples are built from two real works
  and read by the owner before archive.
