# poster-composition Specification

## Purpose

Compose a model's views as graph-first pages in one fixed landscape format,
with the page, the figures and the text set together on one grid, and with
portable, deterministic SVG and PNG outputs.

## Requirements

### Requirement: Tier labels

The tier labels of a figure SHALL stand in one column before it, at one left edge, each centred on its tier's first
row: one gap before the leftmost card a label names, outside the system boundary for a tier the boundary encloses. A
tier SHALL be named by its label alone, with no rule under its rows. When no page with the labels in one column passes
every gate, the labels of tiers that start at one edge SHALL share one column before it.

#### Scenario: Tiers that start at different columns

- **WHEN** a view's tiers start at different lattice columns
- **THEN** their labels share one left edge before the figure

#### Scenario: Tiers that start far apart

- **WHEN** the Big Bank tiered view's data tier starts at the mainframe, far
  left of the boundary its front and back ends start at, and no page with one
  label column passes every gate
- **THEN** the front-end and back-end labels share one column before the
  boundary
- **AND** the page passes every gate

### Requirement: Tier brackets

The label of a tier that wraps into several rows SHALL stand level with the
first of them, beside a bracket that spans them all from the first row's top to
the last row's bottom, so that it reads as naming those rows and not as a
relation label between them.

#### Scenario: A tier wrapped into two rows

- **WHEN** the first tier of the AIGW authority view wraps into two rows
- **THEN** its label stands level with the first row, beside one bracket that
  spans both rows

### Requirement: Tier-label column

When a tier label or its bracket before the figure would touch a card, a wire,
a relation label or the boundary, every label SHALL stand in the plate's
tier-label column
instead, as wide as the widest label at the largest tier size plus its marker
and never wider than 280 px.

#### Scenario: Short tier labels

- **WHEN** every tier label of a view is one short word
- **THEN** the label column is narrower than 280 px

### Requirement: Graph-first content

Cards SHALL show their category color, kind icon, label and details;
relations SHALL show their label and details on their wire, once per bus.
Posters SHALL NOT print claim records, digest lists, status tables or reading
indexes.

#### Scenario: A component with details

- **WHEN** a component declares `owns: account tokens`
- **THEN** its card shows its icon, its label and that detail

### Requirement: The publisher's words

The words the publisher sets itself, the key's boundary and status entries, the
headings of the contents and colophon and the editor and source phrases, SHALL be
in the model's language, punctuated as that language punctuates details, lists
and sentences.

#### Scenario: Notes in the model's language

- **WHEN** a model written in Simplified Chinese declares a scope and limits
- **THEN** the plates heads them 范围 and 局限
- **AND** their sentences end with the ideographic full stop

### Requirement: Whole-word card text

A wrapping whose card width would break a card label or detail inside a word,
path or identifier SHALL NOT be a candidate. Text written with spaces breaks
only at them; Han and Kana text, written without them, breaks between its
characters, except that a closing mark stays with the character before it and
an opening mark with the one after. The rules read the characters alone, so a
text breaks the same way on every host.

#### Scenario: A long word in a narrow column

- **WHEN** a six-column wrapping leaves a card too narrow for the word
  `TransitionPlan`
- **THEN** that wrapping is not a candidate

#### Scenario: A long path in a detail

- **WHEN** a wrapping leaves a card's line narrower than its detail
  `refs/ethos/attestations-set`
- **THEN** that wrapping is not a candidate
- **AND** the drawn card sets the path whole on one line

#### Scenario: A Chinese label in a narrow column

- **WHEN** a card's label is 订单数据库，主库 and its column holds three of its
  characters
- **THEN** the label wraps between characters
- **AND** no line begins with the comma

### Requirement: No stretched cards

Every card of a row SHALL be as tall as the row's tallest text, with its label
first and its details directly beneath. A card SHALL NOT grow to fill its box:
a figure shorter than its box deepens its channels within their token bound
and is centred in the rest. No card SHALL be drawn larger than its content
needs at its type step, even where a larger card would set a larger type step.

#### Scenario: A sparse view keeps compact cards

- **WHEN** a view of two rows of three cards is composed on a page of its own
- **THEN** no card is taller than its row's tallest text needs

#### Scenario: A store the row above reads

- **WHEN** a figure's last row holds one `database` card that three of the four cards of the row above relate to
- **THEN** it is drawn as a card in its lattice column, no wider than the widest card of the row above

#### Scenario: An outside card beside the figure

- **WHEN** a figure's last column holds one `external` card that two cards relate to
- **THEN** it is as tall as its row, and every other card shares its row and its height or lies wholly above or
  below it

#### Scenario: A plain card at a smaller type step

- **WHEN** a figure would be set at type step 2 with its last row's outside card drawn across the figure, and at
  step 0 with that card drawn as a card
- **THEN** the plate sets the figure at step 0, the card as a card

### Requirement: Ink-centred figure

A drawn figure SHALL move across its plate, its field and any tier-label
column, without leaving it, until the centroid of its ink, tier labels
included, lies within 2.5 percent of the plate's width from its centre line;
when its tier labels would then touch the figure, it SHALL be centred so within
its field alone. A figure already within that distance keeps its outline
centred.

#### Scenario: Single cards off the middle of a wide row

- **WHEN** a figure's one-card rows sit half a column right of its two-card
  rows
- **THEN** the figure moves left until its ink is near the centre line

### Requirement: Figure containment

No card, wire, relation label, tier label, boundary or boundary name SHALL be drawn outside its plate: its field
and, for a figure with tier labels, the label column beside it. A grid-composed figure SHALL keep all it covers
inside the region the page gives it; nothing SHALL hang past the plate's body into the page margin. A long
relation SHALL run in a corridor or lane inside the figure's content width; a candidate in which it has none is not
composed.

#### Scenario: A corridor past the last column

- **WHEN** the only free gap for a long relation lies past the figure's last used column, outside its field
- **THEN** that candidate is rejected and the relation never runs off the page

#### Scenario: A boundary moved with its figure

- **WHEN** moving a figure to centre its ink would take its boundary past the plate's edge
- **THEN** the figure moves only as far as its boundary, out to the outer edge of its stroke, stays inside the plate

#### Scenario: A lane on a grid figure

- **WHEN** a grid-composed view needs a lane beyond its outermost cards
- **THEN** the lane runs inside the figure's region, clear of the page's frame and of the style's ground around the
  figure

### Requirement: Figure type steps

The figure SHALL be set in one of five steps of card label, detail and
relation-label sizes: 18/14/14, 20/16/16, 24/18/18, 28/20/20 and 32/24/24 px. A
step SHALL scale the cards' padding, icons, gaps and wires with its text. No
size SHALL exceed 1.8 times its size at the densest step, and every card label
SHALL be smaller than the view heading.

#### Scenario: A sparse view is set large

- **WHEN** a view of seven components has a page of its own
- **THEN** its figure uses the 28 or 32 px step that fits its field

### Requirement: Balance gate

