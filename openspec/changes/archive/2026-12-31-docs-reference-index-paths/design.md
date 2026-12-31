## Context

The Change that set the edition's plates in 2026-12-05 removed every source path from a page of the plates, the
index included, and `410e2529` removed `indexPaths` from `src/house.json` with the rest of the index's path
listing. `tests/plates-class.test.mjs` holds that no page states a source path, and `src/plates/record.mjs` says
no index entry lists one. The reference pages kept the older wording.

## Goals / Non-Goals

Goals: the reference's index description and the contract's finished `parts-index` item state what the product
does. Non-goals: changing the product or the specs; the edition-delivery spec still says a component's paths
past the house's `indexPaths` are counted, which is a requirement change of its own.

## Decisions

- Remove the path clause from the index paragraph and say plainly that no entry states a source path.
- Replace the link sentence with the one link that stands: the card's title to its component's paragraph.
- Reword the finished `parts-index` item in the contract without changing the item's other words.

## Risks / Trade-offs

Prose only; `npm run check:docs` and the static checks decide the pages.
