## Context

`src/house.json` declares eight palettes (indigo, persimmon, soot, patina, gromwell, lavender, chestnut, kariyasu)
and `docs/reference/design.md` states the house's eight built-in palettes; the four later ones landed on 2026-12-14
(`baed087e`). `CHANGELOG.md` 0.28.0 records that the portrait booklet left the product on 2026-12-14, with 0.27.0
the last release that makes it; `product-contract.md` records the queue item `landscape-and-page`. Other research
pages whose subject left or was replaced carry an `Amended` note (`carriers-committee`, `contents-and-index`).

## Goals / Non-Goals

Goals: both pages state what the product holds now without losing their dated record. Non-goals: rewriting the
studies, touching README rows.

## Decisions

- Fix the palette sentence in place, as the roadmap Step 0 was fixed in place: a present-tense claim about the
  product names the eight palettes.
- Add one `Amended 2027-01-02:` paragraph after the opening paragraph of the brief, naming 0.28.0 and the queue item.

## Risks / Trade-offs

Prose only; `npm run check:docs`, `npm run check:static` and `tests/docs-objective-prose.test.mjs` decide.
