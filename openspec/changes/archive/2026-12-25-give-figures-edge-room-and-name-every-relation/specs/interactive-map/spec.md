## MODIFIED Requirements

### Requirement: View diagrams

Each view's diagram SHALL contain its components with their label and, as
sublabel, the first detail the card holds whole, and its relations as
connections, dashed when planned or retired and labelled once among relations
sharing a source, label, details and status. A card SHALL NOT show a cut
detail. Positions and sizes SHALL come from the grid layout. Every node and
every routed connection SHALL keep a clear pad from the diagram's viewBox
edge, even a lane routed outside the cards.

#### Scenario: A detail longer than its card

- **WHEN** a component's first detail is longer than its card holds and a
  later one fits
- **THEN** the card shows the later detail whole
- **AND** the component's step lists both details

#### Scenario: Relations that share a label

- **WHEN** two relations from one component share a label, details and status
- **THEN** only the first of their connections carries the label

#### Scenario: A lane outside the cards

- **WHEN** a relation's route runs outside the column of cards
- **THEN** the route keeps the pad from the viewBox edge and never touches it
