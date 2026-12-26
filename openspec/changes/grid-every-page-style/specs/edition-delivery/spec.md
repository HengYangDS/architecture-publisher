## ADDED Requirements

### Requirement: A summary's measure

A summary beside a figure SHALL be justified as the plates' prose is, at the width of its column and in any language,
with its last line set short. A summary taller than the column SHALL be refused with `plates_reading_too_long` and the
view's title, since text is never shrunk.

#### Scenario: A summary in a narrow column

- **WHEN** a view's summary is set in the column beside its figure
- **THEN** every line of the summary but the last ends at the column's edge

#### Scenario: A reading too long for its column

- **WHEN** a view's summary alone needs more than the column's height
- **THEN** the build refuses with `plates_reading_too_long` naming the view

### Requirement: A plate in a check's report

`archpub check` SHALL report, for each plate, the size its figure sets names at in points, what stands beside the figure
and the balance gates it misses.

#### Scenario: A plate with notes

- **WHEN** a plate sets names at 16 points and its parts' notes beside its figure
- **THEN** `archpub check` names that plate with both

### Requirement: A sheet's schedules on fixed columns

A drawing sheet's schedules SHALL stand on fixed columns: the schedule of parts in the first three zones and the
schedule of relations in the last three, each in two fixed groups of eight rows. A word wider than its column, or a
schedule with more entries than its groups hold, SHALL be refused and the column SHALL NOT widen; the author shortens
the word or bundles the parts it names. A sheet SHALL set names and titles as their author writes them.

#### Scenario: A word wider than its column

- **WHEN** a relation's words, or a part's item or kind, set wider than their column
- **THEN** the build is refused with `plates_relations_wider` or `plates_text_wider`, naming the word, and writes no
  delivery

#### Scenario: A schedule past its groups

- **WHEN** a drawing sheet's view draws more parts or more relations than two groups of eight rows hold
- **THEN** the build is refused with `plates_schedule_over` and writes no delivery

### Requirement: The number on the specimen

The reading page's specimen SHALL hold what a plate's card holds and no detail of its part. Where the plates set a note of
that part, it SHALL carry the note's number as the plate does, named beside it, and a row SHALL say what a note holds.

#### Scenario: A numbered part

- **WHEN** a plate numbers the specimen's part 4 and sets its note beside the figure
- **THEN** the specimen carries the number 4

#### Scenario: Plates without notes

- **WHEN** no plate of the edition sets a note of the specimen's part
- **THEN** the specimen carries no number, and the page has no row for one

### Requirement: Marks a page style draws

A plate's key and the reading page SHALL name a mark only where the page style draws it, and in the words that are true of
the style: the ground of a part outside where cards stand on a ground, a kind's icon where cards carry one, a colour of
security parts where they have one of their own, and the words or the number that stands on a relation's line.

#### Scenario: Parts without a box

- **WHEN** a work whose view shows a part outside the repository is set in `monograph`
- **THEN** no key holds the ground of a part outside, and the reading page lists the kinds without icons

#### Scenario: Relations by number

- **WHEN** a work is set as a drawing sheet
- **THEN** the reading page says that the schedule of relations holds what a line's number stands for

## MODIFIED Requirements

### Requirement: A part without file facts

When a build has no bound file facts, because it reads no checkout or the model claims no files, the plates SHALL draw
every part without a strip and its note without a count, and its key SHALL hold no entry of a strip. The build SHALL NOT
warn of it: a part is drawn with the facts it has.

#### Scenario: No checkout

- **WHEN** a model is built without `--repo`
- **THEN** every part is a card with its name and its kind, no strip is drawn, and the result carries no warning about
  marks

### Requirement: A drawing sheet's wires

A drawing sheet SHALL draw every wire at one weight, the plates' emphasis withheld, and SHALL mark each relation on the
figure by its numbered ring, which the relations' schedule names. A relation that other relations of the view already
lead to SHALL be drawn in short dashes and numbered in parentheses.

#### Scenario: A sheet with a hub

- **WHEN** a drawing sheet draws a view with a hub
- **THEN** the relations into the hub are drawn at the weight of every other relation

#### Scenario: A relation others already lead to

