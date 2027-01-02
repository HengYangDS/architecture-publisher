## Context

`archpub` 0.32.0 on the path reads `examples/big-bank/model.json` (no repository) and reports two plates at the
work's 12 pt step, with the names reduced to 10.7 pt where a name is wider than a card. The page's sample was
written before the grid and type-step changes.

## Goals / Non-Goals

Goals: the sample is the report the installed command prints. Non-goals: touching other samples or the refusal
block, which is written from the command by `tools/docs/references.mjs`.

## Decisions

- Paste the current output of `archpub check examples/big-bank/model.json` into the block and update the prose
  figure to `emptyShare 0.183`.
- `tests/references-measures.test.mjs` counts the `(limit …)` mentions the document prints so a reworded report is
  missed loudly; the current report prints three, so its expected count for `command-line.md` becomes 3.

## Risks / Trade-offs

Prose and one test count; `npm run check:docs`, `npm run check:static`, the prose test and `tests/references-measures.test.mjs` decide.
