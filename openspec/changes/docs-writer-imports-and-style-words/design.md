## Context

`tools/docs/references/measures.mjs` imports five modules of the tree through `exported()`: `src/names.mjs`
(`TAKEN`), `src/facts/ages.mjs` (`BANDS`), `tests/fixtures/line-tables.mjs` (`WIDTHS`),
`src/poster/compose/gates.mjs` (`GATES`) and `src/poster/balance.mjs` (`HOLE`); the strip's drawn length is read from
`plates.grid.strip` of `src/house.json`. `src/poster/compose/plates.mjs` sets `ownColumns` when the style's page has
`side` or `sheet`; after `src/house.mjs` lays out the regions that holds for `swiss`, `notebook`, `terminal` and
`drawing`.

## Goals / Non-Goals

Goals: the two reference pages and the research record agree with the checkout. Non-goals: changing the writer, the
styles or the strip module.

## Decisions

- Name the five imported modules and drop the strip's length from the imported list.
- Add `terminal` to the styles whose page sets its own words.
- Add one `Reconciled` note to the research record, naming both commits.

## Risks / Trade-offs

Prose only; `npm run check:docs` decides the pages.
