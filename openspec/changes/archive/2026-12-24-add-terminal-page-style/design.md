# Design

## Context

Rests on: `docs/research/palettes-and-styles.md`.

See the [proposal](proposal.md). The page style layer (`src/style.mjs`, `src/model/style.mjs`, the `styles` table of
`src/house.json`, the page class `src/overview/house.typ`) draws six styles: `register` (the house's own), `drawing`
(a drawing sheet, foot `sheet`), `monograph`, `signature` (one ink), `swiss` (a grid poster) and `notebook`
(hand-drawn, foot `notebook`). A style declares its palette, faces, page and figure; the page class reads
`styles.<name>.page` and the plates' code reads `styles.<name>.figure`. `swiss` and `notebook` also state
`figure.grid`, so their figures stand on one grid and their keys are cut from the figure (`src/poster/compose/grid.mjs`,
`src/poster/key.mjs`).

The prototype `build/runtime/work/style-prototypes/ethos/console.typ` draws the same view as the other six prototypes
on a 1600 × 900 pt page.

## Goals / Non-Goals

Goals:

- The page style `terminal` (终端) in the house's table, drawn as the 11-11 prototype (`console.typ`) draws it within
  the product's tokens and checks: the dark ground and light ink, text in a monospaced face, the double page frame, the
  head of the work's facts and the plate's place, the title, the question and the summary, the dotted package ground
  with its dashed edge, square cards edged in the colour of their kind's category, the side column of paths headed by
  the revision, and the inverted status bar of counts at the foot.
- IBM Plex Mono, already in the house supply, sets the style; the style file's schema lists `terminal` from the table.
- Its figures stand on the house's grid, as `swiss` and `notebook` do.
- Samples of a work in both languages, beside the prototype, for the owner to read.

Non-Goals:

- JetBrains Mono, which the prototype names: the supply does not ship it, and the owner accepted on 2026-12-24 that the
  product uses IBM Plex Mono until it is asked for.
- The prototype's marker callouts ("start here", "N checks end here"): they name the prototype model's own parts, and the
  product has no fact that says where reading starts or where a check ends. The style draws none.
- A per-work palette choice for a work built in `terminal`: the style carries its own dark palette; a work's own
  palette is still read as the palette model reads it and would be drawn in the style's page and figure.
- The portrait booklet and the web page: the style states the landscape plate only, as the design of 2026-12-09 said.
- Changing any published work or the default style.

## Decisions

1. **The palette is a dark ground, a light ink and an amber accent, carried by the style.** `ground` `#12171d`,
   `ink` `#e8e3d8`, the dye steps from the package ground to the dim text `#2a333d`, `#3f4c5a`, `#6c7784`, `#8d97a3`
   (newest to oldest), and `accent` the amber `#f2b233`, the colour of the prototype's emphasised relations. It is
   declared in `styles.terminal.palette` and not in `house.palettes`, as `swiss` and `notebook` declare theirs: the
   built-in palettes are light-ground palettes held to the palette rules (ground lightness at least 0.92, each dye step
   darker than the last), which a dark ground cannot meet. Its derived tokens are the palette model's own mixes
   (`mid` `#979692`, `soft` `#b1afa8`, `rule` `#383c3f`, `green` the oldest dye) and the figure's greys. Measured
   against the ground, the ink reads at 14.07:1, the oldest dye (the dim text) at 6.08:1 and the accent at 9.60:1; the
   second bright colour, the teal `#43b5a8`, at 7.22:1. The palette's share of its roles and the contrast check are
   asserted in `tests/terminal-page.test.mjs`.
2. **The teal is a figure colour of this style.** The palette model gives a palette one accent, and the prototype marks
   the parts of the other categories in a second bright colour, the teal `#43b5a8`. It is declared in the style's
   figure look (`figure.outline.colors.field`), as `notebook` declares its hatch orange, and not as a palette role.
3. **IBM Plex Mono sets Latin text; Chinese keeps the house's Han face.** The prototype sets all its text in JetBrains
   Mono with the house's CJK face after it. The product's supply already ships IBM Plex Mono Regular and Bold (2.004,
   OFL-1.1), so the style names it for `sans`, `serif`, `display` and `mono`, and leaves `han` to the house
   (`Noto Sans CJK SC`): the supply ships no monospaced CJK face. Titles are set in the bold (700). No font joins the
   supply.
4. **The figure fills by kind, outlined in its category's colour.** The style names `figure.fill: "kind"` and a look
   of its own (`figure.outline`), read by `colorsOf` (`src/poster/tokens.mjs`) beside `swiss`'s flat fills and
   `notebook`'s hand: each card is the ground in its category's outline at 1.8 pt, the database a second outline
   inside it (6 pt in, 1.2 pt), the kind's label in the category's colour and the name in the ink. The categories map
   as `fillRoleOf` maps them: the accent's category (security) amber, what lies outside the pair `ink`, the database
   the ink twice, and every other category teal. `drawCard` draws the flat rectangle and, where the look gives a
   database's inner edge, the inner rectangle; the kind's label takes the category's colour through the field's `kind`.
   `colorsOf`'s roles also name the dye steps (`newest`, `newer`, `older`, `oldest`) and a `muted` role on the look, so
   this style's wires take the prototype's line grey (`older`) and its quiet labels the dim (`oldest`).
5. **Wires are straight, square-ended and mitered.** The style sets `wireJoin: "miter"`: the pen ends each wire
   square (`stroke-linecap="square"`), joins its stretches mitred (`stroke-linejoin="miter"`), and `src/poster/lines.mjs`
   turns it at no radius, where every other style bends it round (`src/poster/lines/pen.mjs`); the boundary's edge
   takes the same mitred join, and `radius: 0` gives square cards and boundary. A plain wire
   is the line grey at the relation weight and a relation into the view's hub the accent at twice it, as every style
   draws the hub. The style keeps the house's line table (planned, retired, implied, boundary, citations) and its
   arrowheads.
6. **Figures stand on the house's grid, sized for the monospaced face.** `figure.grid` is
   `{ columns: 4, card: 20, pad: 0.66, steps: [2, 1, 0] }`: rows and columns come from the view's graph and the region,
   one type step and one card for a work, the key cut from the figure. The grids `swiss` (15 ems) and `notebook` (14.5 ems),
   both with steps `[2, 1]`, refused works whose names and labels the wider mono face sets past a card; with 20 ems and the
   smaller steps measured on the six works, ddwg stands in both languages (step 1 in English, step 2 in Chinese) and
   openai-responses-proxy in Chinese, and the rest are refused as the grid refuses them. The style is added to
   `tests/plate-grid.test.mjs`.
7. **The page is its own branch, laid on regions.** `house.typ` draws the page (`foot: "terminal"`): the double frame
   from `page.terminal.frame`; the head from `page.terminal.head` over the body's width; the dotted ground and its
   dashed edge over the figure's region (`page.terminal.ground`), with the work's tag above the dashed edge so no card
   stands on it; the side column in `page.regions.side`; the status bar from `page.terminal.status`. Its edges follow
   from `page.regions` (margin 60, top 282, bottom 110; side 260 wide, gutter 60): the figure and the side column share
   their top and foot, and the status bar stands under them. No coordinate is stated in the class. The shared reading
   page sets its sentences in the face the edition chooses; the style states `page.terminal.reading` (gaps 8 and 16
   points, sentences at the small size) so a sentence still stands in the two lines its row holds in the wider mono
   face. A plate whose text would pass its places is refused with `overview_terminal_refused`.
8. **The side column lists paths at the pin, then the key.** The prototype's side column lists each part the view draws
   with its files at the revision. The record stages that list (`terminalOf` in `src/plates/terminal.mjs`): each
   drawn part's number, name and files shortened as the prototype shortens them (the first file and how many more, or
   its last two segments), from the same facts the `swiss` counts read; a part that claims no file shows the dash the
   prototype prints. The key of samples stands at the column's foot, as `notebook`'s does, at half the scale its
   samples are drawn at (`page.terminal.side.key.scale`, read by `_samples`) so a column of eight parts and eight
   samples fits; the column refuses when the list and the key do not both fit.
