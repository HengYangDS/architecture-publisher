## MODIFIED Requirements

### Requirement: Details where a plate has the room

A plate SHALL be composed for its parts' compact cards, which set no details.
A plate that sets its parts' notes SHALL set no detail on its cards. A plate
that sets no notes and whose parts state details SHALL set them all on its
cards, at whatever type step the view needs (the holder, 2026-12-08). Where no
composition holds them, its cards SHALL stay compact, as SHALL a sheet page's,
whose parts' descriptions stand in the index. A plate's record SHALL say
whether its cards set their details.

#### Scenario: A plate with room

- **WHEN** a view of six parts whose notes do not fit its plate is composed at the largest type step and holds its
  parts' details there with the same wiring
- **THEN** every card sets its part's details, and the plate's record says so

#### Scenario: A plate without notes gives up type for its details

- **WHEN** a plate sets no notes, its parts state details, and no composition holds them at the type step of its
  figure of compact cards
- **THEN** every card sets its part's details at a smaller type step, and the plate's record says so

#### Scenario: Details that would cost type or wiring

- **WHEN** a view's parts each state four long details that no composition holds in the plate's box at any type step
- **THEN** no card sets a detail, and the plate has the crossings, the route defects and the type step it has when
  its parts state nothing

#### Scenario: Details in further rows

- **WHEN** a view's figure reaches its type step only in rows layered under a narrower limit, and those rows hold its
  parts' details at that step with the same wiring, and its notes fit no place
- **THEN** every card sets its part's details

#### Scenario: Details said once

- **WHEN** a plate sets its parts' notes
- **THEN** no card sets a detail

### Requirement: A summary that neither the space above nor the head holds

Where a view that notes no part has its figure wire worse at 75 percent of the body's width than at the full width,
and the summary needs more lines in the plate's head than the head holds, the plate SHALL take whichever of the
summary above a shorter figure and the summary beside the figure at the house's share ranks first by crossings, then
route defects, then the blank gate where the plan weighs it, then type step, and SHALL be refused only where none of
them is laid out.

#### Scenario: A summary too tall to stand above

- **WHEN** a view's figure adds a route defect at 75 percent, is laid out in no composition below its summary, and its
  summary takes more lines in the plate's head than the head holds
- **THEN** its plate's figure takes 75 percent of the body's width, with the summary beside it

#### Scenario: A summary that stands above at a larger step

- **WHEN** such a view's figure below its summary has the crossings and route defects it has at 75 percent, at a
  larger type step
- **THEN** the plate sets the summary above the figure

### Requirement: A summary above a figure that leaves blank beside it

Where its author and the composition rules leave a view in tiers, it notes no part, and its figure at the house's
share misses the blank gate beside its summary, the summary SHALL stand above the figure at the full width when the
figure there passes the blank gate, misses no gate the figure beside passes, wires no worse, and is set at a larger
type step or, at the same step, with fewer crossings or as many and fewer route defects. Otherwise the summary SHALL
stay beside the figure.

#### Scenario: A figure four steps larger above its summary

- **WHEN** a view left in tiers has its figure at 75 percent of the body miss the blank gate at type step 1, and below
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
