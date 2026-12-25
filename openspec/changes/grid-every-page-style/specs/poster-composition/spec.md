## ADDED Requirements

### Requirement: One region for every figure

A plate's figure SHALL be composed for the region its page gives every figure: the region the page style states, or the
house's, which is the figure's share of the body less the paper its boundary hangs in. No summary, note or key SHALL
change the region.

#### Scenario: A view with a long summary

- **WHEN** a view is built once with a summary of one sentence and once with one of twenty
- **THEN** its figure is the same in both

### Requirement: The columns of a region

A card SHALL be no wider than a name of 24 letters asks in the page style's own face, and the wires SHALL have a way of
4.5 ems of a name between two columns. The region SHALL be divided into the number of columns that comes nearest to
that, so that a smaller type step holds more of them.

#### Scenario: Tiers of six parts

- **WHEN** a view declares three tiers of six parts, and the region holds four columns at the largest type step and six at
  the least
- **THEN** its figure at the least step has each tier in one row

### Requirement: What a figure costs its reader

Of the arrangements that fit its region a view SHALL take the one that costs a reader least: wires that cross, routes read
as another's, wires that run outside the outermost cards, the largest blank rectangle, and channels drawn out by too few
rows. Each arrangement SHALL be weighed also with its rows of several cards spread to the region's sides, unless parts
outside the repository stand in or between the rows of those inside, and also with its wires kept between the outermost
cards.

#### Scenario: Two cards over four

- **WHEN** a tier of two parts stands over a tier of four, and the two cards crowd the middle of the region
- **THEN** the arrangement with the two at the region's sides is weighed as well, and the one that costs less is drawn

#### Scenario: A lane that saves one crossing

- **WHEN** a wire that runs round the outermost cards crosses one wire less than between them
- **THEN** the figure keeps its wires between the cards

### Requirement: A wire outside its region

A figure SHALL run a wire outside its region only where the page leaves a lane's room beside the region, as a drawing
sheet does inside its frame, or at the least type step.

#### Scenario: A lane in the page's margin

- **WHEN** a view of the default style stands at 24/18/18 px only with a wire outside its region, and at 20/16/16 px with
  every wire inside
- **THEN** the work is set at 20/16/16 px

#### Scenario: A lane on a sheet

- **WHEN** a drawing sheet's figure runs a wire round its outermost cards
- **THEN** the wire stands inside the sheet's ruled cell

### Requirement: Words on a line in one row

A figure in rows SHALL set the words on a relation's line in one row, up to the widest label a figure sets and, between two
cards of a row, the room their gap leaves. Where no arrangement of a view holds its words so at the work's type step, the
view MAY fold them on two rows.

#### Scenario: Words of twelve ems

- **WHEN** a relation between two rows is labelled `runs compare, accept, verify`, and an arrangement holds it on one row
- **THEN** the words stand on one row, though the place the arrangement was chosen with holds seven ems

### Requirement: Rows and wires with few crossings

A view that declares no tiers SHALL be laid out on rows sought for the wires that cross fewest beside rows that follow its
relations' direction, and a wire SHALL leave and enter a card by any of its four sides, run between the cards or round
them inside the region, and be led among all the others of its view. A crossing SHALL cost more than a route misread and
than a lane round the cards.

#### Scenario: Two hubs of the same four parts

- **WHEN** two parts of a view each relate to the same four
- **THEN** no two of its wires cross

#### Scenario: A way between the cards that would cross

- **WHEN** every way between the cards of a row from a part above it to one below crosses a wire of that row
- **THEN** the wire runs round the row inside the region, and crosses none

### Requirement: Parts outside beyond the boundary

A card of a part outside the repository SHALL stand wholly beyond the boundary, and every wire between two parts inside
wholly within it with its words. An arrangement that cannot be drawn so SHALL NOT be drawn. The boundary's name SHALL
stand over the cards at its left edge, or further right where no wire crosses it, and SHALL keep the first place where
none is clear.

#### Scenario: An outside tier between two inside

- **WHEN** a view declares three tiers: one part inside, one outside, and two inside
- **THEN** the outside part's card stands beside the boundary, not in it

