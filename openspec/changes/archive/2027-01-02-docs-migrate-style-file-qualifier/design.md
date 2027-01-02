## Context

`src/importers/model.mjs` `splitLook` returns `style: null` when no palette, page style or kind icon was stated, and
`migrateModel` then writes the model without a `style` field. `tests/model-migrate.test.mjs` holds both cases: a
version 4 model with no look of its own is written without a style file, and one with a look is written as
`style.json`, which it names. `docs/guide/how-to.md` was corrected to this by `176ea7a6`.

## Goals / Non-Goals

Goals: the reference and the Skill state the same condition as how-to.md. Non-goals: changing migrate or any test.

## Decisions

- Add the condition to both sentences: no style file when the model stated no look of its own.

## Risks / Trade-offs

Prose only; `npm run check:docs` decides the pages.
