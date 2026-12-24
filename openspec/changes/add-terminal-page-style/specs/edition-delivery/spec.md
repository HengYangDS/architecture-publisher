## ADDED Requirements

### Requirement: A terminal page

A plate in the page style `terminal` SHALL be set as a dark console on four regions: a double-ruled frame around the
page; a head over the body's width holding the work's facts, the plate's place, the title in capitals, its question and
the summary; a figure on a dotted ground within a dashed edge; and a side column as tall as the figure. A plate whose
text does not fit its places SHALL be refused with `overview_terminal_refused`.

#### Scenario: The head and the ground of a terminal plate

- **WHEN** a work whose style file names `"house": "terminal"` is built
- **THEN** each plate draws the double frame, the line of the work's facts and the plate's place at its right in the
  accent, the title, its question, the summary, and the dotted ground within its dashed edge around the figure

#### Scenario: A plate too long for its places

- **WHEN** a terminal plate's facts line runs into the plate's place, its title is wider than the head, its question
  runs into the summary or its summary into the figure, or its status bar is wider than its field
- **THEN** the build refuses the plate with `overview_terminal_refused`

### Requirement: A terminal paths list and status bar

The side column of a plate in the `terminal` style SHALL list the paths of the parts the figure draws, headed by the
revision in the accent, and hold the key at its foot. A status bar at the foot SHALL carry the ground's colour on the
ink's field: the plate's place, the counts of parts, relations and paths, the hub's square where the view has a hub,
and the licence.

#### Scenario: The side column of a terminal plate

- **WHEN** a plate in the `terminal` style is drawn
- **THEN** the side column is headed in the accent with the revision, lists each part the figure draws with its
  number, name and paths at the pin, and the key ends at the figure's foot

#### Scenario: The status bar of a terminal plate

- **WHEN** a plate in the `terminal` style is drawn
- **THEN** the inverted bar at the foot names the plate's place, the counts of parts, relations and paths, the hub's
  square (a dark amber that reads on the ink field) where the view has one, and the licence

#### Scenario: A paths list and key that do not fit

- **WHEN** a terminal plate's paths list and key do not both fit the side column
- **THEN** the build refuses the plate with `overview_terminal_refused`

### Requirement: The terminal palette

The `terminal` style SHALL draw on a dark ground with a light ink, an amber accent and a second bright teal for the
categories other than the accent's, the database and the outside. The ink SHALL read on the ground at no less than 7 to
1, and each of the accent, the teal and the oldest dye at no less than 4.5 to 1.

#### Scenario: The contrast of the terminal palette

- **WHEN** the terminal style's roles are measured against its ground
- **THEN** the ink reaches at least 7 to 1, and the accent, the teal and the oldest dye at least 4.5 to 1

### Requirement: A terminal figure

In the page style `terminal` a part SHALL be a square card filled with the ground and edged in its kind's category
colour: the accent for the accent's category, teal for the others, the ink for what lies outside and twice for the
database. The kind's label SHALL print in that colour and its name in the ink, in capitals. Wires SHALL be the muted
line grey, the hub the accent, drawn with square ends and mitred corners; the style sets no bar, icon or strip and
stands on its grid.

#### Scenario: Parts and wires in the terminal style

- **WHEN** a plate in the `terminal` style is drawn
- **THEN** each part is the ground in a 1.8 pt outline of its kind's category colour, its kind's label in that colour
  and its name in the ink in capitals, and each wire is the muted line grey ending in an arrowhead with square ends
  and mitred corners

#### Scenario: A store and the accent's category in the terminal style

- **WHEN** a plate in the `terminal` style draws a part of the accent's category and a part of the database
- **THEN** the first is edged in the amber and the second in the ink with an inner second outline

#### Scenario: An emphasised relation in the terminal style

- **WHEN** a plate in the `terminal` style draws a relation the view emphasises
- **THEN** its wire is drawn in the accent at the heavier weight, and every other wire in the muted line grey at the
  relation weight
