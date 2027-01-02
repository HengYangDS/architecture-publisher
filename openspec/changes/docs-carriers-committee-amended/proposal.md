## Why

`docs/research/carriers-committee.md` records the committee's approved design of the four repository pages: two
registers for the structure, a small matrix for the opened part, release-family lanes on a date axis for the
history, changed-parts rows for the change. The owner rejected the four pages the Change `carriers-repository-pages`
built from that design (`d1189e31`) and had them refigured on 2026-12-28 by the Changes `redesign-repository-pages`
and `fit-structure-tree`, released in 0.32.0. The page carries no `Amended` note, so its short answer still reads as
the design in force.

## What Changes

- `docs/research/carriers-committee.md` gains an `Amended 2027-01-02:` note after the short answer: what the owner
  had refigured, naming `redesign-repository-pages` and `fit-structure-tree`, with the four pages as the product now
  draws them (`src/plates/whereabouts.mjs`, `opened.mjs`, `history.mjs`, `change.mjs`, the model's `history` and
  `changes` fields), and the earlier designs left as the record.

No requirement changes; `.openspec.yaml` sets `skip_specs: true`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

Changed: `docs/research/carriers-committee.md`. No source or test.

Queue: `maintenance`.
