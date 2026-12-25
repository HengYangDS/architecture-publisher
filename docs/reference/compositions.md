---
subject: architecture-publisher:compositions
role: reference
state: canonical
relations:
  governed_by: ../product-contract.md
---

# Compositions reference

The [operations reference](operations.md#layout-and-media) lays a view out in rows and sets its plate; this page says
how the plate's composition is chosen and drawn: in tiers, or as a matrix, a radial figure or a spine.

## Figures on a grid

The page styles `swiss`, `notebook` and `terminal` state a grid for their figures (`figure.grid` in `src/house.json`), and
none of the rules below chooses a composition for them. A view's rows and the column of each card are chosen from its parts and
relations and the page's region, before its words are read, so the languages of a work share one figure. Of the
arrangements that fit, the plate takes the one that costs a reader least: wires that cross, routes read as another's,
wires round the outside of the region, the largest blank rectangle, and channels drawn out by too few rows. The figures of a work share one type step, the
largest of the grid's `steps` at which every view stands, and one card, as wide as the work's widest name or kind asks up
to `card` ems of a name. The first and the last column and the first and the last row stand one `hang` inside the
region's sides, top and bottom, so the outer lanes and the boundary's edge reach the region's edge and no further;
the rows are spread over its height and no card is stretched. A view's declared tiers fix its rows, and their names
are not printed. The composition
records `grid`: its `columns`, its `card` in px, and which `arrangement` in order of cost its words fitted, 0 the first.

A view of one row stands in the middle of the region's height, and a part alone in its middle. A name wider than the
card is set smaller, down to its details' size, with the row it stands in, and the build says so
(`plate_name_reduced`). A view the grid does not hold with its words at the least step is planned by its groups where the
model gives them, and is else refused with `plate_unfittable`: for a part's text that no card holds, which the message
names, or for more parts and relations than the region carries. A composition the author names is not drawn on a grid
(`plate_composition_unfitted`).

A page that keys its figure samples the marks it draws: each way a card is drawn, once, with the kinds and the status
drawn so, and each line but a plain relation's.

## Tiers and their figure

A plate in tiers draws every card at the size its content and its type step give it: no card is stretched to fill the
body, neither as a band across the figure, nor standing the figure's height, nor with its row spread across the width
([why](../research/figure-as-a-whole.md)). The plate's box, its width and its reading, is chosen on the rows the
engine draws, as the [operations reference](operations.md#layout-and-media) states, and so is the box's own figure. In
that box the plate draws the figure of a view whose rows follow its relations from more sets of rows besides: the rows
the engine layers under a narrower row limit of four, three or two cards, a card set at another depth rather than a
wide row cut; and each set of rows with a lone card set in the row above or below it, where that row stays within its
wrapping's limit, at most six sets for one. Of the compositions with no more crossings, no more route defects and no
smaller type step than the box's own figure, it takes the fewest crossings, then the fewest route defects, then in a
ranked plan the blank gate passed, then the largest type step, then the outline that covers most of the box (each row
from its first card to its last and as tall as the row, each channel between two rows at the mean of their spans),
then the widest wrapping, layered rows before flatter ones, and the least of the body left blank. The outline never
weighs a view that declares its tiers: its figure is taken as the box's own was, so the type step chooses the wrapping
of its tiers, and in a ranked plan the blank gate. A plate's cards set their details where the view lays out with
them at the figure's type step, from the rows its engine draws or its further rows, with no more crossings and no more
route defects than its figure of compact cards; a plate without notes sets them at whatever type step the view needs,
as the [model reference](model.md#parts-and-palette) states.

A plate that still misses a gate is planned ranked: among the compositions that wire as well as the best, the
blank-rectangle gate passed before the larger type step. The plate takes the ranked layout on its terms, read on the
plate as it would be published: with it, the plate passes a gate it misses without it, misses none it passes, wires no
worse, leaves no larger blank rectangle, sets no card's name smaller and no relation's label on more lines. The ranked
layout is the tiers figure's: a plate drawn as a matrix, a radial figure or a spine takes the box of its figure in
tiers unranked. The composition records `moved`, the cards set in a neighbouring row in the order they moved,
`bounded: true` where the rows were layered under a narrower limit, and `ranked: true`, each only where it applies; a
plate in tiers whose view the matrix's rule weighed records, as `tiers.routes`, the route defects the rule read.

Relations that share a hub, the other end's row, label, details and status run on one bus with one label. When a bus
writes one label for several relations it writes it once, on the stretch of its line every relation of the bus
travels: the hub card's stem to the jog where its branches split or join, never on a branch or on a jog only some of
its relations travel. Relations that state different things keep their words on their own branches.

A card that many relations enter takes them on a trunk ([why](../research/trunks.md)). Where at least three relations
that no bus takes enter one card from one side, the relations from its adjacent row, two or more of one status, share
one bar in the band next to the card, one stem and one arrowhead into it, and each relation's label stands on its own
branch, all on one label row; a relation of that status from a row further on that side joins the trunk where its
corridor reaches the card's channel. The card keeps its natural size, every line its one weight, and a tee no dot. To
the route measure, a branch and its label are one relation's marks with the bar or stem the branch leaves. A trunk has
no way across its channel where its labels cannot stand side by side, clear of the other branches and at least the
join apart where the medium sets one (the distance two relations' marks on one row keep), the label gap apart where it
does not. A plate lays each set of rows that gives a trunk out with it and without it; a layout laid out for a trunk
that its placement splits draws the plain wires on a placement costed for the trunk, and is dropped. Among a plate's
compositions of the same rows and channels at one type step, the trunk follows the plain wires where they wire alike;
otherwise it is weighed as any composition is, for the box, the summary above a figure, a ranked layout and the figure
in the box. Where the plan with trunks draws one, in its figure at the full width or in its box, the rules that choose
a matrix, a radial figure or a spine read the plan without trunks, and the plate is composed without trunks unless
both plans are drawn in tiers; the route defects it records as `tiers.routes` are those of the figure in tiers of the
plan it is composed from.

Each tier's label carries a capital letter in its ring, in reading order: A, B, C and on, then AA and AB after Z. A
plate's parts take numbers, on their discs and their notes (below), so that the two never read as one series: a
drawing sheet marks its zones by letters and its items by numbers. The letters stand on every plate in tiers whose
style states no grid, with notes or without.

## Part notes

A plate in tiers sets a note for each part it draws that states a detail or claims a path
([why](../research/part-notes.md)): the part's name in semibold, each detail as its name and text, and the paths the
part claims on a last smaller line, as many as the line holds and the rest counted. Its card carries a disc of
one size with the note's number on its top left corner, or on the next corner clockwise where that one would touch a
line, a label, the frame or another disc, and on its top left corner where none is clear; the numbers run in reading
order, row by row from the top and left to right, and the discs and the notes are the same parts. The notes stand in
the first of these places whose notes fit, every line within its column, and whose figure, laid out in the box they
leave at the plate's type step or a larger one, wires no worse than the plate without them:

1. one column beside the figure, the narrowest of three, four or five of the body's twelve modules, a gutter from it,
   the view's summary at its head and the last line at the body's foot;
2. where one column of three modules does not hold them, two such columns, the notes filling the first and flowing
   into the second;
3. a band under the figure in two, three or four columns balanced in height, its last line a gutter above the key, the
   figure keeping its width over it and the summary where the plate without notes sets it.

The places are tried with every detail and path, then without the paths, then with each part's first detail alone; a
detail is never cut, the last is not tried where the plate without notes sets every detail on its cards, since notes
say no less than the cards they replace, and a content that sets the same notes as the one before it is not tried
again. A word, or a stretch of a path between two slashes, wider than its column fails the place, since text is never
shrunk. Where none is taken, the plate is drawn as it is without notes, its cards setting their details where they
fit. A plate with notes sets no details on its cards and no list of where its parts live, the paths standing in the
notes that carry them and in the index; a plate drawn as a matrix, a radial figure or a spine sets no notes. The composition records `notes`: the `place`, its `columns` and, beside the
figure, `modules`; what the notes hold (`shown`: `all`, `details` or `lead`); their `count` and, as `numbers`, the
parts in the order the discs and the notes share; the type step and wiring of the plate without them, and whether its
cards set their details (`before`); each place `tried` before with its reason (`length`, `type`, `wiring`,
`unmatched` or `order`); and the cards whose disc `moved` off the
top left corner, or found no clear corner (`touching`). A plate without notes records `why`: `kind`, `none`,
`page` (the page style sets no notes beside its figure, as a drawing sheet and the styles on a grid do), or the last
place's reason. The plate's reading is `notes` where they stand beside the figure. In a page style that counts
what it cannot verify (`page.unverified`, `signature`), the notes also carry each part's files at the pin at the
right end of its name line (`claims no file` in the accent where it claims none) and a hair rule closes each note,
and the reading column tables the parts in place of the summary alone.

## The matrix, the radial figure and the spine

A view drawn as a matrix, a radial figure or a spine ([when](model.md#views)) keeps the box its figure in tiers takes
beside its reading, so the plate's width, reading and summary are those of tiers. In a matrix each part has a row and
a column, in the order its relations flow, sources first and the parts of a cycle together; a cell holds the label of
the relations from one part to another, tinted in their line's colour, and the number of files they cite where the
plates counts them. A label that every mark of a row or a column shares is said once at its head, the boundary is a
bracket over the inside rows and columns, and the empty corner reads "from ↓ to →" in the plates' language. The
matrix takes the largest type step at which it fits; it draws no line, so it has no crossing, route or bend, and its
balance counts its heads, its filled cells at their tint and its words as mass and its rules as strokes, as a wire
counts, so an empty cell is not blank; not its diagonal or brackets. Its
composition records `kind: "matrix"` and, as `tiers.routes`, the route defects of the full-width tiers figure that
chose it: the figure the plate's composition order takes at the full width from the rows its engine draws. Its key draws the boundary as a bracket and a planned or retired status
as a cell edged in its dash, as the matrix draws them.

A radial figure ([why](../research/radial.md)) sets the part related to the most others in the middle and the others
round it, a part outside the repository beyond the boundary; a centre outside it is not drawn. Its lines run straight
at any slant, each label on its own line and as far from other lines as the route measure's label clearance. It takes
the largest step it is drawn at, recording `kind: "radial"`, its `centre` and, as `tiers.step`, its tiers figure's
step: the figure in tiers the plate would draw in its box, its further rows weighed, so a rule's radial figure or spine
is never set smaller than that figure. Where the rule's radial figure cannot be drawn or would set smaller type, the
plate falls to the matrix's rule
and records `refused` with `kind: "radial"` and `why`: `parts`, `cards`, `boundary`, `lines`, `labels` or `type`.

A spine ([why](../research/spine.md)) folds the view's main path into two or three rows read left to right and back, the
line turning down at the frame's side under an arrowhead; every other part stands above or below the station it relates
to most, a part outside beyond the boundary or in a row of its own, and one related to no station above or below the
rows. Lines run across and down: a branch's with one bend at most, a relation between stations not next to each other
down, with one bend or as a Z, or, for one at most, over or under its row. No card comes nearer the frame than the
grid's row padding. Each relation from a station to the next takes the table's heavy weight, dye and arrowhead, as one
into the hub does, and the key names that line the main path; every other line is plain. Of the steps from its tiers
figure's up where the rule takes it, and of all where its view names it, it takes the figure with the fewest crossings,
then route defects, then gates missed, then the largest step, recording `kind: "spine"`, its `stations`, the cards in
each of its `rows` and, as `tiers.step`, its tiers figure's step. Where none is drawn, or the rule's would set smaller
type, the plate records `refused` with `kind: "spine"` and a `why` from the radial figure's list, `parts` meaning a
main path too short to fold; a spine the rule took falls to the matrix's rule.
