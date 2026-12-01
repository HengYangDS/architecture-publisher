## ADDED Requirements

### Requirement: Trunks among a plate's candidates

A row wrapping whose rows give a trunk (grid-layout, A trunk into a card that many wires enter) SHALL be laid out with
it as well as without among a plate's candidates, and a layout so laid out that splits its trunk SHALL be dropped.

#### Scenario: A trunk the layout splits

- **WHEN** a placement laid out for a trunk sets another wire of its card between the trunk's branches, so that the
  relations are drawn as their own wires
- **THEN** that layout is not among the plate's candidates

### Requirement: A trunk weighed as a figure

Among a plate's candidates of the same rows and channels at one type step, a composition with a trunk SHALL follow
the one without it where they wire alike. Otherwise it SHALL be weighed as any composition is: for the plate's box,
its width and its reading, for the summary set above a figure, for a ranked layout, and for the figure drawn in the
box.

#### Scenario: A larger step with the same wiring

- **WHEN** a view's figure without a trunk has two crossings and no route defect at type step 0 and two route defects
  at step 1, and with a trunk has two crossings and no route defect at step 1
- **THEN** its plate is set at step 1 with the trunk

#### Scenario: A summary above a trunked figure

- **WHEN** a view's figure beside its summary misses the blank gate at type step 0, and with its summary above, a
  figure with a trunk passes the gate at step 2 where the same rows without it wire alike and miss the gate
- **THEN** its summary stands above the figure with the trunk

### Requirement: The composition chosen without trunks

Where the rules that choose a view's composition read its figure in tiers (the matrix's rule, and the type step a
radial figure or a spine is weighed against), and its plan with trunks draws one in its figure at the full width or in
its box, the rules SHALL read its plan without trunks, and the plate SHALL be composed without trunks unless both plans
are drawn in tiers.

#### Scenario: A tangle a trunk would undo

- **WHEN** a view of 10 parts that declares no tiers has three route defects in tiers at the full width without
  trunks and one with them, and a matrix fits
- **THEN** its plate is a matrix and records the three route defects

#### Scenario: A trunk the matrix's rule would read as a tangle

- **WHEN** a view of 9 parts that declares no tiers has one crossing and no route defect in tiers at the full width
  without trunks, and no crossing and five route defects with them
- **THEN** its plate is drawn in tiers without trunks

#### Scenario: Tiers both ways

- **WHEN** a view of 8 parts that declares no tiers has fewer route defects than the matrix's rule reads in tiers at
  the full width with trunks and without, and its figure with trunks draws one
- **THEN** its plate is drawn in tiers from candidates laid out with trunks as well as without, and its figure takes
  the trunk