A plate SHALL be measured over its body field: the share of the largest
rectangle no ink touches, the tallest band without text, cards, labels or
glyphs across the whole width, the share in holes, empty squares at least
240 px on a side, and its ink centroid. The manifest SHALL record each gate a
plate misses, with its value and limit: 12 percent, 96 px, 40 percent and 12
percent of the centre. A miss SHALL NOT refuse a plate.

#### Scenario: A blank band across the page

- **WHEN** text fills the body field except a band 304 px tall across its whole
  width, crossed only by one wire
- **THEN** the manifest records the plate missing the empty-share and
  blank-band gates
- **AND** the plate is delivered

### Requirement: Balance measurement regions

Every balance measure SHALL be taken over the plate's body field from every mark the figure draws, text included,
except a matrix's diagonal and brackets: a matrix is measured by its heads, its filled cells at their tint and its
words, and by its rules as strokes, as a wire is. A blank band SHALL count wires and rules as blank, the empty
rectangle and the holes SHALL count every mark measured, and the centroid SHALL weight each mark by how dark it prints.

#### Scenario: A wire across a blank band

- **WHEN** only a wire crosses a 304 px band of the body field
- **THEN** the plate measures a 304 px blank band
- **AND** the wire divides the largest blank rectangle

#### Scenario: Dark text weighs more than white cards

- **WHEN** text fills a quarter of the body field at its left and white cards
  the same area at its right
- **THEN** the centroid lies left of centre

#### Scenario: A matrix's empty cells

- **WHEN** a matrix's rules cross a region of the body field that holds no filled cell, head or word
- **THEN** the rules divide the region's largest blank rectangle
- **AND** a band of the region crossed only by rules measures as blank

### Requirement: Type floor

Every figure text SHALL use a size of the type scale, none smaller than 14 px;
no card text SHALL break inside a word. These hold by construction: a
composition that would break one is never drawn.

#### Scenario: Text floor

- **WHEN** any plate is composed
- **THEN** every style it sets text in is a size of the type scale of at least
  14 px

### Requirement: Route shape

Every relation on a poster SHALL have at most two bends, or four when it skips
rows, and no wire SHALL cross a card or a label. Crossings, route defects and
bends SHALL be recorded in the page's measures and SHALL NOT refuse a page.

#### Scenario: A route between adjacent rows

- **WHEN** a relation connects adjacent rows
- **THEN** its wire has at most two bends

#### Scenario: A drawn crossing is recorded

- **WHEN** a page that passes every gate draws a crossing
- **THEN** the build delivers it and its manifest entry records the crossing

### Requirement: Status styles

Relations and components with status `planned` SHALL be drawn dashed, and
those with status `retired` SHALL be drawn dotted and muted. The plate's key
SHALL explain each style present.

#### Scenario: A planned relation

- **WHEN** a relation has status `planned`
- **THEN** its wire is dashed and the key explains the dashed style

### Requirement: Plates

Each view SHALL be composed alone as one plate for the plates' body
field, 2256 by 1071 px, set at two thirds of a point per pixel. A plate SHALL
hold the view's figure only.

#### Scenario: A plate fits the body

- **WHEN** a model's plates are composed
- **THEN** each plate is at most 2256 px wide and 1071 px high
- **AND** each view of the plan is one plate, in plan order

### Requirement: Plate candidates

A plate's candidates SHALL be every row wrapping its view can draw, at each
figure type step, with each row centred over all its cards, over only those
inside the boundary when its rows hold outside cards, and uncentred, and with
its tier labels in one column or before the edges their tiers start at.

#### Scenario: Uncentred rows are tried

- **WHEN** centring a view's rows makes a relation that skips a row cross a wire
- **THEN** the plate also tries the rows uncentred and draws the one that does
  not cross

### Requirement: Plate composition order

A plate's box, its width and its reading, SHALL be chosen among the candidates
of the rows its engine draws by the fewest crossings, then the fewest route
defects, then the largest type step, then the widest wrapping, then layered
rows before flatter ones, then the least of the body in holes and in the
largest blank rectangle.

#### Scenario: Fewer crossings before larger type

- **WHEN** a view crosses no wires at the smallest step and crosses one at a
  larger step
- **THEN** its plate is set at the smallest step

### Requirement: Plate width

A plate's figure SHALL take 75 percent of the body's width when its view's reading or its parts' notes stand beside
it, the reading's column taking the rest less the gutter, and the full width when nothing stands beside it: a view
without a summary, a summary above the figure or in the plate's head, and a drawing sheet, whose reading stands in
the sheet's own cells. The share SHALL be one token of the house, the same on every plate.

#### Scenario: A narrow view

- **WHEN** a view whose figure spans less than the body sets a summary beside it and notes no part
- **THEN** its plate's figure takes 75 percent of the body's width, the same share as every plate with a reading beside
  its figure

#### Scenario: A wide view without a summary

- **WHEN** a view without a summary spans the whole body
- **THEN** its plate's figure keeps the full width

#### Scenario: Notes beside the figure

- **WHEN** a view's notes stand beside its figure
- **THEN** its figure takes 75 percent of the body's width, and the notes' column the rest less the gutter

#### Scenario: The share changed in the house

- **WHEN** the house's token for the figure's share is changed
- **THEN** every plate with a reading or notes beside its figure takes the new share

### Requirement: Room for a view's summary

A view with a summary SHALL set it beside its figure at the house's share, except where its summary stands above a
figure that leaves blank beside it or heads its parts' notes beside the figure. When the figure at that share adds
crossings or route defects and the view notes no part, its summary SHALL stand above the figure where that wires no
worse, or in the plate's head where the head holds it, the figure keeping the full width.

#### Scenario: A wide view with a summary

- **WHEN** a view with a summary spans the whole body and keeps its wiring at 75 percent
- **THEN** its plate's figure takes 75 percent of the body's width, with the summary beside it

#### Scenario: A summary at the head of the notes

- **WHEN** a view's notes stand beside its figure
- **THEN** its summary stands at their head across their columns, and not above the figure or in the plate's head

### Requirement: Unfittable views refused

A view that no wrapping lays out in the body field at the smallest step SHALL be
refused with `plate_unfittable` and its id, and the build SHALL write nothing.

#### Scenario: A view too large for the body

- **WHEN** a view's cards cannot be laid out in the body field at 18/14/14 px
- **THEN** the build refuses with `plate_unfittable` naming the view

### Requirement: Plate drawing

The engine SHALL draw a plate as an SVG of its shapes, with any icons as inline
paths and no text, paper, head, key or notes, and SHALL report its text as runs:
each run's text, position, size, weight, colour and the width it measured, and
the component whose title it is. Its colours SHALL come from the plates'
resolved palette only, and relation labels SHALL be set in the regular weight,
so they read under the parts they join.

#### Scenario: Shapes without text

- **WHEN** a plate is drawn
- **THEN** its SVG holds no text and no glyph outlines
- **AND** every card label, detail and relation label is one of its runs

### Requirement: Faces of figure text

