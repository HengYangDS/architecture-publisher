---
subject: architecture-publisher:compositions
role: reference
state: canonical
relations:
  governed_by: product-contract.md
---

# Compositions reference

The [operations reference](operations.md#layout-and-media) states what a build lays out and measures; this page says how
a plate is composed: the figure in its region, the words beside it, and the three compositions an author may name in
place of rows. Every page style composes its plates this way; a style chooses the region, the faces and the look.

## The figure and its region

A figure is composed for the region its page gives every figure, whatever the plate says beside it: the box the page
style states (`page.body`), or three quarters of the body's width, beside the reading's column. The grid that divides
the region is stated once for all styles, in `plates.grid` of `src/house.json`. A card is wide enough for a name of about
24 letters in the style's own face, two columns stand 4.5 ems of a name apart so that the wires between them have a way,
and the region takes the number of columns that comes nearest to that; a smaller type step holds more of them. The first
and the last column and the first and the last row stand one `hang` inside the region's sides, so the outer lanes and the
boundary's edge reach the region's edge and no further; the rows are spread over its height, and no card is stretched
([why](../research/figure-as-a-whole.md)). A view of one row stands in the middle of the height, and a part alone in its
middle.

A view's rows and the column of each card are chosen before its words are read, from its parts, its relations and the
region, so the languages of a work share one figure. The rows are the tiers the view declares, in order, or follow its
relations: as the engine layers them, wrapped at each narrower limit, layered under one, or with a lone card set in the
row above or below. A view that declares no tiers is also set on rows sought for the wires that cross fewest, some of
whose relations point up. A tier is cut into further rows only where it holds more cards than the region has columns,
and two tiers never share a row; a tier's name is not printed. Every set of rows is first asked how many wires its ways
cross; those that cross fewest are laid out, and the best of these are weighed in every way: with their rows of several
cards spread to the region's sides, unless parts outside the repository stand in or between the rows of those inside;
with its wires kept between the outermost cards; with the sides of its cards open to the wires, or their heads and feet
alone; and with a trunk where its rows give one. Of those that fit, the plate takes the one that costs its reader least:
wires that cross, routes read as another's, wires that run round the outside, turns, the largest blank rectangle, and
channels drawn out by too few rows. A wire leaves the region only where the page leaves it room beside, as a sheet's
frame does, or at the least type step, and elsewhere the columns draw in for it; a part outside always stands beyond the
boundary, and a relation between two parts inside within it with its words. The plate takes the first arrangement its
own words fit, and where its wires cross on them the cheapest of the first four. The words on a line stand on one row,
up to the widest label the figure sets and, between two cards of a row, the room their gap leaves; they are folded where
they are longer, and where no arrangement holds them so.

The figures of a work share one type step, the largest at which every view stands, and one card, as wide as the widest
name, kind or strip of the work asks and no wider than a column. A name wider than the card is set smaller, down to its
details' size, with the row it stands in, and the build says so (`plate_name_reduced`). Where one view sets the whole
work at a smaller step, the build names that view and why (`plate_type_reduced`): a part's text no card holds at the
step above, or rows the region does not hold there, with the seams its author could split it along. A view the grid does
not hold at the least step is planned by its groups where the model gives them, and is else refused with
`plate_unfittable`, naming a part's text that no card holds or the view's count of parts and relations.

Relations that share a hub, the other end's row, label, details and status run on one bus with one label. When a bus
writes one label for several relations it writes it once, on the stretch of its line every relation of the bus
travels: the hub card's stem to the jog where its branches split or join, never on a branch or on a jog only some of
its relations travel. Relations that state different things keep their words on their own branches.

A card that many relations enter takes them on a trunk ([why](../research/trunks.md)). Where at least three relations
that no bus takes enter one card from one side, the relations from its adjacent row, two or more of one status, share
one bar in the band next to the card, one stem and one arrowhead into it, and each relation's label stands on its own
branch, all on one label row; a relation of that status from a row further on that side joins the trunk where its
corridor reaches the card's channel. The card keeps its natural size and every line its one weight. To the route
measure, a branch and its label are one relation's marks with the bar or stem the branch leaves. An arrangement whose
placement splits the trunk is dropped, since the plain wires on their own placement stand beside it.

## The words beside the figure

The column beside the figure, a quarter of the body less a gutter of 40 points, carries the view's summary on tinted
paper and under it a note for each part that states a detail ([why](../research/part-notes.md)): the part's name, the
number and the size of the files it owns at the right end of that line where the build read them, and its details, run
on. A card sets none of these: it carries a disc of one size with its note's number, on its top left corner, or on the
next corner clockwise where that one would touch a line, a label, the frame or another disc. The numbers run in reading
order, row by row from the top and left to right. The notes take the text size or the least smaller one at which the
column holds them with every detail, then with each part's first detail alone; a detail is never cut. Notes the column
does not hold are left out, the summary stands alone and the build says so (`plate_notes_unset`). A view that says
nothing leaves the column blank: neither its figure's region nor its step changes with what stands beside it.

A style that counts what it cannot verify (`page.unverified`, `register`) states the number of files alone, `claims no
file` in its accent where a part claims none, with a hair rule under each note; a plate of it that sets no notes tables
its parts in the column. A page that keys its figure or schedules its parts itself, as `swiss`, `notebook`, `terminal` and
`drawing` do, sets its own words and no notes. A page that keys its figure samples the marks it draws: each way a card is drawn, once, with the
kinds and the status drawn so, and each line but a plain relation's.

## The matrix, the radial figure and the spine

A view may name its composition ([where](model.md#views)). It is drawn in the same region at a type step of its
own, with the same words beside it, and leaves the step of the views in rows to them; no rule chooses one for a view that
names none. Where it does not fit, the plate
is drawn in rows, the build reports `plate_composition_unfitted` and the composition records `refused` with its `kind`
and `why`: `size` for a matrix that fits at no step, `page` for one on a page that keys its figure or schedules its
relations itself, and for the others `parts`, `cards`, `boundary`, `lines` or `labels`, the furthest its
layouts came to.

A matrix takes the largest type step it fits at. In it each part has a row and a column, in the order its relations flow, sources first and the parts of a cycle
together; a cell holds the label of the relations from one part to another, tinted in their line's colour, and the
number of files they cite where the plates count them. A label that every mark of a row or a column shares is said once
at its head, the boundary is a bracket over the inside rows and columns, and the empty corner reads "from ↓ to →" in the
plates' language. The matrix draws no line, so it has no crossing, route or bend, and its balance counts its heads, its
filled cells at their tint and its words as mass and its rules as strokes, as a wire counts, so an empty cell is not
blank; not its diagonal or brackets. Its key draws the boundary as a bracket and a planned or retired status as a cell
edged in its dash, as the matrix draws them.

A radial figure ([why](../research/radial.md)) sets the part related to the most others in the middle and the others
round it, a part outside the repository beyond the boundary; a centre outside it is not drawn. Of its layouts it takes the
one whose crossings, route defects, bends, gates missed and blank weigh least, then the largest type step. Its lines run straight
at any slant, each label on its own line and as far from other lines as the route measure's label clearance.

A spine ([why](../research/spine.md)) folds the view's main path into two or three rows read left to right and back, the
line turning down at the frame's side under an arrowhead; every other part stands above or below the station it relates
to most, a part outside beyond the boundary or in a row of its own, and one related to no station above or below the
rows. Lines run across and down: a branch's with one bend at most, a relation between stations not next to each other
down, with one bend or as a Z, or, for one at most, over or under its row. No card comes nearer the frame than the
figure's row padding. Each relation from a station to the next takes the table's heavy weight, dye and arrowhead, as one
into the hub does, and the key names that line the main path; every other line is plain. Of its folds it
takes the one with the fewest crossings, then route defects, then balance gates missed, then the largest type step. A
main path too short to fold is refused with `parts`.

## What the record holds

A plate's `composition` in the manifest and in `check --json` records how it was composed:

- `wrap` and `flat`: the row limit its rows were wrapped at and whether they were layered flat, with `bounded: true`
  where they were layered under a narrower limit, `moved` for the cards set in a neighbouring row, and `arranged: true`
  where the rows were sought for the wires that cross fewest;
- `grid`: its `columns`, its `card` in px, and which `arrangement` in order of cost its words fitted, 0 the first; or
  `kind` with a radial figure's `centre` or a spine's `stations` and the cards in each of its `rows`;
- `refused`: a composition its author named that is not drawn, and why;
- `step`: the type step it is drawn at, the work's for a view in rows, and `held`: why this view does not stand at the
  step above;
- `notes`: `shown`, `details` or `lead`; their `count` and, as `numbers`, the parts in the order the discs and the notes
  share; their `size` where it is under the text size; the cards whose disc `moved` off the top left corner, or found no
  clear corner (`touching`); or, on a plate without notes, `why`: `none` where no part states a detail, `length` where
  the column does not hold them, or `page` where the page sets its own words.
