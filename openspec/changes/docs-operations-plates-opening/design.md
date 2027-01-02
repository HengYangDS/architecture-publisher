## Context

Before `1ac0c02c` the sentence read "a print edition with one plate per view and one interactive page that answers
its question view by view". `skills/architecture-publisher/SKILL.md` names the two media "the plates, a PDF with one
plate per view ... and the page". The operations reference's `--media` bullet still names `plates` and `page`.

## Goals / Non-Goals

Goals: one grammatical sentence naming the medium the product delivers under the name it holds. Non-goals:
touching the rest of the page.

## Decisions

- Replace "a print plates" with "the plates".

## Risks / Trade-offs

Prose only; `npm run check:docs`, `npm run check:static` and the prose test decide.
