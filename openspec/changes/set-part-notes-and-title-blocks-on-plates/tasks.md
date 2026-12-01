## 1. Notes on a plate

- [x] 1.1 Set each noted part's note and a numbered disc on its card's corner in reading order, moved clockwise off a
      mark; done when the note, disc and one-to-one tests of `tests/plate-notes.test.mjs` pass and the file fails on
      the Change before it, where `notes.mjs` does not exist. `tests/plate-notes.test.mjs` passes; on the Change before it the file fails to load, `notes.mjs` absent (`part-notes-20261130/run/red-notes`, 2026-11-30), and its record of moved and touching discs fails where the record leaves them out (`run/red-review-discs`, 2026-12-01).
- [x] 1.2 Place the notes by the declared order of places and contents, never at a smaller type step or worse wiring,
      and record each place tried; done when the order, flow, band and matrix tests of `tests/plate-notes.test.mjs`
      pass. The order, flow, band and matrix tests of `tests/plate-notes.test.mjs` pass.
- [x] 1.3 Set a note's details as a card sets them, spread in a language written without spaces; done when
      `tests/poster-spread.test.mjs`, which reads the notes, passes and fails where the notes are not spread. `tests/poster-spread.test.mjs` passes on the notes and the cards; four of its tests fail where the notes are not spread (`run/red-letters`, 2026-12-01), and its card test where a plate's runs drop their measure (`run/red-review-cardspread`).
- [x] 1.4 Mark tiers by capital letters and parts by numbers on every plate in tiers; done when the letters tests of
      `tests/plate-notes.test.mjs` pass and fail where tiers are numbered or stop at Z. The letters tests of `tests/plate-notes.test.mjs` pass; they fail where tiers are numbered (`run/red-letters`) or stop at Z (`run/red-review-m3`).
- [x] 1.5 Fail a place whose note has a line wider than its column, try no content twice, and refuse a figure of a
      smaller step; done when the length, content and refusal tests of `tests/plate-notes.test.mjs` pass and fail on
      the code before them. The length, content and refusal tests of `tests/plate-notes.test.mjs` pass; they fail on the code before them (`run/red-review-rules`, 2026-12-01).
- [x] 1.6 Set a plate's details on its cards where no place holds its notes; done when the tests of
      `tests/plate-details.test.mjs` and the shared row of `tests/poster-strip.test.mjs` pass and fail where cards
      never set their details. The tests of `tests/plate-details.test.mjs` and the shared row of `tests/poster-strip.test.mjs` pass; they fail where cards never set their details (`run/red-review-m1`); on the rebase onto dev 0fc6d9db the further-rows test of `tests/plate-outline.test.mjs` is restated to the notes, the record's `before` saying that its cards set their details without them (2026-12-01).

## 2. The title block

- [x] 2.1 Set a title block with a locator in place of a plate's foot, in the edition's words; done when
      `tests/edition-sheet.test.mjs` passes and fails on the Change before it. `tests/edition-sheet.test.mjs` passes; its three tests fail on the Change before it (`run/red-notes`).
- [x] 2.2 Typeset a plate with notes, discs and a locator, and refuse a title block wider than the body with
      `edition_title_block_too_long`; done when `tests/edition-title-block.test.mjs` passes in the heavy pre-run. `tests/edition-title-block.test.mjs` passes in the heavy pre-run (`run/heavy-pre/summary.txt`).

## 3. The published works

- [x] 3.1 Plan every plate of the twelve published editions with the Change before it and with this one; done when no
      plate is set at a smaller type step or wires worse, and the plates with notes, their places and the compose
      time are recorded. Of the 82 plates 29 take notes, 24 beside the figure and 5 under it; none is set at a smaller type step or wires worse, and the plates without notes draw as before but for the tier letters of the publisher's two overviews; planning 1.15 times the CPU time of the Change before it, on dev 0fc6d9db (`run/rebase/run/c82/summary.txt`, 2026-12-01); on the earlier base, after the review's rules every plate chose and drew the same (`run/c82R/summary.txt`).

## 4. The record

- [x] 4.1 State the rules in the compositions and operations references, the product contract and
      `docs/research/part-notes.md`; done when `npm run check:docs` passes. `npm run check:docs` passes with the compositions and operations references, the product contract and `docs/research/part-notes.md`.
- [x] 4.2 The Changelog's entry stands under the unreleased version. The Changelog's entry stands under the unreleased version.
- [x] 4.3 Every affected test, the heavy tests of the pre-run and `npm run check:static` pass. Every affected test, the heavy tests of the pre-run and `npm run check:static` pass.
- [x] 4.4 Take every branch the Change adds in a light test; done when c8 over the light tests that reach the changed
      sources leaves none of the Change's lines untaken. c8 over the 86 light tests that reach the eight changed sources, on dev 0fc6d9db, takes every branch on the Change's lines but the index's count of further paths (`run/c8-rebase`), which the test of it added to `tests/edition-sheet.test.mjs` takes (`run/c8-sheet`); the files that start Typst are heavy since the keeper's ruling of 2026-12-01 and run in the heavy pre-run.