Figure text SHALL be measured in the house faces, each run in the first face of
its weight's chain that draws it whole: Source Sans 3, then Noto Sans CJK SC.
Each house face SHALL be measured with the pair kerning of its own `kern`
feature, so a run of letters is as wide as Typst sets it. A text in a
right-to-left or shaped script, or with a character no face draws, SHALL be
refused.

#### Scenario: Letters the CJK face lacks

- **WHEN** a component label is `Łódź`
- **THEN** the label is measured in Source Sans 3 and the build is not refused

#### Scenario: An Arabic title

- **WHEN** a model's title is written in Arabic
- **THEN** the build refuses with `glyphs_missing` and the problem
  `script_unsupported` at `/title`

#### Scenario: Pairs kerned apart

- **WHEN** a part's detail reads `format: (json)`
- **THEN** its run is measured as wide as Typst sets it, with the bracket and
  the j apart, and the build is not refused

### Requirement: Live figure text

The plates SHALL set every run of a plate as text in the house faces at
the engine's position and size, over the plate's shapes, ragged on the engine's
lines. A run that Typst sets wider than the engine measured SHALL be refused with
`plates_text_wider`.

#### Scenario: Searchable figure text

- **WHEN** the plates of a model is built
- **THEN** every card label of its plates can be extracted as text from its page

### Requirement: Strips sized by their files

A part that owns files SHALL carry a strip under its name. The strip's length
SHALL be proportional to the bytes of the files the part owns, of any type, on
one scale for the whole plates, at least 2 px for a part with any bytes; every
strip has one thickness. Each owned file is a segment in path order, as wide as
its share of the strip, in the dye of its age band. The key SHALL show a scale
bar.

#### Scenario: Shares of a strip

- **WHEN** a part owns two files of 3 KB and 1 KB
- **THEN** its strip has two segments of three quarters and one quarter of its
  length

#### Scenario: One scale

- **WHEN** one part owns 200 KB and another 20 KB in the same plates
- **THEN** the first strip is ten times as long as the second, on every plate

#### Scenario: Files of any type

- **WHEN** a part owns one Markdown file of 4 KB and another part one program
  file of 4 KB
- **THEN** their strips are equally long

### Requirement: Strips keep to their boxes

A strip SHALL never be shortened to fit a column: no column of a view is
narrower than its longest strip within its card's padding. The plates SHALL
draw their largest part at 320, 264 or 208 px, on one scale for every plate,
and plan their views again at each length they try.

#### Scenario: A strip keeps to its box

- **WHEN** a view's columns would be narrower than its longest strip
- **THEN** that layout is refused and the plate tries another wrapping, so no
  strip runs past its card or the boundary

#### Scenario: A shorter scale for the plates

- **WHEN** a view cannot be laid out with strips of 320 px for the largest part,
  and at 264 px every view can be laid out and no plate's notes are refused
- **THEN** every plate of the plates draws its strips at 264 px for the largest
  part, and each key's sample strip shows that scale

### Requirement: Age bands

Every plates SHALL divide the files its parts own into three age bands counted back from the pin's commit: changed
within a week, over a week and within three months, and earlier. A file's age SHALL be the pin's commit time minus
that of its last change at or before the pin. The key SHALL say what the bands count from and name each band by its
bounds and a unit and no more, the middle band by both its bounds, so that no file's age fits the names of two
bands.

#### Scenario: Recent and older files

- **WHEN** the plates' files changed one, thirty and four hundred days before the pin
- **THEN** the three files fall in three different bands, the same bands every plates uses

#### Scenario: A file a relation cites and no part owns

- **WHEN** a relation cites a file that no part owns
- **THEN** the file falls in no band, and no strip shows it

#### Scenario: The middle band's name

- **WHEN** a plate's key names the band of files changed over 7 and within 90 days before the pin
- **THEN** its words hold both numbers, in every language the publisher speaks

#### Scenario: A band's words

- **WHEN** a plate's key names its three bands in English
- **THEN** it reads `≤ 7 d`, `7–90 d` and `> 90 d` after the entry that says they count back from the commit

### Requirement: Citation counts and the hub

With file facts, a relation that cites files SHALL carry their number once near its source, in the smallest figure
type and its line's colour, and no tick. A count with no clear place SHALL raise `citation_count_touches`. With file
facts or without, a relation into a view's hub, unless retired, SHALL be drawn with the value table's emphasis in the
hub's colour, ending inside its arrowhead.

#### Scenario: A hub and its citations

- **WHEN** four relations of a view end at the supplies and one of them cites two files
- **THEN** those four lines are drawn at twice the weight of the view's other lines, in the oldest dye, each ending
  inside an arrowhead 1.45 times as large as the other lines'
- **AND** that line carries the number 2 near its source and no tick
- **AND** the key names the supplies

#### Scenario: A relation that cites one file

- **WHEN** a relation cites one file
- **THEN** its line carries the number 1

#### Scenario: A relation that cites no file

- **WHEN** a relation cites no file
- **THEN** its line carries no number

#### Scenario: A planned relation into the hub

- **WHEN** a planned relation ends at the hub
- **THEN** it is drawn at twice the weight, in the oldest dye and in the pattern of a planned relation

#### Scenario: A retired relation into the hub

- **WHEN** a retired relation ends at the hub
- **THEN** it is drawn at the weight, in the colour and in the pattern of a retired relation

#### Scenario: A count with no clear place

- **WHEN** no place along a relation's own line holds its figures clear of every part, relation label, line, the
  boundary and every other count
- **THEN** the count stands at the first place from the source end and the plate is still built
- **AND** the result carries the warning `citation_count_touches` with the plate's number and the relation's id

#### Scenario: Plates without file facts

- **WHEN** a model is built without a checkout
- **THEN** the lines into a view's hub are drawn heavier and its key names the hub, and no line carries a number

### Requirement: Narrow files of a strip

A file whose segment would be narrower than a seam SHALL be drawn as one
segment with a neighbouring file of its age band, as wide as both shares, so
that a strip's segments follow its part's files and a segment may stand for
more than one.

#### Scenario: A sliver beside a file of its band

- **WHEN** a part owns a file of 9 KB and one of 10 bytes in the same age band
- **THEN** its strip draws the two as one segment

### Requirement: One part

Every part SHALL be drawn as one card of regions, from its top: its name; the
strip of the files it owns; a caption of its kind's icon before the kind's
label, with the number and size of its files; and, where its plate has the
room, its details. Its outline SHALL tell its status and its ground whether it
lies inside the repository. A region SHALL be drawn only where the part has the
fact: a part that owns no file has no strip and no count.

#### Scenario: A part that owns files

- **WHEN** a part owns one file of 21 KB and states one detail
- **THEN** its card holds its name, its strip, its kind's icon and label with `1 file, 21 KB`, and, on a plate with
  the room, the detail, in that order from the top

#### Scenario: A part that owns no file

- **WHEN** a part owns no file
- **THEN** its card holds its name, its kind's icon and label and its details, and no strip, no count and no words
  that say it owns nothing