#### Scenario: A wire under a single row

- **WHEN** a view of one row relates its first part inside to its third
- **THEN** the wire runs under the row, the boundary closes under the wire, and the row stands in the middle of the
  region's height

#### Scenario: Words beside the boundary's step

- **WHEN** the words of a relation between two parts inside are wider than their tier's cards leave to its right
- **THEN** the boundary passes one padding beyond the words, and its edge is whole there

#### Scenario: A name with no clear place

- **WHEN** wires cross the boundary's upper edge along its whole length
- **THEN** the name stands over the cards at the left, and the view is not refused for it

### Requirement: The words of a plate beside its figure

A plate whose page states no column of its own SHALL set, in the column beside its figure, the notes of its parts under
its view's summary, or the summary alone where no part states a detail. The notes SHALL take the text size or the least
smaller one at which the column holds them with every detail, then with each part's first detail alone. Notes the column
does not hold SHALL be left out, and the build SHALL warn with `plate_notes_unset` under the view's path.

#### Scenario: Notes a size smaller

- **WHEN** a view's notes pass the column's foot at the text size and fit it at one size less
- **THEN** they stand at that size with every detail, and the figure is unchanged

#### Scenario: A summary alone

- **WHEN** a view with a summary, whose parts state no detail, is built
- **THEN** the summary can be extracted as text from that plate's page, in the column beside its figure

#### Scenario: A view that says nothing

- **WHEN** a view has no summary and its parts state no detail
- **THEN** its plate is built with nothing in the column, and its figure stands where it would beside a summary

#### Scenario: Notes that no size holds

- **WHEN** a view's notes pass the column's foot at the least size even with one detail a part
- **THEN** the plate sets the summary alone, and the build warns naming the view

### Requirement: What sets a work's type smaller

A build and a check that plan the plates SHALL warn, where a work stands below the largest type step, of each view that
does not stand at the step above, with `plate_type_reduced` and both sizes: under the part's path where its text is wider
than a card there, or else under the view's path. For a declared view the warning SHALL name the seams its author could
split it along, or say it has none; for a generated view it SHALL say that declaring views is the way.

#### Scenario: A name too wide

- **WHEN** one part's name is wider than a card at the largest step and fits one at the next
- **THEN** the warning stands at `/components/<id>/label`, says at which size the work's names are set, and asks for a shorter
  name

#### Scenario: A view with declared tiers

- **WHEN** a view that declares the tiers "Front end" and "Back end" does not stand at the step above the work's
- **THEN** the warning stands at `/views/<id>` and names the two tiers

#### Scenario: A view whose parts span groups

- **WHEN** such a view of four parts declares no tiers, and of the model's groups one holds two of its parts, another one
  of them and a part outside the view, and a third none of them
- **THEN** the warning names the first group with 2 and the second with 1, and not the third

#### Scenario: A generated view

- **WHEN** such a view is the publisher's own, from a model that declares no views
- **THEN** the warning names no seam and says that declaring views is how the model's author can split the view

#### Scenario: A work at the largest step

- **WHEN** every view of a work stands at the largest step
- **THEN** the build carries no `plate_type_reduced`

### Requirement: Whole words in a card and a note

A card label, a kind or a detail SHALL NOT be broken inside a word, path or identifier. Text written with spaces breaks
only at them; Han and Kana text, written without them, breaks between its characters, except that a closing mark stays
with the character before it and an opening mark with the one after. The rules read the characters alone, so a text
breaks the same way on every host.

#### Scenario: A long path in a detail

- **WHEN** a note's line is narrower than its detail `refs/ethos/attestations-set`
- **THEN** the note is set at a size at which one line holds the path whole, or not at all

#### Scenario: A Chinese detail in a narrow column

- **WHEN** a note's detail is 订单数据库，主库 and its line holds five of its characters
- **THEN** the detail wraps between characters
- **AND** no line begins with the comma

### Requirement: One card for a work

