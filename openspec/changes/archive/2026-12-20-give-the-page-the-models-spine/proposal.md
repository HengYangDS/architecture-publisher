## Why

The queue item `page` asks that the page in a browser share the work's question and claim, its terms, its pin and the
plates' numbers with the editions; give each view and part a stable address; be checked against the model for them;
and open with an overview drawn from the model's statement, titled with the model's question. Today a generated page
is titled with the model's question and opens with its summary, but it carries none of the overview the model
states (the plates draw it; the page does not) and no address for a part; a guide page is the author's draft alone,
with the author's own title and no pin; and nothing checks a delivered page against the model. Measured against what
Archify offers, four of its block types are unused. The page's weight on the published works was last measured on
2026-11-21 with Archify 3.2.0.

## What Changes

- Every delivered page, generated or the work's guide, takes a spine from the model: the model's question as its
  title, the model's summary as its conclusion, the overview the model states drawn with Archify's own blocks
  (steps, facts, comparison, prose, list), and an index of every view and every part with its stable address and,
  where the plates of the same build number it, the view's plate number as a link to the view's address.
- A guide page is composed as that spine followed by the guide as its author wrote it; Archify's writing checks stay
  on the author's draft; the page's `@meta` names the model's language and pin.
- After Archify writes the page, the publisher checks the delivered bytes against the model and refuses a page that
  fails with `page_model_mismatch`.
- A research page records what Archify offers against what the published pages use and what this Change takes up;
  the weight of the published pages is measured again with Archify 3.3.5; the contract, reference and changelog say
  so.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `interactive-map`: the page's title, conclusion, overview, index and its check against the model; the guide
  composed under the spine.

## Impact

Changed: `src/map/explainer.mjs`, `src/map/guide.mjs`, `src/build.mjs`, `src/locale.mjs`, `src/refusal.json`,
`docs/reference/terms.md`, `docs/reference/refusals.md`, `docs/reference/guide.md`, `docs/reference/operations.md`,
`docs/product-contract.md`, `docs/research/page-weight.md`, `docs/research/README.md`, `CHANGELOG.md` and the page
tests. Added: `src/map/page-spine.mjs`, `docs/research/archify-page-offers.md`,
`openspec/changes/give-the-page-the-models-spine/specs/interactive-map/spec.md`. No vendored Archify file changes.

Queue: `page`.