9. **The status bar carries the plate's place, the plate's counts and the licence.** The inverted bar at the foot is the
   ink field with the ground's text, as the prototype draws it: the plate's place, the counts of the parts the figure
   draws, the relations its wires draw and the paths those parts claim, the hub's sample where the view has one (the
   hub's square and its label) and the licence. The square is a dark amber, `page.terminal.status.square` (`#8a5a00`):
   the accent itself reads only 1.47:1 on the ink field, and this step reads at 4.63:1 there. The counts are
   `swissOf`'s, computed in one place; the terminal record calls the same functions.
10. **The cover title stands at the size the page states.** IBM Plex Mono sets a title about two thirds wider than the
    house's proportional display face; at the house's cover size (120 pt) a long English title runs to four lines and
    passes the cover's question. The style states `page.terminal.cover` (80 pt), read by the cover block of
    `house.typ` where the style declares it and the house's own size otherwise. The Chinese title fits at either size;
    the one size holds both languages to the band's height.
11. **The overview's masthead stacks its claim and lead under the name.** At the house's proportional faces the
    claim stands on the name's baseline, beside the name, and the lead on the next line; the file note at the right
    yields to the lead's line when the claim would run into it (`crowded`). IBM Plex Mono sets every character 0.6 em
    wide, so a 56-character claim at the title's size (34 pt) is 1142 pt wide: from the claim's place beside a
    335 pt name it passed the live area's right edge and covered the build line, and a 183-character lead (1373 pt)
    covered the file note on the lead's line. The style states `page.terminal.masthead`
    (`claimBaseline` 92, `leadBaseline` 118, `bodyTop` 134); `house.typ` reads it where the style declares it and
    stacks the claim and the lead at the left margin on its rows, with the build and file notes at the right of the
    name's line, and `drawn.typ` starts the course at `bodyTop`. The sizes and roles stay the house's (claim 34, lead
    12.5, name 18, notes 12.5): only the rows are the style's. The house's own masthead and the other styles' are
    unchanged, asserted in `tests/terminal-page.test.mjs`.