- **WHEN** a drawing sheet draws relations from `a` to `b`, from `b` to `c` and from `a` to `c`
- **THEN** the third is drawn in short dashes, its mark stands in parentheses on the figure and in the schedule, and the
  key names the dashes

### Requirement: A drawing sheet's cells hold their text

A drawing block's title, field or value wider than its room SHALL be refused with `plates_text_wider`; a question or
general notes that run past their cell, with `overview_sheet_refused`. A refused sheet SHALL leave no delivery.

#### Scenario: A schedule too long

- **WHEN** a drawing sheet's view draws more parts than its schedule's two groups of eight rows hold
- **THEN** the build is refused with `plates_schedule_over` and writes no delivery

#### Scenario: A question too long for its cell

- **WHEN** a drawing sheet's question runs past its cell
- **THEN** the build is refused with `overview_sheet_refused`

### Requirement: A one-ink plate's reading column

A one-ink plate SHALL keep its reading column beside its figure even where it sets no summary, the reading column holding
its table alone.

#### Scenario: A reading column with no summary

- **WHEN** a one-ink plate draws parts, sets no summary and notes no part
- **THEN** its reading column stands beside its figure and tables the parts

### Requirement: A figure's structure on a grid

The row and the column of every card SHALL follow from the view's parts and relations, the page's region and the type
step, in every page style, and SHALL NOT follow from any name or label. A declared tier SHALL keep its row, cut only
where it holds more parts than the region has columns.

#### Scenario: One view in two languages

- **WHEN** two models of one graph, their names and labels in two languages, are built at one type step, and their words
  fit the first arrangement
- **THEN** each part stands on the same row and the same column in both

### Requirement: A work on one grid

A work's figures SHALL share one type step and one card width. The first and the last column SHALL stand on the region's
sides, and two or more rows SHALL be spread over its height without stretching a card; a part alone SHALL stand in the
middle, as SHALL a figure of one column. A view the grid does not hold with its words at the least type step SHALL be
planned by its model's groups, or refused with `plate_unfittable` where it has none.

#### Scenario: One work, one size

- **WHEN** a work of several views is built in any page style
- **THEN** every plate is set at one type step in cards of one width, and every figure of two or more columns reaches both
  sides of its region

#### Scenario: A name wider than the card

- **WHEN** a part's name is wider than the work's card at the type step
- **THEN** its row of names is set at the largest size that holds it, and the build warns with `plate_name_reduced`; a
  name wider than the card at the least size is refused with `plate_unfittable`, which names the part

#### Scenario: A view too dense for the grid

- **WHEN** a view's parts and relations do not fit the grid at the least type step
- **THEN** the build refuses it with `plate_unfittable` and says how many parts and relations it has

#### Scenario: Five tiers of one part each

- **WHEN** a view declares five tiers of one part each
- **THEN** its five cards stand in one column, spread from the region's top to its foot

### Requirement: A key cut from its figure

On a page that sets its key in a column of its own, the key SHALL hold one sample for each way the figure draws a card
and for each line it draws but a plain relation's, and none it does not draw. A sample SHALL be drawn by the functions
that draw the figure, at the figure's scale. Parts drawn alike SHALL share one sample, which names their kinds with their
counts.

#### Scenario: Kinds drawn alike

- **WHEN** a plate draws parts of three kinds in one and the same way
- **THEN** its key holds one sample for them and names the three kinds, each with its count

#### Scenario: A planned part among built ones

- **WHEN** a plate draws a planned part and no planned relation
- **THEN** the key samples the planned card and says it is planned, and samples no planned line

#### Scenario: The lines into the hub

- **WHEN** a view has a hub and its work is built without a checkout
- **THEN** the relations into the hub are drawn heavier in the accent, and the key samples that line and names the hub

### Requirement: The rows of the reading page

The reading page SHALL set its rows in groups — a part, its strip, and lines and grounds — each mark's row a
sample drawn as the plates draw that mark and each region's row its name, beside one sentence. A row SHALL stand
only for a mark the edition draws, a group only where it has a row, and
its sample SHALL be the edition's legend entry for that mark; the relation's line stands always, drawn as the
table of lines draws one. The page's words SHALL be set in the model's language.

#### Scenario: A mark the edition does not draw has no row

- **WHEN** a model is built whose plates draw no boundary or no status
- **THEN** the reading page has no row for that mark

