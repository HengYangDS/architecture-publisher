## Context

`docs/reference/product-contract.md` records that the portrait edition was set aside on 2026-12-13 and the booklet
left the product with the queue item `landscape-and-page`; `CHANGELOG.md` 0.28.0 records it and that 0.27.0 is the
last release that makes the booklet. `docs/research/portrait-page-form.md` carries the same `Amended 2027-01-02:`
note. `docs/research/carriers-committee.md` carries an `Amended` note in the same place after its short answer.

## Goals / Non-Goals

Goals: a reader of the committee page knows the portrait edition is no longer a carrier of the product. Non-goals:
rewriting the committee's record or its other findings.

## Decisions

- Add one `Amended 2027-01-02:` paragraph after the short answer, matching the wording of the portrait brief's note.

## Risks / Trade-offs

Prose only; `npm run check:docs`, `npm run check:static` and the prose test decide.