12. **The contents' front notes take the style's pitch.** The four blocks beside the contents' rows (the overview's
    entry, the scope, the limits and the reading note) are set in the summary face at 18 pt; IBM Plex Mono wraps the
    English notes into 19 lines where the house's serif sets fewer, and the four blocks came to 774 pt against the
    714 pt the page holds, one point short of the house's 16 pt floor under a rule. The style states
    `page.terminal.front.pitch` (24 pt), read by `_note` in `house.typ`; the size stays 18 pt and other styles keep
    the house's 27 pt. The English sample ddwg fits at the new pitch; the Chinese one fits at either.
13. **A crossing is an arch and a joint a dot, on every style.** The owner ruled on 2026-12-24 that a crossing
    without joining is drawn as an arch bridge and a joining line ends in a dot, for all styles and looks. The dot
    already stood; the crossing was a gap, a break either side of the other line. `lines.rows.crossing.hop` (1.9 ×
    the line's weight, the same share the gap was) is now the radius of a semicircular arch the shorter wire takes
    over the other: `strokes` draws the arch as an `A` arc in the SVG path, bulging to the left of travel, and
    carries its sampled points for the drawing's report; a hand-drawn pen shakes the stretches but draws the arch
    exactly, since the bridge is a mark like the joint's dot. `drawLines` keeps both wires in one run, the key
    samples draw it in SVG (`lineSample`) and in Typst (`_sample`), and `docs/reference/lines.md` and the reading
    page's words name the arch in every language. A crossing nearer than its radius to a stretch's end or to the
    arch before it is left straight, and the key names the crossing only where the figure arches one. The rule
    lives at the shared owner, so the style branch only inherits it.

## Survey

`tool-survey "terminal page class in typst and figure role colours for a dark monospace page style"` (2026-12-24) listed
deployed Skills for web design and document work, no library package in the skill library or market, and no installed
tool that draws the product's terminal page from its house tokens. The shortfall: the page class has no monospaced
page branch, and `colorsOf` had no per-category outline mode. The style reuses the page class's existing branches and
the figure's own pen; only the new branch and the `outline` look are written.

## Risks / Trade-offs

- [A new style's page could break the shared page class] → the page is a separate branch, and the published works
  keep `register`; the full suite and the samples are checked.
- [The dark ground may not read on a projector] → stated as unproved in the 2026-12-09 design; the samples are read
  by the owner before archive.
- [The prototype's measures may not suit the product's plate record] → the samples are built from a real work in
  both languages and read by the owner before archive.
- [The wider monospaced face refuses works the proportional styles hold] → the grid's card and steps are sized for it,
  and the reading page states its own gaps and sentence size; the rest are refused as the grid refuses them. On the
  overview page the face sets more lines: measured on the v5 sample models that state an overview, the Chinese forms
  and ddwg in English and filmkit in both languages fit, while the English forms of aigw-client and
  architecture-publisher reach 865 and 902 pt against the 850 pt limit at the closest spacing and are refused with
  `overview_too_tall` (their Chinese forms fit).
