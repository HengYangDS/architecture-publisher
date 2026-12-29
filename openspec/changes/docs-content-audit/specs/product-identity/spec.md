## ADDED Requirements

### Requirement: The documentation index lists every page once

`docs/README.md` SHALL be the one index of the documentation's pages; the root README SHALL point to it rather
than repeat its list.

#### Scenario: A new documentation page

- **WHEN** a page is added to a section of `docs/`
- **THEN** the section's index lists it and no other index repeats it
