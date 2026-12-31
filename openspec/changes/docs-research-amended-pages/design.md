## Context

`grid-every-page-style` (commit `c8b6de5e`, 2026-12-23) drew every page style on one grid and removed the rules
that chose a matrix, a radial figure or a spine for a view that named none; a composition is drawn where the
view's author names it (`docs/reference/compositions.md`, `src/poster/compose/named.mjs`). That Change added an
`Amended 2026-12-23` note to the affected research pages but left the paragraphs under the note in the present
tense, citing `src/poster/compose/composition.mjs`, `src/poster/compose/rank.mjs`, `src/poster/compose/terms.mjs`,
`RADIAL_RULE` and `SPINE_RULE`, which no longer exist. `src/edition/words.mjs`, named by `part-notes.md`, left
with `1ac0c02c` on 2026-12-10 when the medium was named the plates; the title block's words stand in
`src/plates/words.mjs`.

## Goals / Non-Goals

Goals: each amended page reads consistently with its own amendment and names only paths the checkout holds.
Non-goals: changing any rule, record, number or date; the other research pages whose named paths were removed
earlier stay as they are for a later audit.

## Decisions

- Rewrite the paragraphs after the amendment notes into the past tense, naming what the Change removed.
- Keep every measurement, census and citation unchanged.
- Point the words reference at `src/plates/words.mjs`.

## Risks / Trade-offs

Prose only; `npm run check:docs` and the docs tests decide the pages.
