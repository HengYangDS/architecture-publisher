## Context

The plates once linked each part's paths to the source at the pin and capped them by `indexPaths` in the house. On
2026-12-05 the plates stopped stating a source path (`docs/research/part-notes.md`), and `410e2529` removed
`indexPaths`. The `edition-delivery` specification kept the older requirements of `Links to cited files`, `Index`
and `Index pages`. `docs/reference/operations.md` and `docs/reference/product-contract.md` were corrected on
2026-12-31 (`662b7dc7`); the specification is the remaining authority that still says otherwise.

## Goals / Non-Goals

Goals: the three requirements and their scenarios state what the plates do: no source path, no link to the source
at the pin. Non-goals: changing the product, the research pages or the reference documents; the terminal style's
paths list, a file list on a plate's side column, stands and keeps its requirement.

## Decisions

- Rename the first requirement to `Card titles link to the index`, since its name no longer describes its content;
  its two scenario names stay, so a reader of the earlier requirement finds them where they stood.
- Keep the `Index` text within the validator's length limit by stating the details and relations in one phrase and
  the no-path rule as the closing clause.
- Drop the `indexPaths` sentence from `Index pages` and nothing else.

## Risks / Trade-offs

Specification prose only; `npm run check:spec` and the repository's tests decide it.
