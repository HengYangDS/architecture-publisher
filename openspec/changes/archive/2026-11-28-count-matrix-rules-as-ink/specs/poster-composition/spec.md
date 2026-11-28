## MODIFIED Requirements

### Requirement: Balance measurement regions

Every balance measure SHALL be taken over the plate's body field from every mark the figure draws, text included,
except a matrix's diagonal and brackets: a matrix is measured by its heads, its filled cells at their tint and its
words, and by its rules as strokes, as a wire is. A blank band SHALL count wires and rules as blank, the empty
rectangle and the holes SHALL count every mark measured, and the centroid SHALL weight each mark by how dark it prints.

#### Scenario: A wire across a blank band

- **WHEN** only a wire crosses a 304 px band of the body field
- **THEN** the plate measures a 304 px blank band
- **AND** the wire divides the largest blank rectangle

#### Scenario: Dark text weighs more than white cards

- **WHEN** text fills a quarter of the body field at its left and white cards
  the same area at its right
- **THEN** the centroid lies left of centre

#### Scenario: A matrix's empty cells

- **WHEN** a matrix's rules cross a region of the body field that holds no filled cell, head or word
- **THEN** the rules divide the region's largest blank rectangle
- **AND** a band of the region crossed only by rules measures as blank
