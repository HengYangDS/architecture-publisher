## ADDED Requirements

### Requirement: A reference names a tool by its command, not a host path

A reference document SHALL name a tool by the command a reader runs, not by a path on one host.

#### Scenario: A tool on the reader's path

- **WHEN** a reference says how to run a draft renderer
- **THEN** it writes the command, not a path under one home directory
