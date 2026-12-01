## 1. Notes on a plate

- [ ] 1.1 Set each noted part's note and a numbered disc on its card's corner in reading order, moved clockwise off a
      mark; done when the note, disc and one-to-one tests of `tests/plate-notes.test.mjs` pass and the file fails on
      the Change before it, where `notes.mjs` does not exist.
- [ ] 1.2 Place the notes by the declared order of places and contents, never at a smaller type step or worse wiring,
      and record each place tried; done when the order, flow, band and matrix tests of `tests/plate-notes.test.mjs`
      pass.
- [ ] 1.3 Set a note's details as a card sets them, spread in a language written without spaces; done when
      `tests/poster-spread.test.mjs`, which reads the notes, passes and fails where the notes are not spread.
- [ ] 1.4 Mark tiers by capital letters and parts by numbers on every plate in tiers; done when the letters tests of
      `tests/plate-notes.test.mjs` pass and fail where tiers are numbered or stop at Z.
- [ ] 1.5 Fail a place whose note has a line wider than its column, try no content twice, and refuse a figure of a
      smaller step; done when the length, content and refusal tests of `tests/plate-notes.test.mjs` pass and fail on
      the code before them.
- [ ] 1.6 Set a plate's details on its cards where no place holds its notes; done when the tests of
      `tests/plate-details.test.mjs` and the shared row of `tests/poster-strip.test.mjs` pass and fail where cards
      never set their details.

## 2. The title block

- [ ] 2.1 Set a title block with a locator in place of a plate's foot, in the edition's words; done when
      `tests/edition-sheet.test.mjs` passes and fails on the Change before it.
- [ ] 2.2 Typeset a plate with notes, discs and a locator, and refuse a title block wider than the body with
      `edition_title_block_too_long`; done when `tests/edition-title-block.test.mjs` passes in the heavy pre-run.

## 3. The published works

- [ ] 3.1 Plan every plate of the twelve published editions with the Change before it and with this one; done when no
      plate is set at a smaller type step or wires worse, and the plates with notes, their places and the compose
      time are recorded.

## 4. The record

- [ ] 4.1 State the rules in the compositions and operations references, the product contract and
      `docs/research/part-notes.md`; done when `npm run check:docs` passes.
- [ ] 4.2 The Changelog's entry stands under the unreleased version.
- [ ] 4.3 Every affected test, the heavy tests of the pre-run and `npm run check:static` pass.
- [ ] 4.4 Take every branch the Change adds in a light test; done when c8 over the light tests that reach the changed
      sources leaves none of the Change's lines untaken.
