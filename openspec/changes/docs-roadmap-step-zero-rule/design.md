## Context

`tests/fixtures/evolution-queue.mjs` reads a proposal's line with the pattern ``/^Queue: `([a-z][a-z0-9-]*)`\.$/mu``
and holds `maintenance` to the five `DRAWING` roots `src/layout/`, `src/poster/`, `src/map/`, `src/overview/` and
`src/plates/`. The spec `product-identity` requires a test to refuse a maintenance Change that changes the layout,
plate, page, overview or plates source. `archpub compare` is in `src/cli/run.mjs` since `3d5ef638` (2026-11-15).

## Goals / Non-Goals

Goals: the roadmap's Step 0 record agrees with the rule in force. Non-goals: changing the rule or the test, or
rewriting the Step 0 bullets.

## Decisions

- Add one `Reconciled` note after the Step 0 bullets, naming the proposal line, `3d5ef638` and the five source
  directories the test holds.

## Risks / Trade-offs

Prose only; `npm run check:docs` decides the page.
