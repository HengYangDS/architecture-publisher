# Tasks

## 1. Fonts and declaration

- [x] 1.1 Add LXGW WenKai Regular and its SIL Open Font License to `renderers/house/supply/lxgw-wenkai/` and list the
      face in the supply manifest. Done when the supply check passes and the manifest names the face and weight.
- [x] 1.2 Declare `styles.notebook` in `src/house.json`: names, palette, faces, page and figure; regenerate
      `src/model/style.schema.json`. Done when the style file's schema enumerates `notebook` after `swiss` and
      `npm run check:static` passes.

## 2. Drawing

- [x] 2.1 Draw the hand-drawn figure in `src/poster/hand.mjs` and `src/poster/part.mjs`, `src/poster/lines.mjs`:
      the deterministic wobble, two passes, hand-drawn outlines, the orange hatch, the double outline and the heavy
      outline by the kind's category, the wobbled wires and arrowheads, and the labels on the paper ground. Done
      when the figure of a `notebook` plate shows them and the house's own figures are unchanged.
- [x] 2.2 Draw the notebook page in `src/overview/house.typ` and stage what it reads in `src/plates/notebook.mjs`:
      the dot grid, the highlighter-swash title, the question, the plate line, the summary's first sentence on a sticky
      note with its tape, the key at the foot of the right column, the foot line, and the refusals of what does not fit. Done when a plate of
      each sample renders with those parts.
- [x] 2.3 Resolve the notebook palette and faces in `src/model/palette.mjs` and `src/style.mjs`. Done when a model
      with `"house": "notebook"` takes the palette and LXGW WenKai.

## 3. Documents and tests

- [x] 3.1 Update the spec deltas, the reference documents and `CHANGELOG.md`; add tests for the style's declaration,
      hand-drawn strokes and page. Done when `npm run check:static` and the targeted tests pass.

## 4. The plate on a grid

- [x] 4.1 Choose a view's rows and columns without its words in `src/poster/compose/structure.mjs`, and draw a work's figures
      on one grid in `src/poster/compose/grid.mjs`, for `notebook` and `swiss`. Done when `tests/plate-grid.test.mjs` finds
      the same places in any words, one step, one card and every figure on its region's sides.
- [x] 4.2 Derive both pages' edges from `page.regions` and work the figure's frame out in one place. Done when the record,
      the data and the page read one frame.
- [x] 4.3 Draw both pages' keys from the figure's own pen in `src/poster/key.mjs`, and the hub's lines on every build. Done
      when a key samples exactly the marks its figure draws.
- [x] 4.4 Restate the design, the spec deltas, the reference documents and `CHANGELOG.md`. Done when
      `npm run check:static` passes.

## 5. Samples and acceptance

- [ ] 5.1 Build ETHOS and architecture-publisher in both languages in `notebook` and `swiss` and show the owner the pages.
      Done when the owner accepts them or names what to change.
- [ ] 5.2 Obtain one independent review of the whole Change and resolve its findings. Done when none is open.
