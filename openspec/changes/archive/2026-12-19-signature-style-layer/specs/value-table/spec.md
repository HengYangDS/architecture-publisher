## MODIFIED Requirements

### Requirement: Rows admitted by trial

The table SHALL hold these rows and no other: a relation, a continuous line of one weight; emphasis, twice that
weight with an arrowhead 1.45 times as large, for a relation into the view's hub; the system boundary, dashed as the
trial measured it; the number of files a relation cites; and the rows not yet tested by a work, each so marked. A
command SHALL write the documents' reference table from the table, with every row and that mark.

#### Scenario: The reference table

- **WHEN** the documents' reference table of lines differs from what the command writes from the table
- **THEN** the check of generated inputs fails and names the document

#### Scenario: A row no work has tested

- **WHEN** the reference table lists the pattern of a planned relation
- **THEN** the line says that no work has tested it

## ADDED Requirements

### Requirement: Rows not yet tested by a work

Beside the rows a trial admitted, the table SHALL hold an implied relation, a joint, a crossing and the patterns of a
planned and of a retired part or relation, each marked as not yet tested by a work, so that a plate may draw them and
a build reports them as untested.

#### Scenario: The rows not yet tested

- **WHEN** the reference table of lines is written
- **THEN** it lists the implied, joint, crossing, planned and retired rows, each marked as not yet tested by a work

### Requirement: Lines told apart by type

A plate SHALL tell its lines apart by type at one relation weight, weight carrying emphasis alone: the boundary in a
dash-dot line, a planned line in long dashes and a retired line in dots. A line that ends on another of the same
relations SHALL take a dot there, and of two lines that cross without joining the shorter SHALL be broken by a gap
either side of the other.

#### Scenario: Two lines that cross

- **WHEN** two relations' lines cross without joining
- **THEN** the shorter is broken by a gap either side of the other, a share of its weight wide

#### Scenario: A line that joins another

- **WHEN** a relation's line ends on a line of the same relations
- **THEN** a dot whose radius is a share of the line's weight stands where it ends

### Requirement: An implied relation off the grid

A figure drawn off the grid of tiers, in columns, radially or as a spine, SHALL draw a relation that other relations
of the view already lead to in two steps or more in short dashes at a relation's weight. The grid of tiers SHALL draw
such a relation continuous.

#### Scenario: An implied relation

- **WHEN** a view drawn in columns holds relations from `a` to `b`, from `b` to `c` and from `a` to `c`
- **THEN** the line from `a` to `c` is drawn in short dashes at a relation's weight, and the other two continuous

#### Scenario: The same relations in the grid of tiers

- **WHEN** the grid of tiers draws a view with relations from `a` to `b`, from `b` to `c` and from `a` to `c`
- **THEN** all three lines are drawn continuous