### Requirement: Details where a plate has the room

A plate SHALL be composed for its parts' compact cards, which set no details.
A plate that sets its parts' notes SHALL set no detail on its cards. A plate
that sets no notes and whose parts state details SHALL set them all on its
cards, at whatever type step the view needs (the holder, 2026-12-08). Where no
composition holds them, its cards SHALL stay compact, as SHALL a sheet page's,
whose parts' descriptions stand in the index. A plate's record SHALL say
whether its cards set their details.

#### Scenario: A plate with room

- **WHEN** a view of six parts whose notes do not fit its plate is composed at the largest type step and holds its
  parts' details there with the same wiring
- **THEN** every card sets its part's details, and the plate's record says so

#### Scenario: A plate without notes gives up type for its details

- **WHEN** a plate sets no notes, its parts state details, and no composition holds them at the type step of its
  figure of compact cards
- **THEN** every card sets its part's details at a smaller type step, and the plate's record says so

#### Scenario: Details that would cost type or wiring

- **WHEN** a view's parts each state four long details that no composition holds in the plate's box at any type step
- **THEN** no card sets a detail, and the plate has the crossings, the route defects and the type step it has when
  its parts state nothing

#### Scenario: Details in further rows

- **WHEN** a view's figure reaches its type step only in rows layered under a narrower limit, and those rows hold its
  parts' details at that step with the same wiring, and its notes fit no place
- **THEN** every card sets its part's details

#### Scenario: Details said once

- **WHEN** a plate sets its parts' notes
- **THEN** no card sets a detail

### Requirement: A caption that breaks

A part's caption SHALL stand on one line, the kind at the left and the count
ending at the card's right padding, two ems apart at least. On a plate with a
card too narrow for that line every count SHALL stand on a line of its own
under its kind, and no card SHALL be widened for the one line, so the captions
of one plate have one form. A card narrower than the kind with its icon, or
than the count, SHALL NOT be a candidate.

#### Scenario: A narrow card

- **WHEN** a card of a plate is narrower than its kind and its count on one line and wider than either
- **THEN** every count of that plate stands under its kind, and the layout is a candidate

#### Scenario: A composition too wide with captions on one line

- **WHEN** a composition whose cards are as wide as their captions on one line is wider than its field
- **THEN** it is laid out with every count under its kind, and is a candidate where it then fits

### Requirement: The boundary's name on its cards' text edge

The boundary's name SHALL start on the text edge of a card that stands at the
boundary's left edge, so the name and the names of the cards under it share one
left edge at every type step. A wire that crosses the boundary's top edge where
the name would stand SHALL move the name to the right, clear of it.

#### Scenario: A boundary over a column of cards

- **WHEN** a plate with a boundary is drawn at any type step and no wire crosses the top edge near the name
- **THEN** the boundary's name and the names of the leftmost cards inside it start at one x

### Requirement: The regions of a row

The cards of one row SHALL set each region at one top across the row: the
name block as tall as the row's tallest name, the strip's band where any card
of the row has a strip, and the caption as tall as the row's tallest caption,
so the captions of a row stand on one baseline. A row SHALL be as tall as these
regions and its most details together, within its cards' padding.

#### Scenario: Names of one and two lines in a row

- **WHEN** a row holds a card whose name takes two lines beside a card whose name takes one and which owns no file
- **THEN** the two cards' captions stand on one baseline

### Requirement: Runs of a part's text without word spaces

In the plates whose language is written without spaces between words, the run
of each line of a part's details SHALL report the width Typst sets the line in,
and the run of a line to be spread SHALL also name its measure. A part's count
SHALL report that width too and, on its kind's line, SHALL end at its card's
right padding.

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

#### Scenario: A part's count

- **WHEN** a Chinese plate sets a part's count on its kind's line
- **THEN** it ends at the card's right padding, and its run reports the width
  Typst sets it in

### Requirement: A gap in a line

The engine SHALL fill nothing with the colour of the page. A line and the boundary's edge SHALL be broken where a
relation's label or the boundary's name stands on them, by a clip path that leaves those boxes out, so that a
figure reads on any light ground.

#### Scenario: A line under a label

- **WHEN** a relation's line passes where its label stands
- **THEN** the line is drawn on both sides of the label's box and not within it
- **AND** the plate's SVG holds no shape filled with the paper's colour

### Requirement: One word a concept

Within one language the words the publisher sets itself SHALL name each concept
of its term table, `docs/reference/terms.md`, by that language's word in the
table, in every key the table lists for the concept.

#### Scenario: The English index

- **WHEN** the index of an English work's plates introduces the components and their plates
- **THEN** it says "Components and the plates that draw them", as the page says component

#### Scenario: The boundary in the key

- **WHEN** a plate of a Traditional Chinese, Spanish or Korean model draws its boundary
- **THEN** its key names the boundary by its name alone, as English and Simplified Chinese do

### Requirement: A view drawn as a matrix

A view drawn as a matrix SHALL set its parts as the rows and the columns of a grid in the order its relations flow,
sources first and the parts of a cycle together. The relations from one part to another SHALL be the cell of its row and the other's
column, holding their label, and the number of files they cite where the plates count them, tinted in their line's
colour.

#### Scenario: A relation in a matrix

- **WHEN** a view drawn as a matrix has a relation labelled "reads" from the gateway to the store
- **THEN** the cell in the gateway's row and the store's column holds "reads", tinted in the relation's colour

### Requirement: A matrix's heads, boundary and corner

A label that every mark of a matrix's row or column shares, at least two, SHALL be said once, at that row's or
column's head. The boundary SHALL be a bracket over each run of inside rows and of inside columns, the column bracket
naming it. The grid's empty corner SHALL read the direction of its cells in the plates' language.

#### Scenario: One label shared by a column

- **WHEN** every relation into one part is labelled "reads", and there are at least two
- **THEN** "reads" is set once at that column's head and its cells hold no label of their own

#### Scenario: The corner in Chinese

- **WHEN** the plates of a simplified Chinese (`zh-CN`) work draw a matrix
- **THEN** its empty corner reads 「从 ↓ 到 →」

### Requirement: A matrix in its tiers plate's box

A matrix SHALL be drawn in the box the view's tiers plate keeps, at the largest type step that fits, so that its
plate's width, reading and summary are those of tiers. Its plate's record SHALL name the composition and the route
defects of the full-width tiers figure that chose it.

#### Scenario: The reading beside a matrix

- **WHEN** a view is drawn as a matrix
- **THEN** its plate has the width, the reading and the summary its tiers plate would have
- **AND** its record in the manifest names the matrix and the tiers figure's route defects

### Requirement: The matrix chosen by the tiers figure's route defects

A view of at least 8 parts that declares no tiers, names no composition and is drawn neither radial nor as a spine
SHALL be drawn as a matrix when the figure its composition order takes at the full width from its engine's rows,
every card a card, has at least two route defects and a matrix fits the box its tiers plate keeps; every other such
view SHALL be drawn in tiers, recording the route defects read. Neither the balance gates nor the number of parts
alone SHALL choose the matrix.

