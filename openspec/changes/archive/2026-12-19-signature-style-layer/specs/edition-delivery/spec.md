## MODIFIED Requirements

### Requirement: Plate head and key

A plate's head SHALL be its number, its view's title, its question and its line back. Its key SHALL list what its figure shows and
cannot say where it stands, and no more, on one line where the body holds it, its baseline at 850 points on every
plate and each mark centred on its label's mid-line: what the age bands count from and the bands, the scale bar,
the citation count, the hub, the boundary, the statuses and the ground of a part outside the repository. It SHALL
list no kind.

#### Scenario: A plate's key

- **WHEN** a plate's figure shows commands and checks inside the boundary
- **THEN** its key lists the boundary on one line above the foot and neither kind, and each card names its kind
  beside the kind's icon

#### Scenario: A strip plate's key

- **WHEN** a plate shows files in all three bands and relations that cite files and no hub
- **THEN** its key says that the bands count back from the commit and names the three bands, the scale bar and the
  citation count, and no hub

#### Scenario: A part outside the repository

- **WHEN** a plate shows a part outside the repository
- **THEN** its key holds the ground of such a part with the plates' word for outside

#### Scenario: Marks of different heights

- **WHEN** a plate's key holds a band, a sample strip, a citation count, a hub's line and a boundary's outline
- **THEN** each is centred on the same line as the labels' text

## ADDED Requirements

### Requirement: A line's type in the key

Beside the rows it holds for the hub, the boundary, the ground of a part outside the repository and the statuses, a
plate's key SHALL hold a row for an implied relation, a joint and a crossing, each only where its figure draws it and
with a sample drawn as the figure draws it.

#### Scenario: A line's type in the key

- **WHEN** a plate draws an implied relation and two lines that cross, and no line that joins another
- **THEN** its key holds the implied relation and the crossing, and no joint

### Requirement: A drawing sheet's page

A plate of the `drawing` page style SHALL be set as a drawing sheet on a zone frame: its figure from the frame's inner
border to the column the drawing block starts on, with a band under it; right of the figure and above the block, the
cells of the view's question, its general notes, which hold its summary, and its key; and in the band a schedule of
its parts, a schedule of its relations and the drawing block, which takes the foot's place.

#### Scenario: A sheet's band

- **WHEN** a work whose style file names `drawing` is built
- **THEN** each plate's page sets the zone frame, the two schedules and the drawing block, and no foot line

### Requirement: A drawing sheet's wires

A drawing sheet SHALL draw every wire at one weight, the plates' emphasis withheld, and SHALL mark each relation on
the figure by its numbered ring, which the relations' schedule names.

#### Scenario: A sheet with a hub

- **WHEN** a drawing sheet draws a view with a hub
- **THEN** the relations into the hub are drawn at the weight of every other relation

### Requirement: A drawing sheet's cells hold their text

A drawing sheet's schedule with more entries than its two halves hold SHALL be refused with `plates_schedule_over`; a
part's item or kind that Typst sets wider than its column, with `plates_text_wider`; a drawing block's title, field
or value wider than its room, with `plates_text_wider`; a relation's words wider than their half, with
`plates_relations_wider`; and a question or general notes that run past their cell, with `overview_sheet_refused`. A
refused sheet SHALL leave no delivery.

#### Scenario: A schedule too long

- **WHEN** a drawing sheet's view draws more parts than its schedule's two halves hold
- **THEN** the build is refused with `plates_schedule_over` and writes no delivery

#### Scenario: A question too long for its cell

- **WHEN** a drawing sheet's question runs past its cell
- **THEN** the build is refused with `overview_sheet_refused`

### Requirement: A one-ink page

A plate of the `signature` page style SHALL draw every kind, check and mark in its palette's ink and its age bands as
tints of that ink toward the ground, set its titles at semibold and lift no figure off its paper. It SHALL keep the
palette's accent for what the work does not vouch for: a part that claims no file, a relation that cites none and a
part outside the repository.

#### Scenario: The ink and its tints

- **WHEN** a work whose style file names `signature` is built
- **THEN** its kinds and checks are drawn in the palette's ink, and each age band in a tint of that ink

#### Scenario: Every part vouched for

- **WHEN** every part of a one-ink plate lies inside the repository and claims files, and every relation cites one
- **THEN** no mark of the plate is drawn in the accent

### Requirement: What a one-ink plate cannot verify

A one-ink plate SHALL tell for each part it draws the number of files it claims at the pin and, where it claims none,
the plates' words for that in the accent: in a table in its reading column, where its reading stands beside its
figure, and at the right end of each note's name line, a hair rule closing each note, where notes do; never both. Its
foot SHALL count the parts that claim no file and the relations that cite none: the plate's own, the edition's
elsewhere.

#### Scenario: A reading column's table

- **WHEN** a one-ink plate draws two parts, one claiming two files and one claiming none, sets its summary beside its
  figure and notes no part
- **THEN** its reading column tables both, the first with 2 and the second with the plates' words for no file in the
  accent, ruled across only

#### Scenario: Notes that carry the count

- **WHEN** a one-ink plate sets notes for its parts
- **THEN** each note's name line ends with its part's file count, a hair rule closes each note, and no reading table
  is drawn

#### Scenario: The foot's count

- **WHEN** a one-ink plate draws two parts that claim no file and one relation that cites none
- **THEN** its foot states two parts and one relation not verified, in the accent, clear of the folio

### Requirement: A one-ink plate's reading column

A one-ink plate that draws parts SHALL keep its reading column beside its figure even where it sets no summary, the
reading column holding its table alone. A view that no composition lays out beside its reading column SHALL be refused
with `plate_unfittable`.

#### Scenario: A reading column with no summary

- **WHEN** a one-ink plate draws parts, sets no summary and notes no part
- **THEN** its reading column stands beside its figure and tables the parts

### Requirement: Faces a page style names

A page style MAY name the faces its text is set in. Each face SHALL be one the house's supply or the fonts' supply
holds, and the publisher SHALL refuse a face that neither holds with `typeface_missing`, naming the face.

#### Scenario: A face neither supply holds

- **WHEN** a page style names a face that neither supply holds
- **THEN** the build is refused with `typeface_missing` and names the face
