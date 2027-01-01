## Context

On 2026-12-05 the plates stopped stating a source path; `tests/plates-class.test.mjs` asserts that no link on the
plates reaches a file or folder at the pin, and the index's paragraphs carry the kind, the plates, the details and
the relations only. The `repository.browse` template is still validated (`model_browse_invalid`) and implied from a
GitHub or GitLab address (`src/model/normalize.mjs`), and `src/pinned/data.mjs` writes it under
`pin.repository.browse`. The model reference and the product contract still describe the older link.

## Goals / Non-Goals

Goals: the two pages agree with the plates and the data. Non-goals: changing the product, the browse template's
validation or implication, or the page's own citations at `repository.url`.

## Decisions

- Keep the paragraph's rule for declaring and implying the template and replace only its claim about the plates.
- In the contract, state that the index states no source path and that a card title links to its component's
  paragraph in the index.

## Risks / Trade-offs

Prose only; `npm run check:docs` decides the pages.
