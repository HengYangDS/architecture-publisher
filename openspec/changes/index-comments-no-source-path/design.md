## Context

`src/plates/record.mjs` builds each index paragraph from a part's kind, details, the parts it reaches and those that
reach it, and the plates that draw it, and states that no entry lists a source path. `_index` in
`src/overview/house.typ` renders those rows and no path row. The comments of both files, and the one over the
card-name link in `house.typ`, still describe the older index that linked each claimed path to the source at the pin.

## Goals / Non-Goals

Goals: the three comments match the code. Non-goals: changing any code, the index's content or the plates' output.

## Decisions

- Name `carriers`: a maintenance Change may not change a drawing source, and a queued Change must name the first
  item no unfinished item precedes. This Change serves none of the item's behaviour and changes none, as the Change
  `kerning-reader-comment` did for its comment.

## Risks / Trade-offs

Comments only; the proof still runs in full and changes no delivered byte.

Rests on: `docs/research/contents-and-index.md`.
