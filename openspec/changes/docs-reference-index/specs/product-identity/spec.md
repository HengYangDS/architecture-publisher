## ADDED Requirements

### Requirement: A section index lists every page its directory holds

The index of each documentation section SHALL list every page in that section's directory, each once.

#### Scenario: A page the index misses

- **WHEN** a page stands in a documentation section's directory and its index does not list it
- **THEN** the content audit reports the page