#### Scenario: An edition without strips

- **WHEN** a model is built without a checkout
- **THEN** the reading page has no group of the strip, and its other groups share the page's width

#### Scenario: The page does not fit

- **WHEN** the reading page's words cannot be set at two lines a sentence in the space the page keeps, or its
  kinds and rows leave no room for the specimen
- **THEN** the build refuses with `plates_reading_page_too_long`

### Requirement: The reading page

The plates SHALL set one reading page after the contents and before the overview, headed by its title and a lead
and bookmarked, and it SHALL be no row of the contents. It SHALL teach the plates' marks once on one part of the
model, the specimen, drawn as a plate draws a part: each region the specimen has SHALL be named beside it, and
the kinds of the parts the plates show SHALL each stand once with its icon where
the cards carry one, its label and the count of the
model's parts of that kind.

#### Scenario: The page stands between the contents and the overview

- **WHEN** a model with an overview statement is built with the plates
- **THEN** the reading page follows the contents and precedes the overview, and the contents lists no row for it

#### Scenario: The specimen's regions are named

- **WHEN** a model whose parts own files is built with the plates
- **THEN** the specimen is a part with a strip, and each of its regions stands with its label beside it

### Requirement: A terminal page

A plate in the page style `terminal` SHALL be set as a dark console on four regions: a double-ruled frame; a head over
the body's width ending at the style's top margin, holding the work's facts, the plate's place, the title and its
question; a figure on a dotted ground within a dashed edge; and a side column as tall as the figure with the view's
summary at its head. Text that does not fit its places SHALL be refused with `overview_terminal_refused`.

#### Scenario: The head and the ground of a terminal plate

- **WHEN** a work whose style file names `"house": "terminal"` is built
- **THEN** each plate draws the double frame, the line of the work's facts and the plate's place at its right in the
  accent, the title, its question, and the dotted ground within its dashed edge around the figure, with no summary in
  the head

#### Scenario: The summary at the head of the side column

- **WHEN** a terminal plate has a view summary
- **THEN** the side column sets it at its head, justified at the width of its column, and the paths list and the key
  follow below it

#### Scenario: A plate too long for its places

- **WHEN** a terminal plate's facts line runs into the plate's place, its title is wider than the head, its question
  reaches the figure, its summary leaves the paths list and the key no room in the side column, a part's name or a
  path is wider than the side column, or its status bar is wider than its field
- **THEN** the build refuses the plate with `overview_terminal_refused`

### Requirement: A terminal paths list and status bar

The side column of a plate in the `terminal` style SHALL set the view's summary at its head, list the paths of the parts
the figure draws under the revision in the accent, and hold the key at its foot. A status bar in the foot margin below
the figure SHALL carry the ground's colour on the ink's field: the plate's place, the counts of parts, relations and
paths, the hub's square where the view has a hub, and the licence.

#### Scenario: The side column of a terminal plate

- **WHEN** a plate in the `terminal` style is drawn
- **THEN** the side column sets the summary at its head, is headed in the accent with the revision, lists each part the
  figure draws with its number, name and paths at the pin, and the key ends at the figure's foot

#### Scenario: The status bar of a terminal plate

- **WHEN** a plate in the `terminal` style is drawn
- **THEN** the inverted bar stands in the foot margin below the figure's ground, inside the frame, and names the plate's
  place, the counts of parts, relations and paths, the hub's square (a dark amber that reads on the ink field) where the
  view has one, and the licence

#### Scenario: A paths list and key that do not fit

- **WHEN** a terminal plate's paths list and key do not both fit the side column below the summary
- **THEN** the build refuses the plate with `overview_terminal_refused`

## REMOVED Requirements

### Requirement: A summary above the figure

**Reason**: a summary stands beside the figure on every plate.
**Migration**: none.

### Requirement: An answer in the head band

**Reason**: a summary stands beside the figure on every plate.
**Migration**: none.

### Requirement: Plate reading

**Reason**: replaced by The words of a plate beside its figure (poster-composition).
**Migration**: none.

### Requirement: Reading measure

**Reason**: replaced by A summary's measure.
**Migration**: none.

### Requirement: Plate fit in check

**Reason**: replaced by A plate in a check's report.
**Migration**: read `names` in place of `share`.
