## MODIFIED Requirements

### Requirement: An overview too tall for its page

The page SHALL be laid out at the house's spacing and at closer ones, with narrower gaps at the same sizes, until one holds the statement below the foot. A page that fits at none SHALL be refused with `overview_too_tall`, naming the first block that does not fit.

#### Scenario: Too much for one page

- **WHEN** a statement holds more lists than the page can hold below its course at the closest spacing
- **THEN** the build refuses with `overview_too_tall` and names the first list that does not fit

#### Scenario: A page that fits only closer

- **WHEN** a statement's blocks reach below the foot at the house's spacing and not at a closer one
- **THEN** the page is set at the first closer spacing that holds them, its items closer together and its sizes unchanged
