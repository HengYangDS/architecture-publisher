# Tasks

## 1. The census

- [x] 1.1 Build the twelve published works from the publications' `dev` (`872b14dfd0a5`) with the publisher's `dev`
      (`a199b818`) under one host ticket, media `plates,page`, and read each delivered page back: its size and what
      makes it up, the overview titled with the model's claim, the index of views and parts, the address of every
      view and part, and the plate links. Done when all twelve builds exit 0 and the census records every count per
      edition.
      Met 2026-12-21: 12 of 12 exit 0, none refused; `census.txt` in `build/runtime/work/page-spine-census/`, the
      deliveries in `build/runtime/work/compositions/census-input/872b14dfd0a5/`.

## 2. The record

- [x] 2.1 Amend `docs/research/page-weight.md` with the size of each rebuilt page and what makes it up. Done when
      the page states the measurement and its table holds a row for each of the twelve deliveries.
      Met 2026-12-21: the section of 2026-12-21 holds twelve rows; the lines on repeats and on the proposal, both
      out of date, are corrected.
- [x] 2.2 Amend `docs/research/archify-page-offers.md` with what the spine draws on each page, its addresses and
      plate links, and the block types of each page, and update the rows of both pages in `docs/research/README.md`.
      Done when the page holds the spine's counts for each delivery and the index's two rows state the new
      measurement.
      Met 2026-12-21: the page holds the spine's table and the block table, twelve rows each; both index rows state
      the new measurement.
- [x] 2.3 Tick `page` in `docs/product-contract.md`, add the dated note after the note of 2026-12-20, and add the
      changelog entry. Done when the item is ticked, the note of 2026-12-21 follows the note of 2026-12-20, and
      `CHANGELOG.md`'s `[Unreleased]` says the item is finished.
      Met 2026-12-21: the item is ticked, the note of 2026-12-21 follows the note of 2026-12-20, and the changelog
      bullet stands under `[Unreleased]`.

## 3. Checks

- [x] 3.1 `npm run check:static` passes in the lane. Done when it exits 0.
      Met 2026-12-21: exit 0 in 19 s, after `mise run bootstrap` in the lane installed the locked dependencies.
- [x] 3.2 `node --test tests/evolution-queue.test.mjs` passes in the lane. Done when it reports no failure.
      Met 2026-12-21: 4 tests, 4 pass, 0 fail.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the head lands, `dev` is published to both
  Forges, and the lane is retired. No release: the contract is not shipped behaviour.
