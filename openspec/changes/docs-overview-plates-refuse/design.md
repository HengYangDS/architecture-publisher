## Context

`src/build.mjs` raises `overview_view_unreached` at `/views/<index>` when nothing in the model's overview names a
declared view; the plates refuse the work with it. The earlier wording "an edition refuses" became "an plates
refuse" in `1ac0c02c`.

## Goals / Non-Goals

Goals: one grammatical sentence with the subject the product has. Non-goals: touching the rest of the page.

## Decisions

- Change "an plates refuse" to "the plates refuse".

## Risks / Trade-offs

Prose only; `npm run check:docs` and `npm run check:static` decide.
