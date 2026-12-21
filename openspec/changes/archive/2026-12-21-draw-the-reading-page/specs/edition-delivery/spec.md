## ADDED Requirements

### Requirement: The reading page

The plates SHALL set one reading page after the contents and before the overview, headed by its title and a lead
and bookmarked, and it SHALL be no row of the contents. It SHALL teach the plates' marks once on one part of the
model, the specimen, drawn as a plate draws a part: each region the specimen has SHALL be named beside it, and
the kinds of the parts the plates show SHALL each stand once with its icon, its label and the count of the
model's parts of that kind.

#### Scenario: The page stands between the contents and the overview

- **WHEN** a model with an overview statement is built with the plates
- **THEN** the reading page follows the contents and precedes the overview, and the contents lists no row for it

#### Scenario: The specimen's regions are named

- **WHEN** a model whose parts own files is built with the plates
- **THEN** the specimen is a part with a strip, and each of its regions stands with its label beside it

### Requirement: The rows of the reading page

The reading page SHALL set three groups of rows — a part, its strip, and lines and grounds — each mark's row a
sample drawn as the plates draw that mark and each region's row its name, beside one sentence. A row SHALL stand
only for a mark the edition draws, and
its sample SHALL be the edition's legend entry for that mark; the relation's line stands always, drawn as the
table of lines draws one. The page's words SHALL be set in the model's language.

#### Scenario: A mark the edition does not draw has no row

- **WHEN** a model is built whose plates draw no boundary or no status
- **THEN** the reading page has no row for that mark

#### Scenario: The page does not fit

- **WHEN** the reading page's words cannot be set at two lines a sentence in the space the page keeps, or its
  kinds and rows leave no room for the specimen
- **THEN** the build refuses with `plates_reading_page_too_long`

### Requirement: The rows of a matrix edition

The reading page SHALL teach a matrix edition's count, its hub and its statuses as the cells its legend holds for
them: the count's cell holds a count, a status's cell names its status, and the hub's cell holds neither.

#### Scenario: A matrix edition teaches its cells

- **WHEN** a model is built whose plates draw as a matrix, with a count, a hub and a status
- **THEN** the count, the hub and the status stand as the matrix's cell samples, and the boundary as its bracket
