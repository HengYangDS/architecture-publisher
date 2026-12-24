# Tasks

## 1. Shared bus label

- [x] 1.1 Place a fan bus's shared label on the stretch every relation of the bus travels: in
      `src/layout/channel-solver/options.mjs` give a labelled fan bus only its `source` or `target` crossing, whose
      jog stands in a band beside the leaves and whose label stands on the hub stem after every branch has joined.
      Done when a view with two relations sharing a label and a hub lays out with that label's box wholly on the
      hub stem's stretch, after the farthest-leaf vertical, and no bus label overlaps a branch's own vertical.
- [x] 1.2 Check the sample work's change view and overview view: the label of every shared bus lies after its
      farthest join, and every relation in the figure has its words once. Done when a test over a fixture of the
      two observed shapes (`tests/layout-trunk.test.mjs` or a new test) asserts the label's x is on the hub stem's
      shared stretch and no relation of a bus is wordless.

## 2. Edge room

- [x] 2.1 Make a grid figure's field its region: `src/poster/compose/structure.mjs` (`columnsIn`) sets the field to
      the region and keeps `hang` as the cards' inset; `src/poster/compose/grid.mjs` reports the figure at the
      region's box; `src/house.mjs` (`plateFrame`) places the field at the region's top-left without subtracting
      `hang`. Done when every shape, label and boundary of a grid figure lies inside the region's box and no figure
      hangs past its plate's body.
- [x] 2.2 Give the page diagrams a pad inside the viewBox: `src/map/archify.mjs` shifts each component's position
      and the viewBox by a pad on every side. Done when every node and every routed path of a page diagram keeps
      the pad from the viewBox edge.
- [x] 2.3 Update the tests that read the old hang placement and the page diagram viewBox; add a regression for each
      of 2.1 and 2.2. Done when `tests/plate-grid.test.mjs`, the diagram tests and the new ones pass.

## 3. Words, specs, documents

- [x] 3.1 State how a relation's description is written in the model reference (`docs/reference/model.md`) and
      how the figure places it in `docs/reference/compositions.md`. Done when the reference states the direction,
      brevity, no full stop and the shared-phrase rule, and the composition reference places a shared phrase once
      after every branch has joined.
- [x] 3.2 Update the specs `grid-layout`, `poster-composition`, `interactive-map` and `architecture-model` by the
      deltas of this Change, and `CHANGELOG.md`. Done when `openspec validate` passes.
- [x] 3.3 Run `npm run check:static`, then build the sample work in Chinese and check the pages visually for edge
      room and shared labels. Done when the static check passes and the sample shows both fixed.

## 4. Acceptance

- [ ] 4.1 Run the full suite through the host queue. Done when the suite passes.
- [ ] 4.2 Obtain one independent review of the whole Change and resolve its findings. Done when the review's
      findings are resolved in code or design.
- [ ] 4.3 Archive the Change through the native ETHOS archive after a full proof of the archive commit. Done when
      the archive is recognized and the tree is clean.
