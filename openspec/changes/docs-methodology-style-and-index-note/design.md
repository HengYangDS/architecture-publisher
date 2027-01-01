## Context

`src/house.json` declares for each style `page` tokens beyond paper, ink and type: `regions` and `titleWeight` for
`swiss`, `notebook` and `terminal`, a `frame`, `sheet` and `foot` for `drawing`, `foot` and `titleWeight` for
`swiss`, `notebook` and `terminal`, and `overview` for `terminal`. The spec requires a drawing sheet, a Swiss page
and a notebook page, each with its own layout. What holds across styles is the figure: `plates.grid` is stated once
for all styles, and the spec requires that a card's row and column follow from the view's parts and relations, the
page's region and the type step, in every page style, and never from a name or a label.

`src/plates/record.mjs` builds each index paragraph from the part's kind, its details, the relations that reach it
and it reaches, and the plates that draw it; its comment cites the holder's 2026-12-05 decision that no entry lists
a source path. `src/overview/house.typ` sets that paragraph and states that no entry states a source path.

## Goals / Non-Goals

Goals: the reference page and the research record agree with the checkout. Non-goals: changing the styles, the
index renderer or the research page's earlier record.

## Decisions

- Rewrite principle 5 to name what a style chooses (region, faces, paper, ink, look) and what stays the same (the
  question, the answer, the figure's parts, relations and encodings, the grid's rule).
- Add one `Reconciled` note to the research page, naming the 2026-12-05 decision and `410e2529`; the sample and
  its counts stay as the record of the earlier design, as `docs/research/part-notes.md` keeps its own earlier
  census.

## Risks / Trade-offs

Prose only; `npm run check:docs` decides the pages.