#### Scenario: A tangled view

- **WHEN** a view of 10 parts with no declared tiers has two route defects in tiers at the full width, and a matrix
  fits
- **THEN** its plate is a matrix

#### Scenario: A view with one route defect

- **WHEN** a view of 10 parts with no declared tiers has one route defect in tiers at the full width
- **THEN** its plate is drawn in tiers, with no more than one route defect, and records the one it read

#### Scenario: A view with declared tiers

- **WHEN** a view that declares its tiers has three route defects
- **THEN** its plate is drawn in tiers

#### Scenario: A store many parts read

- **WHEN** seven of a view's eleven parts read one store, and its figure in tiers at the full width has four route
  defects with the store drawn as a card
- **THEN** its plate is a matrix

### Requirement: A composition named by the view's author

A view MAY name its composition, `tiers`, `matrix`, `radial` or `spine`, and the model's schema SHALL refuse any other
value. A view that names one SHALL be drawn so where it fits. A view that names `matrix`, `radial` or `spine` and whose
figure in it does not fit SHALL be drawn in tiers, and the build SHALL report a warning that names the view.

#### Scenario: A named matrix

- **WHEN** a view of 6 parts names `matrix` and a matrix fits
- **THEN** its plate is a matrix

#### Scenario: A named matrix that does not fit

- **WHEN** a view names `matrix` and no matrix fits its tiers plate's box
- **THEN** its plate is drawn in tiers and the build reports a warning naming the view

#### Scenario: A named radial

- **WHEN** a view of 7 parts names `radial` and its radial figure can be drawn
- **THEN** its plate is drawn radial

#### Scenario: A named spine

- **WHEN** a view of 6 parts names `spine` and its spine can be drawn
- **THEN** its plate is drawn as a spine

#### Scenario: A named spine that cannot be drawn

- **WHEN** a view names `spine` and its spine cannot be drawn at any type step
- **THEN** its plate is drawn in tiers and the build reports a warning naming the view

#### Scenario: Named tiers

- **WHEN** a tangled view of 12 parts names `tiers`
- **THEN** its plate is drawn in tiers

#### Scenario: Another value

- **WHEN** a view names `circle`
- **THEN** the publisher refuses the model and names the field and the values it takes

### Requirement: A hub view drawn as a radial figure

A view of at least 4 parts that declares no tiers and names no composition SHALL be drawn radial when the part with
the most distinct neighbours relates to at least 75 percent of its other parts, no other part relates to more than
half of them, and at least twice as many of that part's relations go out from it as come into it. The choice SHALL
read the model alone, before the matrix's rule, so that a view is drawn alike in every language.

#### Scenario: A hub that drives

- **WHEN** a view of 7 parts has one part related to 5 of the other 6, every relation going out from it, and no other
  part related to more than 3
- **THEN** its plate is drawn radial, its centre that part, in every language of the work

#### Scenario: A second hub

- **WHEN** the part with the most neighbours relates to 7 of 9 others and a second part relates to 5 of them
- **THEN** its plate is drawn in tiers

#### Scenario: A fan of two

- **WHEN** a view of 3 parts has one part with a relation to each of the other two
- **THEN** its plate is drawn in tiers

#### Scenario: A tangled hub

- **WHEN** a view of 9 parts whose shape is a hub's has three route defects in tiers at the full width
- **THEN** its plate is drawn radial, not as a matrix

#### Scenario: A centre that does not drive

- **WHEN** the part with the most neighbours relates to 5 of 6 others, three relations going out from it and two
  coming in
- **THEN** its plate is drawn in tiers

### Requirement: A radial figure

A radial figure SHALL set its centre in the middle of the box its tiers plate keeps and the other parts on an ellipse
that fills the box, each part the centre relates to joined to it by a straight line. A relation between two outer
parts SHALL run as a straight chord, bent once outward where it would touch a card or the centre. Its cards, labels,
boundary and the clearance of its labels from other lines SHALL follow the rules of a tiers figure, an outside part
standing outside the boundary.

#### Scenario: An outside part on the ring

- **WHEN** a radial view's centre relates to an outside system among its other parts
- **THEN** the outside system's card stands outside the boundary, which encloses the view's own parts

#### Scenario: Spokes and a chord

- **WHEN** a radial view's centre relates to five parts and two of them relate to each other
- **THEN** five straight lines join the centre to those parts and one chord joins the two, touching no card

### Requirement: A radial figure that cannot be drawn

A plate whose view the radial rule takes SHALL be drawn as the matrix's rule or tiers would draw it where its radial
figure cannot be drawn or would set smaller type than its tiers figure, and its composition SHALL record that radial
was refused and why.

#### Scenario: Smaller type

- **WHEN** a hub view's radial figure fits only at a smaller type step than its tiers figure
- **THEN** its plate is drawn in tiers and its composition records radial as refused for its type

#### Scenario: An outside centre

- **WHEN** a hub view's centre is an outside part and other parts stand inside the boundary
- **THEN** its radial figure is refused for its boundary and the plate is drawn as the matrix's rule or tiers would

#### Scenario: A refused hub that tangles

- **WHEN** a hub view of 9 parts whose radial figure cannot be drawn has two route defects in tiers and a matrix fits
- **THEN** its plate is a matrix and its composition records radial as refused

### Requirement: A sequence view drawn as a spine

A view that declares no tiers, names no composition and that the radial rule does not take SHALL be drawn as a spine
when a directed path of at least five stations, inside the repository but for its two ends, covers at least 60
percent of its parts, every other part relates to a station, at least half its relations join neighbouring stations,
and no station sends relations to more than three parts. The choice SHALL read the model alone, before the matrix's
rule.

#### Scenario: A pipeline

- **WHEN** a view of 8 parts has a path of 6 stations, 5 of its 9 relations join neighbouring stations, and no station
  sends more than 3
- **THEN** its plate is drawn as a spine in every language of the work

#### Scenario: A fan on the path

- **WHEN** a view's path has a station that sends relations to 4 parts
- **THEN** its plate is not drawn as a spine

#### Scenario: A part off the path

- **WHEN** a view's path leaves a part that relates to no station
- **THEN** its plate is not drawn as a spine

#### Scenario: A short path

- **WHEN** a view's longest admissible path has 4 stations
- **THEN** its plate is not drawn as a spine

### Requirement: A spine

A spine SHALL set its stations in rows of alternate direction across its tiers plate's box, turning down at the
box's side under an arrowhead. Other parts SHALL stand above or below the station they relate to most, or else
beyond the boundary or the rows, on orthogonal lines. The path SHALL be drawn as a relation into the hub is, the key
naming it the main path, and every other line plain. Cards, labels and margin SHALL follow a tiers figure's rules;
no segment SHALL be diagonal.

#### Scenario: A turn

- **WHEN** a spine's path runs to the end of its first row
- **THEN** it turns down at the box's side, under an arrowhead, into the second row, which reads the other way

#### Scenario: A branch

