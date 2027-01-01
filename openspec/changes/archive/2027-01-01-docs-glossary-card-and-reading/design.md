## Context

The glossary defines the product's terms with the reference that owns each. `Part` and `Reading` still describe
the form of a plate before the Change `grid-every-page-style` (2026-12-23) drew every page style on one grid: a
card set its details and a count where there was room, and the reading could stand above the figure. Today the card
is its name, the strip and its kind, the details stand in the part's note beside the figure, and the reading is
that column.

## Goals / Non-Goals

Goals: the two glossary entries agree with `docs/reference/model.md` and `docs/reference/compositions.md`.
Non-goals: changing the product, the references or the research pages; other glossary entries stand.

## Decisions

- Name the card's regions as `model.md` does and say where the details stand, with the link to the model kept.
- Define the reading by the column beside the figure and the summary at the head of the notes, linking the
  compositions reference's section on the words beside the figure.

## Risks / Trade-offs

Prose only; `npm run check:docs` decides the page, and the anchor check of the docs passes.
