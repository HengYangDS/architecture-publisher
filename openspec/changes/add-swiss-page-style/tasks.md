# Tasks

## 1. Fonts and declaration

- [x] 1.1 Add Work Sans Regular and Bold with its OFL licence to `renderers/house/supply/work-sans/` and list them in
      the supply manifest. Done when the supply check passes and the manifest names both weights.
- [x] 1.2 Declare `styles.swiss` in `src/house.json`: names, palette (accent from `seal.cinnabar`), faces, page and
      figure; regenerate `src/model/style.schema.json`. Done when the style file's schema enumerates `swiss` after
      `signature` and `npm run check:static` passes.

## 2. Drawing

- [x] 2.1 Resolve the palette accent that names `seal.cinnabar` and the swiss faces in `src/model/palette.mjs` and
      `src/style.mjs`. Done when a model with `"house": "swiss"` takes the palette and the faces.
- [x] 2.2 Draw the swiss page in `src/overview/house.typ` and stage what it reads in `src/poster/compose/plates.mjs`:
      the top rule and twelve column ticks, the title block and the three counts, the numbered statements, the
      colour-block key with counts, and the rule and line of facts in the foot. Done when a plate of each sample
      renders with those parts.
- [x] 2.3 Draw the swiss figure: flat fills by kind with the contrasting name ink, radius zero, no bar or icon, the
      black wires at the relation weight and the accent at the heavier weight for emphasised relations. Done when
      the samples' figures show them and the existing style tests pass for the other styles.

## 3. Documents and tests

- [x] 3.1 Update the spec deltas, the reference documents and `CHANGELOG.md`; add tests for the style's declaration,
      palette, page and figure. Done when `npm run check:static` and the targeted tests pass.

## 4. Samples and acceptance

- [x] 4.1 Build two works (ETHOS and architecture-publisher, en and zh) in `swiss` in a scratch checkout and show
      the owner the pages beside the prototype. Done when the owner accepts the style or names what to change.