The cards of a work SHALL have one width, the widest that a name, a kind or a strip of the work asks for and no more than
the region's columns hold, and every card of a row SHALL be as tall as the row's tallest. A card SHALL NOT grow to fill
its region: the room a figure leaves goes to the gaps between its columns and its rows. A work whose words stand at no
type step in that width SHALL be set in the widest the columns hold.

#### Scenario: A sparse view keeps compact cards

- **WHEN** a view of two rows of three cards is composed on a page of its own
- **THEN** no card is wider or taller than the work's text needs, and the two rows stand at the region's top and foot

#### Scenario: A store the row above reads

- **WHEN** a figure's last row holds one `database` card that three of the four cards of the row above relate to
- **THEN** it is drawn as a card as wide as every other

#### Scenario: Parts drawn without a box

- **WHEN** a page style draws no box round its parts
- **THEN** each part is as wide as its own words and no narrower than the ports of its wires, and stands flush with its
  column's line

### Requirement: A figure inside its field

No card, wire, relation label, boundary or boundary name SHALL be drawn outside its plate's field, which reaches past the
region by the room of a lane at each side and of the boundary's edge above and below. A long relation SHALL run in a
corridor or lane inside the field; an arrangement in which it has none is not composed.

#### Scenario: A corridor past the last column

- **WHEN** the only free gap for a long relation lies outside the field
- **THEN** that arrangement is rejected and the relation never runs off the page

#### Scenario: A drawing sheet's cell

- **WHEN** a drawing sheet's figure runs a lane at its side
- **THEN** the lane and the boundary stay inside the frame's cell

### Requirement: One type step for a work

A work's figures SHALL share one step of card label, kind and relation-label sizes, the largest of 24/18/18, 20/16/16 and
18/14/14 px at which every view stands. A step SHALL scale the cards' padding, icons, gaps and wires with its text, and
every card label SHALL be smaller than the view heading. A composition its view's author names MAY take a step of its
own, up to 32/24/24, and SHALL set no other view's.

#### Scenario: One dense view

- **WHEN** one of a work's six views stands only at 20/16/16 px
- **THEN** all six are set at 20/16/16 px

### Requirement: One plate a view

Each view SHALL be composed alone as one plate, set at two thirds of a point per pixel. A plate SHALL hold the view's
figure only.

#### Scenario: One plate a view

- **WHEN** a model's plates are composed
- **THEN** each view of the plan is one plate, in plan order, and each figure's cards stand inside its region

### Requirement: A view its region does not hold

A view that no arrangement lays out in its region with its words at the smallest step SHALL be planned by its model's
groups, or refused with `plate_unfittable` where it has none, and the build SHALL write nothing. The refusal SHALL name
the part whose name or kind no card holds, under the place in the model that holds that text, or else how many parts and relations the view
has.

#### Scenario: A view too large for its region

- **WHEN** a view's cards cannot be laid out in the region at 18/14/14 px
- **THEN** the build refuses with `plate_unfittable` naming the view and its parts and relations

#### Scenario: A name no card holds

- **WHEN** a part's name is wider than the widest card at the least size of every step
- **THEN** the build refuses with `plate_unfittable` at `/components/<id>/label`, or at `/groups/<id>/label` for a group

#### Scenario: A kind no card holds

- **WHEN** the label of a part's kind is wider than the widest card at every step
- **THEN** the build refuses with `plate_unfittable` at `/kinds/<id>/label`

### Requirement: A strip's length

The plates SHALL draw their largest part's strip 10.5 ems of a card's name long at the work's type step, on one scale for
every plate, and every card SHALL be at least as wide as its strip within its padding.

#### Scenario: A strip keeps to its box

- **WHEN** a work's largest part owns ten times the bytes of the next
- **THEN** its strip ends inside its card's padding and the next is a tenth as long

#### Scenario: A smaller type step

- **WHEN** a work is set at 18/14/14 px
- **THEN** every plate draws its strips at 189 px for the largest part, and each key's sample strip shows that scale

### Requirement: One baseline a row

The cards of one row SHALL set each region at one top across the row: the name, the strip's band where any card of the row
has a strip, and the caption, so the captions of a row stand on one baseline. A name SHALL stand on one line; where one is
wider than its card, the names of its row SHALL be set at the largest size that holds each on one line.

