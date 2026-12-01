## ADDED Requirements

### Requirement: A view set at the smallest type step named with its seams

A build and a check that plan the edition's plates SHALL warn of each view whose plate, in tiers, as a radial figure
or as a spine, has its figure at the smallest type step, with `plate_type_smallest` under the view's path. For a
declared view the warning SHALL name the seams its author could split it along, or say it has none; for a generated
view it SHALL say that declaring views is the way. The plate SHALL be drawn as composed; a matrix SHALL NOT be warned
of.

#### Scenario: A view with declared tiers

- **WHEN** a view declares the tiers "Front end" and "Back end", the second by a group's id, and its plate in tiers is
  set at the smallest type step
- **THEN** the build's warnings carry `plate_type_smallest` at `/views/<id>`, naming the tiers "Front end" and
  "Back end"
- **AND** the plate is drawn as composed

#### Scenario: A view of one declared tier

- **WHEN** a view declares one tier of four parts, a group holds two of them, and its plate in tiers is set at the
  smallest type step
- **THEN** the warning names the group with 2 and no tier

#### Scenario: A view whose parts span groups

- **WHEN** a view of four parts declares no tiers, its plate in tiers is set at the smallest type step, and of the
  model's groups one holds two of its parts, another one of them and a part outside the view, and a third none of them
- **THEN** the warning names the first group with 2 and the second with 1, each counted over the view's own parts
- **AND** it does not name the third

#### Scenario: A view with neither tiers nor a group to split along

- **WHEN** a view declares no tiers, its plate in tiers is set at the smallest type step, and one group of the model
  holds every part of it and another none
- **THEN** the warning says that the view has no tier or group to split along

#### Scenario: A generated view

- **WHEN** a model declares no views and the plate of its overview or of a group's own view is drawn in tiers at the
  smallest type step
- **THEN** the warning names no seam and says that declaring views is how the model's author can split the view

#### Scenario: A matrix at the smallest type step

- **WHEN** a view's plate is drawn as a matrix at the smallest type step
- **THEN** the build carries no `plate_type_smallest` for it

#### Scenario: A radial figure at the smallest type step

- **WHEN** a view's plate is drawn as a radial figure or a spine at the smallest type step
- **THEN** the build carries `plate_type_smallest` for it, as for a plate in tiers

#### Scenario: A plate in tiers at a larger step

- **WHEN** a view's plate is drawn in tiers at a larger type step than the smallest
- **THEN** the build carries no `plate_type_smallest` for it

#### Scenario: A build without the edition

- **WHEN** a build or a check is asked for the page alone
- **THEN** it plans no plates and carries no `plate_type_smallest`
