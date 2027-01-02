## Context

`src/style.mjs` `paletteStyle` sets `const declared = declaredStyle(name)` and resolves the palette as
`resolvePalette(model.palette ?? declared.palette ?? null)`. `src/house.json` gives `drawing`, `monograph`,
`swiss`, `notebook` and `terminal` a `palette` and `register` none; `resolvePalette(null)` returns the schema's
default, `indigo`. `tests/style.test.mjs` asserts a `swiss` model with no palette draws on white paper with the
swiss greys.

## Goals / Non-Goals

Goals: both pages agree with that rule. Non-goals: changing the schema default or any source.

## Decisions

- Reword each sentence to say a file naming no palette takes its page style's palette, and that `register`, the
  house's first style, is the one that draws in `indigo`.

## Risks / Trade-offs

Prose only; `npm run check:docs` decides the pages.
