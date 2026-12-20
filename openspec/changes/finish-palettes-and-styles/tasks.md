# Tasks

## 1. The census

- [x] 1.1 Build the twelve published works from the publications' `dev` with the publisher's `dev` under one host
      ticket, media `plates,page`, and sum each manifest's `plates.pages[]`. Done when all twelve builds exit 0 and
      the census records, per edition, the style and palette it is set in, its plates and the gates they miss.
      Met 2026-12-20: 12 of 12 exit 0; `census.json` in `build/runtime/work/palettes-and-styles-acceptance/`.

## 2. The record

- [x] 2.1 Write `docs/research/palettes-and-styles.md` (question, short answer, what was measured, the clauses and
      what holds each, not established, record) and list it in `docs/research/README.md`. Done when the page stands
      and the index's table holds its row.
      Met 2026-12-20: the page stands; `README.md` lists its row.
- [x] 2.2 Tick `palettes-and-styles` in `docs/product-contract.md`, add the dated note after the note of 2026-12-14,
      and add the changelog entry. Done when the item is ticked, the note of 2026-12-20 follows the note of
      2026-12-14, and `CHANGELOG.md`'s `[Unreleased]` says the item is finished.
      Met 2026-12-20: the item is ticked, the note of 2026-12-20 follows the note of 2026-12-14, and the
      changelog entry stands under `[Unreleased]`.

## 3. Checks

- [x] 3.1 `npm run check:static` passes in the lane. Done when it exits 0.
      Met 2026-12-20: exit 0 in 16 s.
- [x] 3.2 `node --test tests/evolution-queue.test.mjs` passes in the lane. Done when it reports no failure.
      Met 2026-12-20: 4 tests, 4 pass, 0 fail.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the head lands and `dev` is published to both
  Forges. No release: the contract is not shipped behaviour.
