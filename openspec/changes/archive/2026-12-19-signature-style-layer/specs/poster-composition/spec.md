## MODIFIED Requirements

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

## ADDED Requirements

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
