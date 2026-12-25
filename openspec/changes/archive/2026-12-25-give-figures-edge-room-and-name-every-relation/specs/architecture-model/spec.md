## ADDED Requirements

### Requirement: Relation descriptions

Every relation SHALL carry one short description, read along its direction from source to target, without a closing
full stop and without repeating the target card's own name. Relations that share one source or join into one card
and state the same thing SHALL write that phrase once, on the stretch every one of them travels; relations that
state different things SHALL write different phrases. The figure SHALL NOT reword or omit a description.

#### Scenario: Two relations that say the same thing

- **WHEN** two relations into one component both carry the description "平台、已验收内容的镜像"
- **THEN** the figure writes the phrase once, on the stretch both relations travel

#### Scenario: Two relations that say different things

- **WHEN** two relations join into one component with different descriptions
- **THEN** each description stands on its own branch before the join

#### Scenario: A relation with no description

- **WHEN** a relation leaves its label blank
- **THEN** validation refuses it at its JSON path
