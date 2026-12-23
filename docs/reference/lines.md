---
subject: architecture-publisher:lines
role: reference
state: canonical
relations:
  governed_by: ../product-contract.md
---

# Line values

A plate's lines are drawn from one table inside the product, the `lines` section of `src/house.json`. The figure,
the key and the tests read it; a model cannot name, add or change a row. The table holds what a row means, how it
is drawn, what it answers, whether a work has tested it, what a delivery's HTML page does for it and its sample in
the key; the table below is written from it.

<!-- widths: written from tests/fixtures/line-tables.mjs by tools/docs/references.mjs; do not edit -->

Values are in the plate's drawing space, in which one pixel is one pixel of an image 2400 px wide, 0.8 px of one 1920 px wide and 0.4 px of one 960 px wide: the three widths the trials measured at.

<!-- end of widths -->

<!-- lines: written from src/house.json by tools/docs/references.mjs; do not edit -->

| Row         | Means                                                       | Drawn on a plate                                                                                                                   | Answers                                                             | Tested by a work         | On the page                                                       |
| ----------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------ | ----------------------------------------------------------------- |
| `relation`  | a relation between two parts                                | continuous, 1.6 px                                                                                                                 | Which part acts on which?                                           | yes                      | a connection's line, as the page's renderer draws it              |
| `emphasis`  | a relation into the view's hub                              | continuous, 2 × the relation's weight; arrowhead 1.45 × as large                                                                   | Which part do most relations lead to?                               | yes                      | no expression                                                     |
| `implied`   | a relation another relation already leads to                | dashes of 9 px, gaps of 6 px; at a relation's weight                                                                               | Does a reader reach this relation through another line of the view? | not yet tested by a work | a connection's line, as the page's renderer draws it              |
| `boundary`  | the edge of the described repository                        | dashes of 24 px and dots of 2.5 px, 4 px apart; 1.6 px                                                                             | Is part X inside the described repository?                          | yes                      | a region around the parts inside, as the page's renderer draws it |
| `joint`     | a relation's line that ends on a line of the same relations | a dot of radius 1.75 × the line's weight where it ends on the other                                                                | Does this line join that one here, or only cross it?                | not yet tested by a work | no expression                                                     |
| `crossing`  | two lines that cross without joining                        | a bridge over the other, 5.5 × a relation's weight in radius; the other broken by 1.9 × the line's weight either side of its crown | Does this line join that one here, or only cross it?                | not yet tested by a work | no expression                                                     |
| `citations` | the files a relation cites                                  | a number                                                                                                                           | How many files does the model cite for the relation?                | yes                      | no expression                                                     |
| `planned`   | a planned part or relation                                  | dashes of 24 px, gaps of 6 px; at a relation's weight                                                                              | Is X built, planned or retired?                                     | not yet tested by a work | a dashed line for a relation, the same as a retired one           |
| `retired`   | a retired part or relation                                  | dashes of 1.5 px, gaps of 3.5 px; at a relation's weight                                                                           | Is X built, planned or retired?                                     | not yet tested by a work | a dashed line for a relation, the same as a planned one           |

<!-- end of lines -->

Weight carries one thing: emphasis, at a heavier weight than the ordinary one. A line's type carries the rest, each at
a relation's weight: short dashes for a relation that other relations of the view already lead to, on a drawing sheet,
in a radial figure and in a spine, long dashes for a
planned one, dots for a retired one, and a dash-dot line for the boundary. In every plate, with a checkout or without, a
relation into the view's hub that is not retired is drawn at the heavier weight in the hub's colour (the style's hub
role, the oldest dye where it names none) and ends inside
its larger arrowhead; a planned one keeps its dashes, and a retired one keeps its faint colour, the ordinary weight
and its dots. In plates that draw strips, a relation that cites files carries their number near its source, in the smallest figure type
and its line's colour, at the first place along its own line where its figures touch no part, label, line or other
number; with no such place it stands at the first and the result carries the warning `citation_count_touches`, which
names the plate and the relation. In plates that draw no strip, whose build reads no checkout or whose model claims
no files, no line carries a number. A plate drawn as a spine gives the heavier weight to
the path along its stations instead, in any plates: its line, its turns and their arrowheads are drawn as the
`emphasis` row draws a relation into the hub, a relation into the hub is drawn at the ordinary weight, and the key
names the heavy line the main path.