#### Scenario: A long name in a row

- **WHEN** a row holds a card whose name is wider than the card beside a card whose name is not
- **THEN** the two names are set at one smaller size, and the two cards' captions stand on one baseline

### Requirement: Runs of a note's text without word spaces

In the plates whose language is written without spaces between words, the run of each line of a part's details SHALL
report the width Typst sets the line in, and the run of a line to be spread SHALL also name its measure.

#### Scenario: A line to be spread

- **WHEN** a plate of a language written without spaces between words holds a
  detail line, not its detail's last, whose slack is no more than a tenth of an
  em for each place it opens
- **THEN** that line's run names the measure, and the part's text block is
  measured at it

#### Scenario: A detail's last line

- **WHEN** a plate of a language written without spaces between words holds a
  detail's last line of Han and letters
- **THEN** its run names no measure and reports the width Typst sets it in,
  narrower than the CJK face alone measures it

### Requirement: A note's line within its column

A column SHALL hold a plate's notes only where every line of each note stands within it: a word wider than the column
SHALL fail the size it is tried at, since a line of a note is never shrunk alone.

#### Scenario: A word wider than the column

- **WHEN** a detail holds one word wider than the column at every size
- **THEN** the plate sets no notes and the build warns naming the view

### Requirement: What a plate records of its notes

The manifest SHALL record for each plate where its notes stand, what they hold (`details` or `lead`), their size where it
is under the text size, their count, and the parts by number in the order the discs and the notes share; or why the plate
has none: `none` where no part states a detail, `page` where the page sets its own words there, and `length` where the
column does not hold them.

#### Scenario: Numbers and notes one to one

- **WHEN** a plate sets five notes
- **THEN** its record lists five parts by number, each the part of the disc and of the note of that number

#### Scenario: Notes the column does not hold

- **WHEN** a plate's notes fit its column at no size
- **THEN** its record gives `length` as the reason

### Requirement: A named composition that does not fit

A named matrix, radial figure or spine that its region does not hold, and a matrix on a page that keys its figure or
schedules its relations itself, SHALL leave the view in rows, its record saying which was refused and why, and the build
SHALL warn with `plate_composition_unfitted` under the view's `composition`.

#### Scenario: A centre outside the repository

- **WHEN** a view names `radial` and the part related to the most others lies outside the repository, others inside
- **THEN** its plate is drawn in rows, and its record gives the boundary as the reason

#### Scenario: A matrix on a sheet

- **WHEN** a view names `matrix` in a work set as a drawing sheet
- **THEN** its plate is drawn in rows, and its record gives the page as the reason

## MODIFIED Requirements

### Requirement: Graph-first content

Cards SHALL show their category color, kind icon and label; relations SHALL show their label and details on their wire,
once per bus. A part's details SHALL stand in its note or, on a page that sets no notes, in the index. Posters SHALL NOT
print claim records, digest lists, status tables or reading indexes.

#### Scenario: A component with details

- **WHEN** a component declares `owns: account tokens`
- **THEN** its card shows its icon and its label, and its note that detail

### Requirement: One part

Every part SHALL be drawn as one card of regions, from its top: its name; the strip of the files it owns; and a caption of
its kind's icon before the kind's label. Its outline SHALL tell its status and its ground whether it lies inside the
repository. A region SHALL be drawn only where the part has the fact: a part that owns no file has no strip. The number
and the size of its files SHALL stand at the end of its note's name line.

#### Scenario: A part that owns files

- **WHEN** a part owns one file of 21 KB and states one detail
- **THEN** its card holds its name, its strip and its kind's icon and label, in that order from the top, and its note's
  name line ends with `1 file, 21 KB`

#### Scenario: A part that owns no file

- **WHEN** a part owns no file
- **THEN** its card holds its name and its kind's icon and label, and no strip

### Requirement: A composition named by the view's author

A view MAY name its composition, `tiers`, `matrix`, `radial` or `spine`, and the model's schema SHALL refuse any other
value. A view SHALL be drawn in rows unless its author names another. A named matrix, radial figure or spine SHALL stand
in the region its rows would have, at a type step of its own, its parts' notes beside it.

