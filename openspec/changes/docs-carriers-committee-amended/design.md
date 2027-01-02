## Context

`openspec/changes/archive/2026-12-28-redesign-repository-pages/proposal.md` records the owner's rejection of the
pages rebuilt at `d1189e31` and the refigured pages; its `Rests on` names the committee's page. The current code
(`src/plates/whereabouts.mjs`, `opened.mjs`, `history.mjs`, `change.mjs`) draws the directory tree of boxes with part
chips, files beside relation boxes, the model's key nodes on a river, and the model's changes as cards; the model
adds `history` and `changes`. Other research pages whose rule was replaced carry an `Amended` note (`figure-language`,
`part-notes`, `reading-above`, `spine`, `radial`, `tiers-fill`, `figure-as-a-whole`).

## Goals / Non-Goals

Goals: a reader of the page knows its short answer is the committee's 2026-12-27 design and not what the product
draws. Non-goals: rewriting the committee record.

## Decisions

- Add one `Amended 2027-01-02:` paragraph after the short answer naming the refigure and the four pages as drawn now.

## Risks / Trade-offs

Prose only; `npm run check:docs` decides the page.
