# Tasks

## 1. One grid

- [x] 1.1 State the grid once in `plates.grid`, derive a region's columns and the card's width from the style's face, and
      set all six styles on it. Done when `tests/plate-grid.test.mjs` holds for every style in `src/house.json`.
- [x] 1.2 Offer rows spread to the region's sides and wires kept between the outermost cards. Done when the cost of a
      figure decides both and each structure has an id of its own.
- [x] 1.3 Set the drawing sheet on the grid: its region inside the frame's cell, its rings, its implied relations and its
      schedules on fixed columns. Done when both languages of ETHOS build as sheets.

## 2. One plan

- [x] 2.1 Set every plate's notes and summary in the column beside its figure, with the count of each part's files, and
      warn of notes left out. Done when `tests/plate-notes.test.mjs` and `tests/plate-details.test.mjs` pass.
- [x] 2.2 Draw a composition only where its author names it, in the region, on every style. Done when the matrix, the
      radial and the spine tests pass without a rule that chooses one.
- [x] 2.3 Name what sets a work's type smaller. Done when `tests/plate-seams.test.mjs` names a view, its seams and a part.
- [x] 2.4 Remove the per-plate engine with its tokens, tests and page code. Done when `npm run check:static` reports no
      dead code.
- [x] 2.5 Draw the reading page's specimen as a plate draws a card, with its note's number. Done when
      `tests/plates-reading-page.test.mjs` passes in the five languages.

## 3. Documents

- [x] 3.1 Restate the reference documents, the spec deltas and `CHANGELOG.md`. Done when `npm run check:static` passes.

## 4. Acceptance

- [x] 4.1 Build the six published works in both languages in every style and show the owner the four styles. Done when the
      owner accepts them or names what to change. Accepted 2026-12-26 14:22 on 4011ab0a: 73 built, 11 drawing refused
      (fixed columns); the owner's notes go to later Changes.
- [x] 4.2 Obtain one independent review of the whole Change and resolve its findings. Done when none is open. Review
      of 18d9bd21 returned nine findings, all resolved in 2160267a.
- [x] 4.3 Run the light suite and the heavy tests. Done when both pass on one head. Whole suite on fc879c4e: 1051
      tests, 1049 pass, 0 fail, 2 skipped.
