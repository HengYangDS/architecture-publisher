## Why

A read-only audit of the reference and research pages against the checkout found two statements the code does not
hold:

- `docs/reference/design-methodology.md` principle 5 says the six styles "vary paper, ink and type only" and that
  "the page's geometry" stays identical across styles. The styles also declare the region a figure stands in
  (`page.regions`, `page.body`), a frame, a foot and a title weight in `src/house.json` (`swiss`, `notebook`,
  `terminal`, `drawing`), and `docs/reference/compositions.md` says a style chooses the region, the faces and the
  look.
- `docs/research/contents-and-index.md` records the 2026-11-25 index design in which a part's paragraph lists
  paths, 24 at most with the rest counted. On 2026-12-05 the design was narrowed so that no page of the edition
  states a source path; the change landed on 2026-12-07 (`410e2529`), and an index paragraph now holds the part's
  kind, details and relations alone (`src/plates/record.mjs`, `src/overview/house.typ`).

## What Changes

- `docs/reference/design-methodology.md` states what a style chooses and what stays the same across styles: the
  question, the answer, the figure's parts, relations and encodings, and the grid stated once for all styles.
- `docs/research/contents-and-index.md` gains a `Reconciled 2027-01-01:` note that the index's paragraphs name no
  source path and the counts above stay as the record of the earlier design.

No requirement changes; `.openspec.yaml` sets `skip_specs: true`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

Changed: `docs/reference/design-methodology.md` and `docs/research/contents-and-index.md`. No source or test.

Queue: `maintenance`.