#### Scenario: A named matrix

- **WHEN** a view of 6 parts names `matrix` and a matrix fits
- **THEN** its plate is a matrix, in the region and with the notes its rows would have

#### Scenario: A named matrix that does not fit

- **WHEN** a view names `matrix` and no matrix fits its region
- **THEN** its plate is drawn in rows and the build reports a warning naming the view

#### Scenario: A named radial

- **WHEN** a view of 7 parts names `radial` and its radial figure can be drawn
- **THEN** its plate is drawn radial, round the part related to the most others

#### Scenario: A named spine

- **WHEN** a view of 6 parts names `spine` and its spine can be drawn
- **THEN** its plate is drawn as a spine

#### Scenario: A named spine that cannot be drawn

- **WHEN** a view names `spine` and its main path has three stations
- **THEN** its plate is drawn in rows and the build reports a warning naming the view

#### Scenario: Named tiers

- **WHEN** a tangled view of 12 parts names `tiers`, or no composition
- **THEN** its plate is drawn in rows

#### Scenario: Another value

- **WHEN** a view names `circle`
- **THEN** the publisher refuses the model and names the field and the values it takes

### Requirement: A radial figure

A radial figure SHALL set its centre in the middle of its region and the other parts on an ellipse that fills it, each
part the centre relates to joined to it by a straight line. A relation between two outer parts SHALL run as a straight
chord, bent once outward where it would touch a card or the centre. Its cards, labels, boundary and the clearance of its
labels from other lines SHALL follow the rules of a figure in rows, an outside part standing outside the boundary.

#### Scenario: An outside part on the ring

- **WHEN** a radial view's centre relates to an outside system among its other parts
- **THEN** the outside system's card stands outside the boundary, which encloses the view's own parts

#### Scenario: Spokes and a chord

- **WHEN** a radial view's centre relates to five parts and two of them relate to each other
- **THEN** five straight lines join the centre to those parts and one chord joins the two, touching no card

### Requirement: A spine

A spine SHALL set the stations of its view's main path in rows of alternate direction across its region, turning down at
the region's side under an arrowhead. Other parts SHALL stand above or below the station they relate to most, or beyond
the boundary or the rows. Every line SHALL run upright or across. The path SHALL be drawn as a relation into the hub is,
the key naming it the main path, and every other line plain.

#### Scenario: A turn

- **WHEN** a spine's path runs to the end of its first row
- **THEN** it turns down at the region's side, under an arrowhead, into the second row, which reads the other way

#### Scenario: A branch

- **WHEN** a part outside the path relates to one station
- **THEN** it hangs above or below that station, joined by a vertical line or one with a single right-angled bend

#### Scenario: The main path

- **WHEN** a plate is drawn as a spine in the plates that draw strips
- **THEN** its path is the heavy line, the key names it the main path, and a relation into the hub is drawn plain

### Requirement: Recorded plates and their rows

The manifest SHALL record each plate's number, view, reading (`notes`, `set` or `none`), type step, wrapping and row
shape; its grid: the columns, the card's width and which arrangement in order of cost its words took; the cards it set in
a neighbouring row and whether its rows were layered under a narrower limit; what keeps the work at its type step
(`held`); its measures: crossings, route defects, bends, empty share and rectangle, blank band, hole share and centroid;
and each gate it misses.

#### Scenario: A plate in the manifest

- **WHEN** the plates are built
- **THEN** its manifest records every plate's composition and measures

#### Scenario: A plate with a moved card

- **WHEN** a plate sets two lone cards in the row beside them
- **THEN** its record names both cards as moved

#### Scenario: A lone card joined by another

- **WHEN** a plate sets a lone card in the row of another lone card, which
  stays where it was
- **THEN** its record names only the card that moved

#### Scenario: A view that holds the work back

- **WHEN** one view of a work does not stand at the step above the work's
- **THEN** its record alone holds `held`

### Requirement: A lone card set in a neighbouring row

