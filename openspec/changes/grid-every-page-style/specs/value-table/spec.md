## REMOVED Requirements

### Requirement: An implied relation off the grid

**Reason**: every style draws its figures on the grid, so what draws an implied relation apart is the style.
**Migration**: none; replaced by An implied relation.

## ADDED Requirements

### Requirement: An implied relation

A drawing sheet, and a radial figure or a spine in any page style, SHALL draw a relation that other relations of the view
already lead to in two steps or more in short dashes at a relation's weight. Rows in any other page style SHALL draw such
a relation continuous.

#### Scenario: An implied relation on a sheet

- **WHEN** a drawing sheet draws a view with relations from `a` to `b`, from `b` to `c` and from `a` to `c`
- **THEN** the line from `a` to `c` is drawn in short dashes at a relation's weight, and the other two continuous

#### Scenario: The same relations in rows elsewhere

- **WHEN** the default page style draws that view in rows
- **THEN** all three lines are drawn continuous

## MODIFIED Requirements

### Requirement: Plates draw only the table's values

On a built plate every relation's line, every status's pattern and the boundary SHALL be drawn with a weight and a
pattern of the table, and the drawing code SHALL hold no weight or pattern of its own for them. Widths that are not a
relation's line or the boundary, such as a card's outline and an icon's strokes, are outside the
table.

#### Scenario: Every weight of the table scaled

- **WHEN** a plate is built from a copy of the table in which every weight is one quarter heavier
- **THEN** every relation's line and the boundary on the plate are one quarter heavier

### Requirement: Each mark is stroked at one width the house states

Every width the plates strokes outside the table of lines, a card's outline, an icon's
strokes, the seal's rules and each mark of the pages, SHALL be a token of the house named by its mark, and no source
of the publisher SHALL give a stroke a width that holds a number of its own or leave a mark to Typst's own width. A
key's sample of a card or a line SHALL be drawn at the width the figure draws it.

#### Scenario: A width that holds a number

- **WHEN** a source of the publisher strokes a mark with a width that holds a number, in an SVG string, in a Typst
  stroke or in the weight a stroke primitive of the class takes
- **THEN** the tests fail and name its file and line

#### Scenario: A mark left to Typst's own width

- **WHEN** a source of the publisher draws a Typst line with no stroke, or a shape with neither a stroke nor a fill
- **THEN** the tests fail and name its file and line

#### Scenario: An outside part in the key

- **WHEN** a plate's key shows an outside part
- **THEN** its sample is stroked with the token the figure strokes a card with, at the plate's scale

#### Scenario: A planned or a retired status in the key

- **WHEN** a plate's key shows a planned or a retired status
- **THEN** its sample is a line at the weight of a relation's row of the table, at the plate's scale, in the dash
  the status's row names for the key
