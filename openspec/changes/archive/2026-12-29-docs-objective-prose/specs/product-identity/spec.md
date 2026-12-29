## ADDED Requirements

### Requirement: A documentation page states findings and decisions objectively

A page under `docs/` SHALL state what was found and decided as statements about the work, with the date a decision
was taken and what it rests on; it SHALL NOT quote conversation or attribute a decision to what a person said,
asked, chose or preferred.

#### Scenario: A decision taken on a date

- **WHEN** a page records a decision that a requirement was set on a date
- **THEN** it states the requirement and the date, not words quoted from the session that set it

#### Scenario: A quoted message

- **WHEN** a page under `docs/` would quote a message in corner brackets
- **THEN** the test `tests/docs-objective-prose.test.mjs` refuses the page
