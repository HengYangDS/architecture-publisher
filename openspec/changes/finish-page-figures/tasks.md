# Tasks

## 1. The contract

- [x] 1.1 Mark `page-figures` finished in `docs/product-contract.md` and add a dated note to the queue's notes that
      names the works' commit and the check on 0.28.0. Done when the item reads `- [x] \`page-figures\`` and the
      note stands after the note of 2026-12-13.
      Met 2026-12-14: the item is ticked and the note of 2026-12-14 follows the note of 2026-12-13.

## 2. Checks

- [x] 2.1 `npm run check:static` passes in the lane. Done when it exits 0.
      Met 2026-12-14: exit 0 in 17 s.
- [x] 2.2 `node --test tests/evolution-queue.test.mjs` passes in the lane. Done when it reports no failure.
      Met 2026-12-14: 4 tests, 4 pass, 0 fail.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the head lands and `dev` is published to both
  Forges. No release: the contract is not shipped behaviour.
