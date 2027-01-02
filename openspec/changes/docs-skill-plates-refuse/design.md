## Context

`src/build.mjs` raises `overview_view_unreached` at `/views/<index>` when nothing in the model's overview names a
declared view; the build refuses the work with it. `docs/reference/overview.md` states the same in "the plates
refuse with `overview_view_unreached` a view that nothing on it names."

## Goals / Non-Goals

Goals: one grammatical clause with the plural subject the medium now has. Non-goals: touching the rest of the Skill.

## Decisions

- Change "refuses" to "refuse".

## Risks / Trade-offs

Prose only; `npm run check:docs`, `npm run check:static` and the prose test decide.