- **WHEN** a part outside the path relates to one station
- **THEN** it hangs above or below that station, joined by a vertical line or one with a single right-angled bend

#### Scenario: The main path

- **WHEN** a plate is drawn as a spine in the plates that draw strips
- **THEN** its path is the heavy line, the key names it the main path, and a relation into the hub is drawn plain

### Requirement: A spine that cannot be drawn

A plate whose view the spine rule takes SHALL be drawn as the matrix's rule or tiers would draw it where its spine
cannot be drawn or would set smaller type than its tiers figure, and its composition SHALL record that the spine was
refused and why.

#### Scenario: Smaller type

- **WHEN** a sequence view's spine fits only at a smaller type step than its tiers figure
- **THEN** its plate is drawn in tiers and its composition records the spine as refused for its type

### Requirement: A layout ranked by its blank

Among a tiers plate's layouts that wire no worse, the publisher SHALL rank a layout that passes the blank-rectangle
gate before one with a larger type step, and take it only when it passes a gate the plain choice misses; it SHALL NOT
take it when its blank share is higher, a card's name is drawn smaller on the page, or a relation's label wraps to more
lines.

#### Scenario: A ranked layout that clears the blank

- **WHEN** a plate's plain choice misses the blank-rectangle gate, and a layout with the same type step on the page
  and no label wrapped further passes it
- **THEN** the plate draws that layout

#### Scenario: A ranked layout that wraps a label

- **WHEN** the layout that passes the blank-rectangle gate wraps one relation's label from two lines to three
- **THEN** the plate draws its plain choice

### Requirement: A summary that neither the space above nor the head holds

Where a view that notes no part has its figure wire worse at 75 percent of the body's width than at the full width,
and the summary needs more lines in the plate's head than the head holds, the plate SHALL take whichever of the
summary above a shorter figure and the summary beside the figure at the house's share ranks first by crossings, then
route defects, then the blank gate where the plan weighs it, then type step, and SHALL be refused only where none of
them is laid out.

#### Scenario: A summary too tall to stand above

- **WHEN** a view's figure adds a route defect at 75 percent, is laid out in no composition below its summary, and its
  summary takes more lines in the plate's head than the head holds
- **THEN** its plate's figure takes 75 percent of the body's width, with the summary beside it

#### Scenario: A summary that stands above at a larger step

- **WHEN** such a view's figure below its summary has the crossings and route defects it has at 75 percent, at a
  larger type step
- **THEN** the plate sets the summary above the figure

### Requirement: A summary above a figure that leaves blank beside it

Where its author and the composition rules leave a view in tiers, it notes no part, and its figure at the house's
share misses the blank gate beside its summary, the summary SHALL stand above the figure at the full width when the
figure there passes the blank gate, misses no gate the figure beside passes, wires no worse, and is set at a larger
type step or, at the same step, with fewer crossings or as many and fewer route defects. Otherwise the summary SHALL
stay beside the figure.

#### Scenario: A figure four steps larger above its summary

- **WHEN** a view left in tiers has its figure at 75 percent of the body miss the blank gate at type step 1, and below
  its summary at the full width pass every gate at step 4 with no more crossings, then no more route defects
- **THEN** its plate sets the summary above the figure, which takes the full width, and lists no part's files beside
  it

#### Scenario: A figure that would only move its blank

- **WHEN** a view's figure beside its summary misses the blank gate, and below it passes the gate at the same type step
  with the same crossings and route defects
- **THEN** its plate keeps the summary beside the figure

#### Scenario: A view its author draws in another composition

- **WHEN** a view whose author names a radial figure would, in tiers, leave blank beside its summary and set a larger
  figure below it
- **THEN** its plate keeps the summary beside the figure, in the box its figure in tiers takes there

### Requirement: The figure in its plate's box

In the box its composition order sets, a plate whose rows follow its relations
SHALL draw, of its engine's rows and its further rows with no more crossings, no
more route defects and no smaller type step than the box's own figure, the
fewest crossings, then route defects, then in a ranked plan the blank gate
passed, then the largest type step, the outline covering most of the box, the
widest wrapping, layered rows before flatter ones and the least of the body left
blank.

#### Scenario: A fuller outline at the same step

- **WHEN** at its type step the rows of six cards of a view that declares no
  tiers cover half its box and the same rows wrapped at two cover more, with
  the same wiring
- **THEN** its plate draws the rows wrapped at two

#### Scenario: A fuller outline at a smaller step

- **WHEN** a view's figure is set at step 3 and a lone card set in another row
  would cover more of the box at step 2
- **THEN** its plate draws the figure at step 3

#### Scenario: A crossing traded for route defects

- **WHEN** a box's own figure has three crossings and no route defect, and the
  same view's rows layered under a narrower limit have one crossing and two
  route defects
- **THEN** its plate draws the box's own figure

### Requirement: A figure's outline

A figure's outline SHALL cover each row from the left edge of its first card to
the right edge of its last and as tall as the row, and each channel between two
rows at the mean of their spans; the share of its box it covers is weighed to a
thousandth. The outline SHALL NOT weigh a view that declares its tiers: the
type step chooses their wrapping, and in a ranked plan the blank gate, as for
the box's own figure.

#### Scenario: A lone card under a wide row

- **WHEN** two rows 600 px wide and 100 px tall with a channel 50 px deep stand
  in a box 1000 by 300 px, and another figure has a card 200 px wide under the
  first row instead
- **THEN** the first outline covers 0.5 of the box and the second 0.333

#### Scenario: A declared tier

- **WHEN** a view declares one tier of two related cards, and the two set one
  above the other would cover more of its box
- **THEN** its plate draws the two in one row

### Requirement: Cards sized by their text

A card SHALL be as wide as its label, its strip, its caption and its longest
detail need on one line, within card measures of 16 ems for a label and 24 ems
for a detail, and as wide as the widest card in its lattice column, and no
wider; a field too narrow for that width narrows the cards and their text
wraps. On a plate that sets its counts under their kinds a caption needs the
wider of its kind with its icon and its count.

#### Scenario: A short card in a row of tall ones

- **WHEN** a row holds a card with one detail line beside a card with five
- **THEN** both cards share the row's height and the short card's spare height
  lies below its text

#### Scenario: Cards of one column

- **WHEN** one lattice column holds a card with a short label above a card
  with a long one
- **THEN** both cards take the longer card's width

### Requirement: Recorded plates and their rows

The manifest SHALL record each plate's number, view, figure width, whether its
reading was set beside it, above it or in its head (`omitted`), type step,
wrapping, row shape and centring; the cards it set in a neighbouring row,
whether its rows were layered under a narrower limit, whether it took a ranked
layout, and the route defects the matrix's rule read; its measures: crossings,
route defects, bends, empty share and rectangle, blank band, hole share and
centroid; and each gate it misses.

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

### Requirement: A lone card set in a neighbouring row

