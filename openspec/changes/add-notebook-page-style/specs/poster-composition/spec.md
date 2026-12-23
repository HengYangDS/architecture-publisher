## MODIFIED Requirements

### Requirement: Citation counts and the hub

With file facts, a relation that cites files SHALL carry their number once near its source, in the smallest figure
type and its line's colour, and no tick. A count with no clear place SHALL raise `citation_count_touches`. With file
facts or without, a relation into a view's hub, unless retired, SHALL be drawn with the value table's emphasis in the
hub's colour, ending inside its arrowhead.

#### Scenario: A hub and its citations

- **WHEN** four relations of a view end at the supplies and one of them cites two files
- **THEN** those four lines are drawn at twice the weight of the view's other lines, in the oldest dye, each ending
  inside an arrowhead 1.45 times as large as the other lines'
- **AND** that line carries the number 2 near its source and no tick
- **AND** the key names the supplies

#### Scenario: A relation that cites one file

- **WHEN** a relation cites one file
- **THEN** its line carries the number 1

#### Scenario: A relation that cites no file

- **WHEN** a relation cites no file
- **THEN** its line carries no number

#### Scenario: A planned relation into the hub

- **WHEN** a planned relation ends at the hub
- **THEN** it is drawn at twice the weight, in the oldest dye and in the pattern of a planned relation

#### Scenario: A retired relation into the hub

- **WHEN** a retired relation ends at the hub
- **THEN** it is drawn at the weight, in the colour and in the pattern of a retired relation

#### Scenario: A count with no clear place

- **WHEN** no place along a relation's own line holds its figures clear of every part, relation label, line, the
  boundary and every other count
- **THEN** the count stands at the first place from the source end and the plate is still built
- **AND** the result carries the warning `citation_count_touches` with the plate's number and the relation's id

#### Scenario: Plates without file facts

- **WHEN** a model is built without a checkout
- **THEN** the lines into a view's hub are drawn heavier and its key names the hub, and no line carries a number

## ADDED Requirements

### Requirement: A view's hub

The hub of a view SHALL be the part with the most incoming relations, when it has at least three and more than any
other part. It SHALL be read from the model alone, so that a build with a checkout and one without name the same hub.

#### Scenario: A tie

- **WHEN** two parts of a view each have three incoming relations and no part has more
- **THEN** the view has no hub, and none of its lines is drawn heavier for one