For a view that declares no tiers, the publisher SHALL offer each set of rows a plate tries again with a card alone in
its row set in the row above or below it, where that row stays within the region's columns, the row it leaves dropped:
one card first, the neighbouring row it relates to more first, then another of what that leaves, each set of rows once
whatever the order of its cards within a row, and at most six sets for one. Every relation SHALL still run down or within
a row.

#### Scenario: A lone card beside a row of three

- **WHEN** a view's rows are one card, three cards and one card, the first relating to two of the three and two of the
  three to the last, and the region holds five columns
- **THEN** the plate also tries the first card in the row of three, the last card in it, and both

#### Scenario: A row at its limit

- **WHEN** a lone card's neighbouring row already holds as many cards as the region has columns
- **THEN** the card is not offered in that row

### Requirement: Rows layered under a narrower limit

For a view that declares no tiers, the publisher SHALL offer, besides the rows it layers at the row limit and wraps,
the rows it layers under each of the narrower limits 4, 3 and 2, layered and flat, each wrapped at its own limit, a
card set at another depth rather than a wide row cut; its plate SHALL record a figure drawn from them as bounded.

#### Scenario: A wide row layered under three

- **WHEN** the rows of a view layered under a limit of three cost its reader less than its rows at the row limit wrapped
  at three
- **THEN** its plate draws the rows layered under three and records them as bounded

#### Scenario: A view with declared tiers

- **WHEN** a view declares its tiers
- **THEN** its plate tries no rows layered under a narrower limit and moves no lone card, and cuts a tier only where it
  holds more parts than the region has columns

### Requirement: Part notes on a plate

A plate that sets notes SHALL set one for each part it draws that states a detail: the part's name and its details, run
on. Each such card SHALL carry a numbered disc of one size on its top left corner, or on the first corner clockwise that
touches no line, label, frame or other disc, numbered in reading order, row by row from the top and left to right; its
note SHALL carry the same number.

#### Scenario: Numbers in reading order

- **WHEN** a plate draws three noted parts, two in its top row and one below them
- **THEN** the top row's cards are numbered 1 and 2 from the left, the lower card 3, and the notes stand in that order

#### Scenario: A corner that touches a label

- **WHEN** a relation's label covers a noted card's top left corner
- **THEN** that card's disc stands on its top right corner, and the plate's record names the card

#### Scenario: A part that states nothing

- **WHEN** a part states no detail
- **THEN** its card has no disc and the plate no note of it

#### Scenario: A card with no clear corner

- **WHEN** a line, a label, the frame or another disc touches every corner of a noted card
- **THEN** its disc stands on its top left corner, and the plate's record names the card as touching

## REMOVED Requirements

### Requirement: Tier labels

**Reason**: a tier's name took a column on the plates that declare tiers and on no other, so the plates of one work stood
on different columns. Four of the 82 published views declare tiers.
**Migration**: declared tiers still fix a figure's rows. A tier's name stands in the model and on the page.

### Requirement: Tier brackets

**Reason**: no plate draws a tier's label.
**Migration**: none.

### Requirement: Tier-label column

**Reason**: no plate draws a tier's label.
**Migration**: none.

### Requirement: Tier letters and part numbers

**Reason**: no plate draws a tier's label. Parts keep their numbers (Part notes on a plate).
**Migration**: none.

### Requirement: Ink-centred figure

**Reason**: a figure stands on its region's columns, which no weight of ink moves.
**Migration**: none.

### Requirement: Plate candidates

**Reason**: replaced by What a figure costs its reader.
**Migration**: none.

### Requirement: Plate composition order

**Reason**: replaced by What a figure costs its reader and One type step for a work.
**Migration**: none.

### Requirement: Plate width

**Reason**: replaced by One region for every figure.
**Migration**: read a figure's place from the plate's `frame` in the data; the manifest's `share` is gone.

### Requirement: Room for a view's summary

**Reason**: replaced by The words of a plate beside its figure.
**Migration**: none.

### Requirement: Details where a plate has the room

**Reason**: a part's details stand in its note, so that no figure gives up type for them.
**Migration**: a detail a column does not hold is named by `plate_notes_unset`; shorten it.

### Requirement: A caption that breaks

