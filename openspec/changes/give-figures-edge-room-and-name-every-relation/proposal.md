## Why

On 2026-12-25 the owner read the terminal samples and found two systemic faults in how figures are drawn. First,
components and routes hug the edge: grid-composed plates let lanes hang past the figure's region into the page
margin, so wires run beside the page frame and outside the terminal style's dotted ground, and the page diagrams
keep their outer lanes within 20 px of the SVG edge. Second, relations lose their words: when relations that share
one label join into one bus, the bus writes that label once at a point on the jog that lies before another branch
has joined, so the joining branch reads as having no description (the change view of the sample work shows it).

The owner asked for three things: figures and routes that keep clear of the edge; every relation's description
written once and where it cannot be misread (no omission, no repetition, no wrong reading, faithful, clear,
fitting); and the rule for how a relation's description is written and placed to be stated, not left to the occasion.

## What Changes

- A relation bus whose relations share one label writes that label once, on the stretch of its line that every one
  of its relations travels, after every branch has joined and before the card. A bus no longer places its shared
  label on a branch or on the jog before the last branch joins.
- The model reference and this product state how a relation's description is written: one short phrase read along
  the relation's direction, from its source to its target; relations that join into one card and say the same thing
  may share the phrase and the figure writes it once after the join; relations that say different things write
  different phrases, and each keeps its own before the join.
- Grid-composed figures (terminal, swiss and notebook) draw every card, wire, label and boundary inside the figure's
  region: the region is the figure's field, cards stand one hang inside it and lanes reach its edge no further. No
  figure hangs past its box into the page margin.
- The page diagrams add a clear pad around their drawing inside the SVG viewBox, so no node and no route sits on the
  viewBox edge.
- The specs and the reference documents state these rules; the changelog records them.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `grid-layout`: a bus with one label writes it on the shared run after every branch joins; a figure's field is its
  region and nothing is laid out beyond it.
- `poster-composition`: a grid figure draws all it covers inside its region; nothing hangs past the plate's body.
- `interactive-map`: a view diagram keeps a pad between its nodes and routes and the viewBox edge.
- `architecture-model`: a relation's description is written along its direction and is stated once per group of
  relations that share it.

## Impact

- `src/layout/channel-solver/options.mjs`, `src/poster/compose/structure.mjs`, `src/poster/compose/grid.mjs`,
  `src/house.mjs`, `src/map/archify.mjs`, `docs/reference/*`, `CHANGELOG.md`, tests.
- Every grid-composed work's figures keep their cards and wires inside the region rather than hanging `hang` past
  it; page diagrams gain a pad on every side. No model changes and no word changes in any work.

Queue: `compositions`.
