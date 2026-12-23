## ADDED Requirements

### Requirement: Wires kept between the cards

A medium MAY ask the layout to keep every wire between the outermost cards; a relation that skips rows SHALL then take
the free column gap or empty cell that crosses the fewest wires, and a layout in which it has none SHALL be refused.

#### Scenario: A gap that crosses one wire

- **WHEN** a relation that skips rows would cross no wire in a lane beyond the cards and one wire in a column gap, and the
  medium keeps its wires between the cards
- **THEN** it runs in the column gap

## MODIFIED Requirements

### Requirement: Lanes beyond the cards

A medium that draws its own wires SHALL, when a layout crosses and has
relations that skip rows, lay the view out again with room for a lane beyond
the cards on each side, and keep the layout with fewer crossings. A lane SHALL
keep twice the least distance between parallel wires from the outermost cards
and the system boundary; a lane between two parts inside the boundary SHALL keep
it from the cards alone, and the boundary SHALL take the lane in.

#### Scenario: A skipping relation that crosses

- **WHEN** a poster figure crosses a wire and holds a relation that skips rows
- **THEN** the figure is also laid out with a lane on each side
- **AND** the layout with fewer crossings is drawn

#### Scenario: A lane inside the boundary

- **WHEN** a relation between two parts inside the repository runs in a lane beyond the outermost cards
- **THEN** the lane stands 48 px from the cards and the boundary's edge beyond the lane