**Reason**: the number and the size of a part's files stand with its note, so a caption is the kind alone.
**Migration**: none.

### Requirement: A matrix in its tiers plate's box

**Reason**: replaced by A composition named by the view's author.
**Migration**: none.

### Requirement: The matrix chosen by the tiers figure's route defects

**Reason**: a rule that drew one view of a work as a matrix and the next in rows mixed kinds of figure no author asked for.
**Migration**: name `composition: "matrix"` on the view.

### Requirement: A hub view drawn as a radial figure

**Reason**: as for the matrix's rule.
**Migration**: name `composition: "radial"` on the view.

### Requirement: A radial figure that cannot be drawn

**Reason**: replaced by A composition named by the view's author.
**Migration**: none.

### Requirement: A sequence view drawn as a spine

**Reason**: as for the matrix's rule.
**Migration**: name `composition: "spine"` on the view.

### Requirement: A spine that cannot be drawn

**Reason**: replaced by A composition named by the view's author.
**Migration**: none.

### Requirement: A layout ranked by its blank

**Reason**: the blank is part of what every figure costs.
**Migration**: none.

### Requirement: A summary that neither the space above nor the head holds

**Reason**: a summary stands beside the figure on every plate.
**Migration**: none.

### Requirement: A summary above a figure that leaves blank beside it

**Reason**: a summary stands beside the figure on every plate.
**Migration**: none.

### Requirement: The figure in its plate's box

**Reason**: replaced by What a figure costs its reader.
**Migration**: none.

### Requirement: A figure's outline

**Reason**: the blank is measured on the figure as drawn, wires and labels with it.
**Migration**: none.

### Requirement: Cards sized by their text

**Reason**: replaced by One card for a work.
**Migration**: none.

### Requirement: Where a plate's notes stand

**Reason**: replaced by The words of a plate beside its figure.
**Migration**: none.

### Requirement: Notes kept to plates in tiers

**Reason**: a composition an author names has the same column beside it.
**Migration**: none.

### Requirement: Trunks among a plate's candidates

**Reason**: a trunk is one of the ways a structure's wires take (What a figure costs its reader).
**Migration**: none.

### Requirement: A trunk weighed as a figure

**Reason**: as for the plate's candidates.
**Migration**: none.

### Requirement: The composition chosen without trunks

**Reason**: no rule chooses a composition.
**Migration**: none.

### Requirement: A view set at the smallest type step named with its seams

**Reason**: replaced by What sets a work's type smaller.
**Migration**: read `plate_type_reduced` in place of `plate_type_smallest`.

### Requirement: The strip length that loses the fewest notes

**Reason**: a strip's length follows the type step, and no strip takes room from a note.
**Migration**: none.

### Requirement: The column figure

**Reason**: every page style sets its figures in rows on the grid.
**Migration**: none.

### Requirement: A view the columns cannot draw

**Reason**: as for the column figure.
**Migration**: none.

### Requirement: Whole-word card text

**Reason**: replaced by Whole words in a card and a note.
**Migration**: none.

### Requirement: No stretched cards

**Reason**: replaced by One card for a work.
**Migration**: none.

### Requirement: Figure containment

**Reason**: replaced by A figure inside its field.
**Migration**: none.

### Requirement: Figure type steps

**Reason**: replaced by One type step for a work.
**Migration**: none.

### Requirement: Plates

**Reason**: replaced by One plate a view.
**Migration**: none.

### Requirement: Unfittable views refused

**Reason**: replaced by A view its region does not hold.
**Migration**: none.

### Requirement: Strips keep to their boxes

**Reason**: replaced by A strip's length.
**Migration**: none.

### Requirement: The regions of a row

**Reason**: replaced by One baseline a row.
**Migration**: none.

### Requirement: Runs of a part's text without word spaces

**Reason**: replaced by Runs of a note's text without word spaces.
**Migration**: none.

### Requirement: Notes within their column

**Reason**: replaced by A note's line within its column.
**Migration**: none.

### Requirement: A plate's notes in its record

**Reason**: replaced by What a plate records of its notes.
**Migration**: none.
