## ADDED Requirements

### Requirement: A Swiss page

A plate in the page style `swiss` SHALL be set as a grid poster. The page SHALL draw the plate's number, a large
bold grotesque title and its question at the left, the view's three counts at the right, the view's statements
numbered down the left column, a key of colour blocks with their counts, and a rule-line foot naming the work and
the publisher. The accent SHALL be the seal's cinnabar.

#### Scenario: The head of a Swiss plate

- **WHEN** a work whose style file names `"house": "swiss"` is built
- **THEN** each plate draws a heavy rule across the body under twelve column ticks, the plate's number in the accent,
  a large bold title, its question, and the counts of parts, relations and paths at the right with their labels

#### Scenario: The statements and the key of a Swiss plate

- **WHEN** a plate in the `swiss` style is drawn
- **THEN** the view's statements stand numbered down the left column with the numbers in the accent, and the key at
  the left lists each kind's colour block with its name and count

#### Scenario: The foot of a Swiss plate

- **WHEN** a plate in the `swiss` style is drawn
- **THEN** a heavy rule stands over a line that names the work, release, revision and date at the left and the
  publisher's version and licence at the right

### Requirement: A Swiss figure

In the page style `swiss` a part SHALL be drawn as a flat rectangle without radius, filled by its kind's category.
A relation's wire SHALL be drawn in the ink at the house's relation weight; a relation the view emphasises SHALL be
drawn in the accent at the heavier weight. The style SHALL set no bar, icon or strip on its parts.

#### Scenario: Parts and wires in the Swiss style

- **WHEN** a plate in the `swiss` style is drawn
- **THEN** each part's field is filled by its kind's category and its name prints in the ink that contrasts with the
  fill, with its kind's label under it

#### Scenario: An emphasised relation in the Swiss style

- **WHEN** a plate in the `swiss` style draws a relation the view emphasises
- **THEN** its wire is drawn in the accent at the heavier weight, and every other wire in the ink at the relation
  weight