For a view that declares no tiers, the publisher SHALL offer each set of rows a plate tries again with a card alone in
its row set in the row above or below it, where that row stays within the set's wrapping limit, the row it leaves
dropped: one card first, the neighbouring row it relates to more first, then another of what that leaves, each set of
rows once whatever the order of its cards within a row, and at most six sets for one. Every relation SHALL still run
down or within a row.

#### Scenario: A lone card beside a row of three

- **WHEN** a view's rows are one card, three cards and one card, the first relating to two of the three and two of the
  three to the last, under a limit of six
- **THEN** the plate also tries the first card in the row of three, the last card in it, and both

#### Scenario: A row at its limit

- **WHEN** a lone card's neighbouring row already holds as many cards as the wrapping's limit
- **THEN** the card is not offered in that row

### Requirement: Rows layered under a narrower limit

For a view that declares no tiers, the publisher SHALL offer, besides the rows it layers at the row limit and wraps,
the rows it layers under each of the narrower limits 4, 3 and 2, layered and flat, each wrapped at its own limit, a
card set at another depth rather than a wide row cut; its plate SHALL record a figure drawn from them as bounded.

#### Scenario: A wide row layered under three

- **WHEN** a view's rows at the row limit wrap at three to a figure that covers half its box, and layered under a
  limit of three the same wiring covers three quarters of it at the same type step
- **THEN** its plate draws the rows layered under three and records them as bounded

#### Scenario: A view with declared tiers

- **WHEN** a view declares its tiers
- **THEN** its plate tries no rows layered under a narrower limit and moves no lone card

### Requirement: Part notes on a plate

A plate drawn in tiers SHALL set a note for each part it draws that states a detail or claims a path: the part's
name, its details as name and text, and its paths on a last smaller line. Each such card SHALL carry a numbered disc
of one size on its top left corner, or on the first corner clockwise that touches no line, label, frame or other
disc, numbered in reading order, row by row from the top and left to right; its note SHALL carry the same number.

#### Scenario: Numbers in reading order

- **WHEN** a plate draws three noted parts, two in its top row and one below them
- **THEN** the top row's cards are numbered 1 and 2 from the left, the lower card 3, and the notes stand in that order

#### Scenario: A corner that touches a label

- **WHEN** a relation's label covers a noted card's top left corner
- **THEN** that card's disc stands on its top right corner, and the plate's record names the card

#### Scenario: A part that states nothing

- **WHEN** a part neither states a detail nor claims a path
- **THEN** its card has no disc and the plate no note of it

#### Scenario: A card with no clear corner

- **WHEN** a line, a label, the frame or another disc touches every corner of a noted card
- **THEN** its disc stands on its top left corner, and the plate's record names the card as touching

### Requirement: Where a plate's notes stand

A plate's notes SHALL stand in the first place that holds them with a figure of no smaller type step and no worse
wiring: one column beside the figure, of three to five of the twelve modules, the narrowest; two of three modules
where one is full; a band under the figure, which keeps its width, in two to four columns balanced in height. It
SHALL try them with every detail and path, then without paths, then, unless its cards would set every detail, with
each part's first detail alone.

#### Scenario: Notes beside the figure

- **WHEN** a view's notes fit a column of four modules and its figure in the other eight keeps its type step and
  wiring
- **THEN** the notes stand beside the figure in four modules

#### Scenario: Two columns

- **WHEN** a view's notes overflow one column of three modules and no single column beside its figure is taken
- **THEN** two columns of three modules are tried, the notes filling the first and flowing into the second, each
  note whole

#### Scenario: Notes under the figure

- **WHEN** a figure beside its notes would set a smaller type step and the figure above a band of them would not
- **THEN** the notes stand in the band, the figure keeps its width and stands on the band, and the band's last line
  stands a gutter above the key

#### Scenario: A plate without room for notes

- **WHEN** no place holds a view's notes with a figure of the same type step and wiring
- **THEN** the plate is drawn as it is without notes, and its record says why each place was not taken

#### Scenario: Cards that set every detail

- **WHEN** the plate without notes sets every detail on its cards, and no place holds its notes with every detail
- **THEN** the plate is drawn as it is, its cards setting their details, and no note of a first detail alone replaces
  them

### Requirement: Notes within their column

A place SHALL hold a plate's notes only where every line of each note stands within its column: a word, or a stretch
of a path between two slashes, wider than the column SHALL fail the place, since a note's text is never shrunk. A
content that sets the same notes as the content tried before it SHALL NOT be tried again.

#### Scenario: A path wider than its column

- **WHEN** a part claims a path whose stretch between two slashes is wider than every column its notes are tried in
- **THEN** no place takes the notes with paths, the record gives `length` for each, and the notes without paths are
  tried

#### Scenario: Parts that claim no path

- **WHEN** no part of a view claims a path
- **THEN** its notes without paths are not tried, since they are its notes of every detail and path

### Requirement: Tier letters and part numbers

Every tier label SHALL carry a capital letter in reading order, A, B, C and on, then AA and AB after Z, on every plate
in tiers, and every part's disc and note a number, so that tiers read as a drawing sheet's zones and parts as its
items, never as one series.

#### Scenario: Two tiers and two noted parts

- **WHEN** a plate draws two tiers and sets notes for two parts
- **THEN** its tier labels carry A and B, and its discs and notes 1 and 2

#### Scenario: A plate without notes

- **WHEN** a plate draws three tiers and sets no notes
- **THEN** its tier labels carry A, B and C

### Requirement: Notes kept to plates in tiers

A plate drawn as a matrix, a radial figure or a spine SHALL keep its figure without notes, and its record SHALL say
so.

#### Scenario: A matrix

- **WHEN** a view is drawn as a matrix
- **THEN** its plate sets no notes and no discs, and its record gives the composition as the reason

### Requirement: A plate's notes in its record

The manifest SHALL record for each plate where its notes stand, how many columns and, beside the figure, modules they
take, what they hold, their count, the parts by number in the order the discs and the notes share, the type step and
wiring of the plate without notes and whether its cards set their details, and each place tried before and why it was
not taken; or why the plate has none. A plate whose notes stand beside its figure SHALL record its reading as `notes`.

#### Scenario: Numbers and notes one to one

- **WHEN** a plate sets five notes
- **THEN** its record lists five parts by number, each the part of the disc and of the note of that number

#### Scenario: An earlier place not taken

- **WHEN** a plate's notes stand under its figure because the figure beside them would set a smaller type step
- **THEN** its record names the column beside the figure among the places tried, with the type step as the reason

### Requirement: Trunks among a plate's candidates

A row wrapping whose rows give a trunk (grid-layout, A trunk into a card that many wires enter) SHALL be laid out with
it as well as without among a plate's candidates, and a layout so laid out that splits its trunk SHALL be dropped.

#### Scenario: A trunk the layout splits

- **WHEN** a placement laid out for a trunk sets another wire of its card between the trunk's branches, so that the
  relations are drawn as their own wires
- **THEN** that layout is not among the plate's candidates

### Requirement: A trunk weighed as a figure