The `emphasis` row stands by the owner's ruling of 2026-11-15 and not by its reading. When the rebuilt plate was
read, every reading named the hub, and two of eighteen gave the name of one of the parts that lead to it with one
character wrong or left out, both on the image 960 px wide: 34 answers right of 36, where the line set beforehand
asked for 35.

The `implied` row stands by the owner's ruling of 2026-12-17, which replaced that of 2026-12-14 drawing the line at
half a relation's weight in a lighter tone; no reading has tried either. A relation from one part to another, beside
relations of the same view that lead from the one to the other in two steps or more, is drawn at a relation's weight
and in its colour, in dashes of 9 px with gaps of 6 px: the main chain stands out of the lines that repeat it, and the
direct relation is still on the plate. Weight alone did not tell the two apart: the trials fixed the limit for two
weights at effective widths 1.0 px apart at 1920 px, where a relation is 1.28 px wide and the half-weight line was
0.64 px. A line's type is told apart where its weight is not, as ISO 128-20 gives each type its own meaning, and Schwank
(2016) found dashed lines best for secondary edges. The short dash is less than half the planned line's, so the two
patterns are not taken for each other. On a sheet the relation's number is set in parentheses, `(R3)`, as a drawing
sets a reference dimension, one derived from others, in parentheses (ASME Y14.5-2018 §4.4.6, ISO 129-1), and its ring
is drawn wider to hold them. The row is marked not yet tested by a work.

The `joint` and `crossing` rows are how two lines read where they meet, after IEEE Std 315-1975 §3.1.5 and §3.1.6: lines
of the same relations that meet in three directions or more take a dot there, and of two lines that cross without joining
the level one runs over the upright one on a bridge, or the upright one over the level where a turn leaves the bridge no
room; the line below is broken either side of the bridge's crown, so the two touch nowhere. The dot and the break are
shares of the line's weight, and every bridge is one size. The owner asked for the bridge on 2026-12-24, where a gap
alone, 3 px either side, was hard to see. Neither row has been read in a trial.

The `planned` and `retired` rows have not been read in a trial: none of the works that were read states a status. A
planned line's dashes are long, 24 px with gaps of 6 px, after the long dash of ISO 128-20, and the boundary breaks
the same long dash with a dot, as IEC 61082-1 draws a boundary frame, so neither is taken for the other. A build that draws a row marked "not yet tested by a work" carries the warning `line_row_untested`, which
names the plates.

Widths that are not a relation's line or the boundary are not in the table: a card's outline, an
icon's strokes, and a matrix's cell rules and diagonal. They stand in `strokes` of `src/house.json`, in the figure's pixels.

The key of a plate holds the sample of a row exactly when its figure draws the row; a plain relation's line has
none. The sample of the `implied` row is a line at a relation's weight in its own dashes and with its arrowhead, and its words say what the dashes and the parentheses mean. The sample of the `joint` row is two lines at a relation's weight, one ending on the other at its dot, and that of the `crossing` row one crossing the other on its bridge. A page drawn as a sheet sets every entry of the plate's key in its own key, after the specimens of a part's number and of a relation's number: the count of cited files, the dashed line, a joint and a crossing, the boundary, the outside ground and the statuses; the date the age bands count from stands in its title block, and a sheet draws no band and no strip. The sample of a planned or a retired row is a line at a relation's weight, as the figure draws one, in the
dash its row names for the key, Typst's `dashed` and `dotted`, not the dashes the figure draws. The page has no expression of emphasis, of a joint's dot, of a crossing's bridge or of the number of cited
files; nothing refuses on that column.
