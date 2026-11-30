## MODIFIED Requirements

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

### Requirement: Details where a plate has the room

A plate SHALL be composed for its parts' compact cards, which set no details.
Its cards SHALL set every detail their parts state exactly when the view can be
laid out with them in the same width and height at the same type step, from the
rows its engine draws or its further rows, with no more crossings and no more
route defects than its figure of compact cards. A plate's record SHALL say
whether its cards set their details.

#### Scenario: A plate with room

- **WHEN** a view of six parts is composed at the largest type step and holds its parts' details there with the
  same wiring
- **THEN** every card sets its part's details, and the plate's record says so

#### Scenario: Details that would cost type or wiring

- **WHEN** a view's parts each state four long details that the composition chosen cannot hold at its type step
- **THEN** no card sets a detail, and the plate has the crossings, the route defects and the type step it has when
  its parts state nothing

#### Scenario: Details in further rows

- **WHEN** a view's figure reaches its type step only in rows layered under a narrower limit, and those rows hold its
  parts' details at that step with the same wiring
- **THEN** every card sets its part's details

## ADDED Requirements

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

- **WHEN** an edition is built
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

## REMOVED Requirements

### Requirement: Cards as large as their text

**Reason**: It stated how wide a band across the figure is drawn, and its scenario set a band's text; the band is
withdrawn.

**Migration**: "Cards sized by their text" states the same sizes without the band.

### Requirement: Recorded plates

**Reason**: It recorded the band, the justified figure and a band taken back, which are withdrawn.

**Migration**: "Recorded plates and their rows" records the cards a plate set in a neighbouring row and its rows
layered under a narrower limit instead.

### Requirement: An outside card drawn as a band

**Reason**: The owner decided on 2026-11-30 that a card is sized by its content only and never stretched to fill; a
band across the figure is a card stretched to the figure's width.

**Migration**: The card is drawn as a card in its lattice column; a lone card of the first or last row may instead be
set in its neighbouring row ("A lone card set in a neighbouring row"). The manifest no longer records `bands` or
`unbanded`, and the table of categories no longer states which may span the figure.

### Requirement: A fill no worse than the plain figure

**Reason**: It weighed the band against the plain figure; with no band, every figure is the plain one.

**Migration**: None; the plain figure is drawn.

### Requirement: A justified figure beside the chosen one

**Reason**: Spreading a row's cards across the width stretches the figure to fill the plate, which the owner's
decision of 2026-11-30 refuses.

**Migration**: A figure's rows keep the places placement gives them; the outline that covers most of its box is
weighed in the figure's choice instead ("The figure in its plate's box"). The manifest no longer records `justified`.

### Requirement: No fill encloses an outside card

**Reason**: It guarded the band and the justified figure, which are withdrawn.

**Migration**: None; the system boundary encloses the cards inside it, as placement draws it.

### Requirement: An outside card set on its side

**Reason**: A card on its side is a card stretched to the figure's height, which the owner's decision of 2026-11-30
refuses.

**Migration**: The card is drawn as a card in its row. The manifest no longer records `sides` or `unsided`.