Among a plate's candidates of the same rows and channels at one type step, a composition with a trunk SHALL follow
the one without it where they wire alike. Otherwise it SHALL be weighed as any composition is: for the plate's box,
its width and its reading, for the summary set above a figure, for a ranked layout, and for the figure drawn in the
box.

#### Scenario: A larger step with the same wiring

- **WHEN** a view's figure without a trunk has two crossings and no route defect at type step 0 and two route defects
  at step 1, and with a trunk has two crossings and no route defect at step 1
- **THEN** its plate is set at step 1 with the trunk

#### Scenario: A summary above a trunked figure

- **WHEN** a view's figure beside its summary misses the blank gate at type step 0, and with its summary above, a
  figure with a trunk passes the gate at step 2 where the same rows without it wire alike and miss the gate
- **THEN** its summary stands above the figure with the trunk

### Requirement: The composition chosen without trunks

Where the rules that choose a view's composition read its figure in tiers (the matrix's rule, and the type step a
radial figure or a spine is weighed against), and its plan with trunks draws one in its figure at the full width or in
its box, the rules SHALL read its plan without trunks, and the plate SHALL be composed without trunks unless both plans
are drawn in tiers.

#### Scenario: A tangle a trunk would undo

- **WHEN** a view of 10 parts that declares no tiers has three route defects in tiers at the full width without
  trunks and one with them, and a matrix fits
- **THEN** its plate is a matrix and records the three route defects

#### Scenario: A trunk the matrix's rule would read as a tangle

- **WHEN** a view of 9 parts that declares no tiers has one crossing and no route defect in tiers at the full width
  without trunks, and no crossing and five route defects with them
- **THEN** its plate is drawn in tiers without trunks

#### Scenario: Tiers both ways

- **WHEN** a view of 8 parts that declares no tiers has fewer route defects than the matrix's rule reads in tiers at
  the full width with trunks and without, and its figure with trunks draws one
- **THEN** its plate is drawn in tiers from candidates laid out with trunks as well as without, and its figure takes
  the trunk

### Requirement: A view set at the smallest type step named with its seams

A build and a check that plan the plates' plates SHALL warn of each view whose plate, in tiers, as a radial figure
or as a spine, has its figure at the smallest type step, with `plate_type_smallest` under the view's path. For a
declared view the warning SHALL name the seams its author could split it along, or say it has none; for a generated
view it SHALL say that declaring views is the way. The plate SHALL be drawn as composed; a matrix SHALL NOT be warned
of.

#### Scenario: A view with declared tiers

- **WHEN** a view declares the tiers "Front end" and "Back end", the second by a group's id, and its plate in tiers is
  set at the smallest type step
- **THEN** the build's warnings carry `plate_type_smallest` at `/views/<id>`, naming the tiers "Front end" and
  "Back end"
- **AND** the plate is drawn as composed

#### Scenario: A view of one declared tier

- **WHEN** a view declares one tier of four parts, a group holds two of them, and its plate in tiers is set at the
  smallest type step
- **THEN** the warning names the group with 2 and no tier

#### Scenario: A view whose parts span groups

- **WHEN** a view of four parts declares no tiers, its plate in tiers is set at the smallest type step, and of the
  model's groups one holds two of its parts, another one of them and a part outside the view, and a third none of them
- **THEN** the warning names the first group with 2 and the second with 1, each counted over the view's own parts
- **AND** it does not name the third

#### Scenario: A view with neither tiers nor a group to split along

- **WHEN** a view declares no tiers, its plate in tiers is set at the smallest type step, and one group of the model
  holds every part of it and another none
- **THEN** the warning says that the view has no tier or group to split along

#### Scenario: A generated view

- **WHEN** a model declares no views and the plate of its overview or of a group's own view is drawn in tiers at the
  smallest type step
- **THEN** the warning names no seam and says that declaring views is how the model's author can split the view

#### Scenario: A matrix at the smallest type step

- **WHEN** a view's plate is drawn as a matrix at the smallest type step
- **THEN** the build carries no `plate_type_smallest` for it

#### Scenario: A radial figure at the smallest type step

- **WHEN** a view's plate is drawn as a radial figure or a spine at the smallest type step
- **THEN** the build carries `plate_type_smallest` for it, as for a plate in tiers

#### Scenario: A plate in tiers at a larger step

- **WHEN** a view's plate is drawn in tiers at a larger type step than the smallest
- **THEN** the build carries no `plate_type_smallest` for it

#### Scenario: A build without the plates

- **WHEN** a build or a check is asked for the page alone
- **THEN** it plans no plates and carries no `plate_type_smallest`

### Requirement: The strip length that loses the fewest notes

Of the strip lengths at which every view can be laid out, the plates SHALL take
the one at which the fewest plates' notes are refused, and the longest of those
that tie. The plates SHALL be refused only when no length lays out every view.

#### Scenario: A shorter scale that keeps the notes

- **WHEN** every view can be laid out at 320 px and a plate's notes are refused
  there, and at 264 px every view can be laid out and no plate's notes are
  refused
- **THEN** the plates draw their strips at 264 px for the largest part

#### Scenario: Fewer notes lost at a shorter scale

- **WHEN** every view can be laid out at each length, three plates' notes are
  refused at 320 px and one plate's at 264 and at 208 px
- **THEN** the plates draw their strips at 264 px for the largest part

#### Scenario: A layout kept when no shorter scale lays out

- **WHEN** every view can be laid out at 320 px and at 264 px, one plate's notes
  are refused at both, and a view cannot be laid out at 208 px
- **THEN** the plates draw their strips at 320 px for the largest part, without
  the refused notes, and the build is not refused

#### Scenario: No scale lays out a view

- **WHEN** a view cannot be laid out at any of the three lengths
- **THEN** the plates are refused with `plate_unfittable`, naming the view

### Requirement: The column figure

A page style that names the column composition SHALL draw a view's rows as columns from left to right, two
neighbouring rows sharing a column where the field cannot hold them side by side, and a column's cards one above
another. A wire SHALL leave and enter a card by its side, or by its top or foot where no card stands between, and run
along a lane between columns; one that spans more than a column or runs back SHALL go round above or below the cards.

#### Scenario: A chain of three parts

- **WHEN** a drawing sheet draws a view in which `a` leads to `b` and `b` to `c`
- **THEN** `a`, `b` and `c` stand in three columns from left to right, and no wire crosses another

### Requirement: A view the columns cannot draw

A view that no column layout draws within the plates' wiring gates SHALL be drawn in the grid of tiers.

#### Scenario: A view the columns cannot draw

- **WHEN** no column layout of a view passes the plates' wiring gates
- **THEN** its plate is drawn in the grid of tiers, and no column figure is drawn

### Requirement: A view's hub

The hub of a view SHALL be the part with the most incoming relations, when it has at least three and more than any
other part. It SHALL be read from the model alone, so that a build with a checkout and one without name the same hub.

#### Scenario: A tie

- **WHEN** two parts of a view each have three incoming relations and no part has more
- **THEN** the view has no hub, and none of its lines is drawn heavier for one
