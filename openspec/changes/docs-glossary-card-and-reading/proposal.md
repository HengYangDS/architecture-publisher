## Why

A read-only audit of the reference pages against the checkout found two glossary entries that state forms the
plates no longer draw:

- `Part` says a card holds "its kind and count and, where the plate has room, its details". Since the Change
  `grid-every-page-style` (2026-12-23, `c8b6de5e`) a card is its part's name, the strip of the files it owns and
  its kind, and no card sets the part's details or a count; the details stand in the part's note beside the figure
  (`docs/reference/model.md`, `docs/reference/compositions.md`).
- `Reading` says what a plate sets "beside or above its figure: the view's summary and where each of its
  components lives". The reading now stands only in the column beside the figure, as the view's summary at the
  head of its parts' notes (`docs/reference/model.md`); the page states no source path (2026-12-05).

## What Changes

- `Part` states the card's three regions and that the details stand in a note beside the figure.
- `Reading` states the column beside the figure, the summary at the head of the notes, and links to the
  compositions reference's section on the words beside the figure.

No requirement changes; `.openspec.yaml` sets `skip_specs: true`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

Changed: `docs/reference/glossary.md`. No source or test.

Queue: `maintenance`.
