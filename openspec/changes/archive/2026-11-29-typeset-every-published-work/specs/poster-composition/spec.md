## MODIFIED Requirements

### Requirement: Room for a view's summary

A view with a summary SHALL give up at least a fifth of the body's width: its figure SHALL take 80 percent, at the type
step that width allows, or 65 percent when that keeps its step at 80 percent. When 80 percent adds crossings or route
defects, its figure SHALL keep the full width and its summary SHALL stand above the figure or in the plate's head,
where either holds it.

#### Scenario: A wide view with a summary

- **WHEN** a view with a summary spans the whole body and keeps its wiring at
  80 percent
- **THEN** its plate's figure takes 80 percent of the body's width

## ADDED Requirements

### Requirement: A summary that neither the space above nor the head holds

Where a view's figure wires worse at 80 percent of the body's width and below its summary, and the summary needs more
lines in the plate's head than the head holds, the plate SHALL take whichever of the summary above a shorter figure and
the summary beside a figure of 80 or 65 percent ranks first by crossings, then route defects, then the blank gate
where the plan weighs it, then type step, and SHALL be refused only where none of them is laid out.

#### Scenario: A summary too tall to stand above

- **WHEN** a view's figure adds a route defect at 80 percent, is laid out in no composition below its summary, and its
  summary takes more lines in the plate's head than the head holds
- **THEN** its plate's figure takes 80 percent of the body's width, with the summary beside it

#### Scenario: A summary that stands above at a larger step

- **WHEN** such a view's figure below its summary has the crossings and route defects it has at 80 percent, at a
  larger type step
- **THEN** the plate sets the summary above the figure
