## ADDED Requirements

### Requirement: Wires kept between the cards

A medium MAY ask the layout to keep every wire between the outermost cards; a relation that skips rows SHALL then take
the free column gap or empty cell that crosses the fewest wires, and a layout in which it has none SHALL be refused.

#### Scenario: A gap that crosses one wire

- **WHEN** a relation that skips rows would cross no wire in a lane beyond the cards and one wire in a column gap, and the
  medium keeps its wires between the cards
- **THEN** it runs in the column gap

### Requirement: A wire clear of a label in its gap

Where a medium draws its own wires, a relation that skips rows SHALL pass a gap between two cards that a labelled arrow
joins only beside the arrow's label, `labelClear` px clear of it.

#### Scenario: A gap its label fills

- **WHEN** the shortest way of a relation that skips a row is a gap whose arrow's label leaves no room beside it, and
  another gap of the row is free
- **THEN** the relation takes the other gap, and the view is not refused for a label under a wire

## MODIFIED Requirements

### Requirement: Lanes beyond the cards

A medium that draws its own wires SHALL leave a lane's room beyond the cards on
each side, and MAY run a relation that skips rows there where every gap between
the cards crosses more wires. A lane SHALL
keep twice the least distance between parallel wires from the outermost cards
and the system boundary; a lane between two parts inside the boundary SHALL keep
it from the cards alone, and the boundary SHALL take the lane in.

#### Scenario: A skipping relation that crosses

- **WHEN** a relation that skips a row would cross a wire in every gap of the row, and none beyond the cards
- **THEN** it is laid out in a lane beyond the cards

#### Scenario: A lane inside the boundary

- **WHEN** a relation between two parts inside the repository runs in a lane beyond the outermost cards
- **THEN** the lane stands 48 px from the cards and the boundary's edge beyond the lane
