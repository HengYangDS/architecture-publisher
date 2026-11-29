## MODIFIED Requirements

### Requirement: Room for a view's summary

A view with a summary SHALL give up at least a fifth of the body's width: its figure SHALL take 80 percent, at the type
step that width allows, or 65 percent when that keeps its step at 80 percent, except where its summary stands above a
figure that leaves blank beside it. When 80 percent adds crossings or route defects, its figure SHALL keep the full width
and its summary SHALL stand above the figure or in the plate's head, where either holds it.

#### Scenario: A wide view with a summary

- **WHEN** a view with a summary spans the whole body and keeps its wiring at
  80 percent
- **THEN** its plate's figure takes 80 percent of the body's width

## ADDED Requirements

### Requirement: A summary above a figure that leaves blank beside it

Where its author and the composition rules leave a view in tiers and its figure of 80 or 65 percent misses the blank
gate beside its summary, the summary SHALL stand above the figure at the full width when the figure there passes the
blank gate, misses no gate the figure beside passes, wires no worse, and is set at a larger type step or, at the same
step, with fewer crossings or as many and fewer route defects. Otherwise the summary SHALL stay beside the figure.

#### Scenario: A figure four steps larger above its summary

- **WHEN** a view left in tiers has its figure at 80 percent of the body miss the blank gate at type step 1, and below
  its summary at the full width pass every gate at step 4 with no more crossings, then no more route defects
- **THEN** its plate sets the summary above the figure, which takes the full width, and lists no part's files beside
  it

#### Scenario: A figure that would only move its blank

- **WHEN** a view's figure beside its summary misses the blank gate, and below it passes the gate at the same type step
  with the same crossings and route defects
- **THEN** its plate keeps the summary beside the figure

#### Scenario: A view its author draws in another composition

- **WHEN** a view whose author names a radial figure would, in tiers, leave blank beside its summary and set a larger
  figure below it
- **THEN** its plate keeps the summary beside the figure, in the box its figure in tiers takes there
