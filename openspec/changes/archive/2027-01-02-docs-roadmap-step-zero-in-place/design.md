## Context

`tests/fixtures/evolution-queue.mjs` reads a proposal's line with the pattern ``/^Queue: `([a-z][a-z0-9-]*)`\.$/mu``
and holds `maintenance` to the five `DRAWING` roots `src/layout/`, `src/poster/`, `src/map/`, `src/overview/` and
`src/plates/`. The spec `product-identity` requires the test to refuse a maintenance Change that changes the layout,
plate, page, overview or plates source. `archpub compare` landed on 2026-11-15 (`3d5ef638`).

## Goals / Non-Goals

Goals: the Step 0 bullet itself states the rule in force; the page needs no separate note. Non-goals: changing the
rule or the test.

## Decisions

- Rewrite the first Step 0 bullet in place with the proposal line and the maintenance rule as they hold now, naming
  `tests/evolution-queue.test.mjs` and `3d5ef638`.
- Remove the `Reconciled 2027-01-01` paragraph the previous Change added.

## Risks / Trade-offs

Prose only; `npm run check:docs` decides the page.
