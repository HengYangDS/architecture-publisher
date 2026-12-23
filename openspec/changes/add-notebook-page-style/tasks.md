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

## 4. Samples and acceptance

- [x] 4.1 Build two works (ETHOS and architecture-publisher, en and zh) in `notebook` in a scratch checkout and
      show the owner the pages beside the prototype. Done when the owner accepts the style or names what to change.
