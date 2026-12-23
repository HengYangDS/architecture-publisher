## ADDED Requirements

### Requirement: A figure's structure on a grid

A page style MAY state a grid for its figures. In such a style the row and the column of every card SHALL follow from
the view's parts and relations, the page's region and the type step, and SHALL NOT follow from any name or label. A
declared tier SHALL keep its row, cut only where it holds more parts than the grid has columns.

#### Scenario: One view in two languages

- **WHEN** two models of one graph, their names and labels in two languages, are built at one type step in a style with a
  grid, and their words fit the first arrangement
- **THEN** each part stands on the same row and the same column in both

### Requirement: A work on one grid

In a page style with a grid a work's figures SHALL share one type step and one card width. The first and the last
column SHALL stand on the region's sides, and two or more rows SHALL be spread over its height without stretching a
card; a part alone SHALL stand in the middle. A view the grid does not hold with its words at the least type step
SHALL be planned by its model's groups, or refused with `plate_unfittable` where it has none.

#### Scenario: One work, one size

- **WHEN** a work of several views is built in a style with a grid
- **THEN** every plate is set at one type step in cards of one width, and every figure of two or more parts reaches both
  sides of its region

#### Scenario: A name wider than the card

- **WHEN** a part's name is wider than the work's card at the type step
- **THEN** its row of names is set at the largest size that holds it, and the build warns with `plate_name_reduced`; a
  name wider than the card at the least size is refused with `plate_unfittable`, which names the part

#### Scenario: A view too dense for the grid

- **WHEN** a view's parts and relations do not fit the grid at the least type step
- **THEN** the build refuses it with `plate_unfittable` and says how many parts and relations it has

### Requirement: A key cut from its figure

On a page whose style states a grid, the key SHALL hold one sample for each way the figure draws a card and for each
line it draws but a plain relation's, and none it does not draw. A sample SHALL be drawn by the functions that draw the figure, at the figure's scale. Parts drawn alike SHALL
share one sample, which names their kinds with their counts.

#### Scenario: Kinds drawn alike

- **WHEN** a plate draws parts of three kinds in one and the same way
- **THEN** its key holds one sample for them and names the three kinds, each with its count

#### Scenario: A planned part among built ones

- **WHEN** a plate draws a planned part and no planned relation
- **THEN** the key samples the planned card and says it is planned, and samples no planned line

#### Scenario: The lines into the hub

- **WHEN** a view has a hub and its work is built without a checkout
- **THEN** the relations into the hub are drawn heavier in the accent, and the key samples that line and names the hub

### Requirement: A notebook page

A plate in the page style `notebook` SHALL be set on dot-grid paper in four regions: a head with the title on a
highlighter stroke, a figure, a side column as tall as the figure with the summary's first sentence on a taped note
and the key, and a foot with one line of facts. A plate that does not fit SHALL be refused with
`overview_notebook_refused`.

#### Scenario: The head of a notebook plate

- **WHEN** a work whose style file names `"house": "notebook"` is built
- **THEN** each plate draws the dot grid behind its content at the style's pitch, a highlighter stroke behind the
  title, the title and its question at the left, and the plate's place in the accent over the side column

#### Scenario: The side column of a notebook plate

- **WHEN** a plate in the `notebook` style is drawn with a summary
- **THEN** the note starts at the figure's top and the key ends at the figure's foot

#### Scenario: The foot of a notebook plate

- **WHEN** a plate in the `notebook` style is drawn
- **THEN** a line of facts at the foot names the work, release, revision, date and the publisher's version

#### Scenario: A plate too long for its places

- **WHEN** a notebook plate's title or question is wider than its figure, or its note and its key do not both fit the
  side column
- **THEN** the build refuses the plate with `overview_notebook_refused`

### Requirement: A notebook figure

In the page style `notebook` a part SHALL be a paper field in a hand-drawn ink outline, wobbled by a deterministic
function of a fixed seed. The accent's category SHALL be hatched in the style's orange; the outside category SHALL
take a heavier outline; the database an inner second outline. Wires SHALL be hand-drawn strokes with hand-drawn
arrowheads, the accent's blue and heavier for emphasised relations; names and labels SHALL be set in the hand face.

#### Scenario: Parts and wires in the notebook style

- **WHEN** a plate in the `notebook` style is drawn
- **THEN** each part is a paper field in a wobbled hand-drawn outline, its name and kind label set in the hand face,
  and each wire a wobbled ink stroke ending in a hand-drawn arrowhead

#### Scenario: A field hatched and a store outlined twice

- **WHEN** a plate in the `notebook` style draws a part of the accent's category and a part of the database
- **THEN** the first is filled with the orange hatch and the second has an inner second outline

#### Scenario: An emphasised relation in the notebook style

- **WHEN** a plate in the `notebook` style draws a relation the view emphasises
- **THEN** its wire is drawn in the accent at the heavier weight, and every other wire in the ink at the relation
  weight

#### Scenario: The same figure on every build

- **WHEN** the same model is built twice in the `notebook` style
- **THEN** the two figures' hand-drawn strokes are identical

## MODIFIED Requirements

### Requirement: A Swiss page

A plate in the page style `swiss` SHALL be set as a grid poster in four regions: a head with the plate's number, a large
bold grotesque title, its question and the view's three counts; a side column as tall as the figure with the view's
numbered statements and the key; the figure; and a foot under a rule that names the work and the publisher. The accent
SHALL be the seal's cinnabar.

#### Scenario: The head of a Swiss plate

- **WHEN** a work whose style file names `"house": "swiss"` is built
- **THEN** each plate draws a heavy rule across the body under twelve column ticks, the plate's number in the accent,
  a large bold title, its question, and the counts of parts, relations and paths at the right with their labels

#### Scenario: The statements and the key of a Swiss plate

- **WHEN** a plate in the `swiss` style is drawn
- **THEN** the view's statements stand numbered from the top of the side column with the numbers in the accent, and the
  key ends at the figure's foot

#### Scenario: The foot of a Swiss plate

- **WHEN** a plate in the `swiss` style is drawn
- **THEN** a heavy rule stands over a line that names the work, release, revision and date at the left and the
  publisher's version and licence at the right
