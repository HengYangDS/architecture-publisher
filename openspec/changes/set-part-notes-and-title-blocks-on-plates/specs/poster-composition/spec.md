## MODIFIED Requirements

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

### Requirement: Plate width

A plate's figure SHALL take the narrowest of 100, 80 and 65 percent of the
body's width at which its chosen composition has no more crossings and route
defects than at the full width. A view without a summary SHALL take a narrower
share only when one of its components claims files, its figure at the full
width spans no more than that share, and it keeps its type step there. A plate
whose parts' notes stand beside its figure SHALL give its figure the modules
the notes leave.

#### Scenario: A narrow view

- **WHEN** a view's figure spans 47 percent of the body at its largest step
  and keeps its step and wiring at 65 percent
- **THEN** its plate's figure takes 65 percent of the body's width

#### Scenario: A wide view without a summary

- **WHEN** a view without a summary spans the whole body
- **THEN** its plate's figure keeps the full width

#### Scenario: Notes beside the figure

- **WHEN** a view's notes stand beside its figure in a column of four modules
- **THEN** its figure takes the other eight modules, a gutter from the column

### Requirement: Room for a view's summary

A view with a summary SHALL give up at least a fifth of the body's width: its figure SHALL take 80 percent, at the type
step that width allows, or 65 percent when that keeps its step at 80 percent, except where its summary stands above a
figure that leaves blank beside it or heads its parts' notes beside the figure. When 80 percent adds crossings
or route defects, its figure SHALL keep the full width and its summary SHALL stand above the figure or in the plate's
head, where either holds it.

#### Scenario: A wide view with a summary

- **WHEN** a view with a summary spans the whole body and keeps its wiring at
  80 percent
- **THEN** its plate's figure takes 80 percent of the body's width

#### Scenario: A summary at the head of the notes

- **WHEN** a view's notes stand beside its figure
- **THEN** its summary stands at their head across their columns, and not above the figure or in the plate's head

### Requirement: Details where a plate has the room

A plate SHALL be composed for its parts' compact cards, which set no details.
Its cards SHALL set every detail their parts state exactly when the plate sets
no notes of its parts and the view can be laid out with them in the same width
and height at the same type step, from the rows its engine draws or its further
rows, with no more crossings and no more route defects than its figure of
compact cards. A plate's record SHALL say whether its cards set their details.

#### Scenario: A plate with room

- **WHEN** a view of six parts whose notes do not fit its plate is composed at the largest type step and holds its
  parts' details there with the same wiring
- **THEN** every card sets its part's details, and the plate's record says so

#### Scenario: Details that would cost type or wiring

- **WHEN** a view's parts each state four long details that the composition chosen cannot hold at its type step
- **THEN** no card sets a detail, and the plate has the crossings, the route defects and the type step it has when
  its parts state nothing

#### Scenario: Details in further rows

- **WHEN** a view's figure reaches its type step only in rows layered under a narrower limit, and those rows hold its
  parts' details at that step with the same wiring, and its notes fit no place
- **THEN** every card sets its part's details

#### Scenario: Details said once

- **WHEN** a plate sets its parts' notes
- **THEN** no card sets a detail

## ADDED Requirements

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
