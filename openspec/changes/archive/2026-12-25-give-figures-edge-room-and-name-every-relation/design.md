# Design

## Context

Rests on: `docs/research/layout-and-routing.md`, `docs/reference/lines.md`, `src/layout/channel-solver/options.mjs`,
`src/poster/compose/structure.mjs`, `src/house.mjs`, `src/map/archify.mjs`.

Relations of a view are laid out as wires on a grid (`src/layout`). Adjacent-row relations that share a hub, the
other end's row and their label, details and status form one bus (`src/layout/placement.mjs`, `classifyRelations`);
a bus draws both branches, one jog and one arrow into the hub, and one label for the whole bus
(`src/layout/channels.mjs`, `channelGeometry`). The channel solver offers each bus two kinds of crossing
(`src/layout/channel-solver/options.mjs`): a `bar`, whose jog and label stand on one label row between the bands, and
a `source` or `target`, whose jog stands in a band beside the leaves and whose label stands on the hub's stem.

Grid-composed figures (`terminal`, `swiss`, `notebook`) lay out in a field that reaches `hang` past the region on
each side (`src/poster/compose/structure.mjs`, `columnsIn`), and the plate frame places the field `hang` past the
body (`src/house.mjs`, `plateFrame`), so lanes run into the page margin.

The page diagrams take their positions and viewBox from `diagramDocument` (`src/map/archify.mjs`): a `MARGIN` of 40
px inside the width and a viewBox equal to that width and the layout's height plus the margin and legend band, so a
lane that Archify routes outside the cards comes within 20 px of the viewBox edge.

## Goals / Non-Goals

Goals:

- A bus with one shared label writes it once, where every relation of the bus travels: after all branches have
  joined, before the hub card. No relation of the bus is left wordless and no label is written twice.
- A grid figure keeps every thing it draws inside its region; lanes no longer reach past the body into the page
  margin.
- A page diagram keeps a clear pad between its drawing and its viewBox edge.
- How a relation's description is written is stated in the model reference, and how the figure places it in the
  specs; the two together are checked by tests.

Non-Goals:

- No change to any work's model, relation wording or labels.
- No new composition, style or route type; no change to how crossings arch or joints dot.
- Archify's vendored source is not modified; the pad is applied at the publisher's Archify seam.

## Decisions

### 1. A shared bus label stands on the stretch of line every relation of the bus travels

A fan bus (a bus whose relations share one label and details, with no trunk branches) has only one path stretch
that every one of its relations travels: the hub's stem, from the jog to the hub card. In the `bar` crossing the jog
and the label stand on the same label row, so the text straddles the jog and sits on the branch of the leaf nearest
the hub before the far leaf has joined; the sample's change view shows the words over the 仓库治理 branch while
仓库变更与发布 joins further along the jog. In the `source` and `target` crossings the jog stands in a band beside
the leaves and the label stands on the hub stem, below or above it, where every leaf's line travels together.

Decision: a fan bus is given only its `source` or `target` crossing; the `bar` crossings are dropped. The solver
still weighs the two and clears the label of other wires, cards and the boundary's edges.

Alternatives: per-branch labels on every leaf would write the same phrase twice (repetition and more ink); a label
on the jog only at the hub's x still straddles the join; a new geometry for a label row below the jog would
duplicate the `source`/`target` crossing already solved. The chosen crossing is the one the solver already has.

### 2. Relation descriptions are written by the author, placed by the figure

The model owns the words: each relation carries a short phrase read in its direction, from its source to its target,
one statement about that relation, without a closing full stop and without repeating the target card's own name.
Relations that join into one card and state the same thing may write the same phrase the figure writes once, after
the join. Relations that state different things write different phrases; a trunk then sets each on its own branch
before the join. The figure never rewords or drops a description: a description that does not fit is a layout
refusal, not a figure without words.

### 3. A grid figure's field is its region

`columnsIn` gives the figure a field equal to its region. `hang` (one lane and one row pad) stays the inset at
which cards stand inside the region, so lanes and the boundary's edge reach the region's edge and no further.
`plateFrame` places the field at the region's top-left without subtracting `hang`. The terminal page's dotted
ground and its frame lie outside the region, so the page keeps its own breathing margin around the figure.

Alternative: state a pad per style; rejected because the region is already the page's declared body, and the
styles' own frames and grounds carry their margin.

### 4. The page diagram pad is applied at the Archify seam

`diagramDocument` shifts every component position and the viewBox by `PAD` on each side (`PAD` some 16 px), leaving
Archify's routing space unchanged and widening the canvas by the same pad. The vendored Archify is untouched.

## Risks / Trade-offs

- Figures get taller by one band where a fan bus now crosses in a band rather than on a label row; a view tight in
  its field may take a smaller type step or wrap. The plate grid chooses its step across the work; tests and a
  sample build will show.
- Halving the hang outside the region narrows the lanes' room by `hang` on each side; the layout's content width is
  unchanged (the region keeps its old width), so existing card widths and columns stay.
- The page diagrams grow by two pads in each direction; their aspect ratio changes slightly, which the diagram
  choice weighs.
- The publisher's grid layout plate no longer takes a ranked layout: its ranked plan weighs the same composition as
  its bare plan, so it publishes the bare layout and records its `emptyShare` miss (0.149); the gate is recorded, not
  refused, and no card or word is lost. The eight-part plate of `tests/plate-outline.test.mjs` likewise keeps its
  cards compact at step 4, its notes carrying every detail beside the figure.
- A fan bus whose hub stem label cannot clear a channel edge now has no `bar` fallback: a hub near a boundary edge
  with a wide label could refuse the layout where a bar fit. No fixture or sample shows such a view.
