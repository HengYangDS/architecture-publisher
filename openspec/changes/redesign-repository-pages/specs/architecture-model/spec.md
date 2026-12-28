## ADDED Requirements

### Requirement: The key nodes a model states

A model MAY state an optional top-level list `history` of key nodes in order, each `{ name, release, change }`: the
name as printed, the release tag whose commit date prints beside it, and the change it brought. The publisher SHALL
refuse a key node whose release is not reachable from the pin with `model_history_release_unknown`. A model that
states none has no history page.

#### Scenario: A model states no key nodes

- **WHEN** a valid model names no `history`
- **THEN** it loads, and its plates have no history page

#### Scenario: A release not at the pin's history

- **WHEN** a key node names a release tag not reachable from the pin
- **THEN** the build refuses with `model_history_release_unknown`

### Requirement: The changes a model states

A model MAY state an optional top-level list `changes` in order, each `{ name, title, why, what }` and an optional
`parts`, the ids of the components it touched. The publisher SHALL refuse a part id naming no component with
`model_changes_part_unknown`. A model that states none has no change page.

#### Scenario: A model states no changes

- **WHEN** a valid model names no `changes`
- **THEN** it loads, and its plates have no change page

#### Scenario: A change names a part the model lacks

- **WHEN** a change's `parts` names a component the model does not declare
- **THEN** the build refuses with `model_changes_part_unknown`
