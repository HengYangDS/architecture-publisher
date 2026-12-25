## MODIFIED Requirements

### Requirement: Buses, corridors and lanes

Relations sharing a source, label, details, status and target row SHALL form one bus with one label, as SHALL
relations sharing a target, label, details, status and source row, unless the bus would pass another wire leaving
its hub on the same side. A bus SHALL write its one label once, on the stretch of line all its relations travel,
between the hub card and the jog where they split or join. A relation that skips rows SHALL pass every row between
outside the outermost cards.

#### Scenario: A fan-out bus

- **WHEN** one component realizes four clients in the next row with the same label
- **THEN** one vertical leaves the component, one horizontal spans the four clients and one label names the relation
  once on the hub's stem, the stretch all four travel before their branches split

#### Scenario: Two relations joined into one hub card

- **WHEN** two relations from different components to one component in the next row carry the same label and
  details
- **THEN** their branches join into one stem into the card, and the label's box stands wholly on that stem after the
  farther branch has joined
- **AND** neither branch carries the label before the join

#### Scenario: A relation skipping a row

- **WHEN** a relation connects the first and third rows
- **THEN** its wire passes the second row outside every card
