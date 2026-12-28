## Why

The owner read the four repository pages rebuilt at `d1189e31` and rejected them: they are registers with counts and
byte totals rather than figures that tell the architecture story. He set the questions the four pages must answer:
the structure shows where parts live in the repository's directory tree; the opened part shows its files against the
relations that cite them; the history shows the key milestones the author names, with the core change of each; the
change between two pins shows why each change happened and what it changed. He asked for the designs as sample
figures, aligned them over several rounds, and then said 「正式开工」.

## What Changes

- The repository's structure page draws the repository as nested directory boxes, a box a directory, holding the
  parts that own files anywhere in its subtree as name chips; no bytes or file counts are drawn.
- The opened part page draws its files grouped by directory (the file name alone) beside the relations that cite
  them, a box each naming the other part and the relation's label, with a line from the relation to each file it
  cites; no bytes, age bands or dots remain.
- The history page draws the author's key nodes along one serpentine river of three level reaches joined by two
  symmetric semicircular turns, each node with its name as the author wrote it, a date read from its release tag
  and the author's sentence on its core change; a model that states no key nodes has no history page. The model
  gains an optional top-level `history` field: a list of `{ name, release, change }`.
- The change page draws a card for each change the author states, in the order stated: the change's name, its
  title, why it happened, what changed and the parts it touched; a model that states no changes has no change page.
  The model gains an optional top-level `changes` field: a list of `{ name, title, why, what, parts? }`.
- The released release list, the stable/continuation paging and the matrix gate of the old page designs are
  retired with their requirements; the carrier rules they shared lose their unused thresholds.

**BREAKING**: the model format gains two optional top-level fields (no version change: an unknown field was refused
before, and both are optional); the history and change pages appear only when the model states them; the delivered
pages of every work rebuilt from this change differ in content and page count.

Out of scope: changing the published works' models (a separate repository), the other styles' carrier foot and
sheet block, and the page's interactive guide.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

`edition-delivery`: the repository's structure page, an important part opened, the history in time page and the
change between two pins page, with their rows, columns, fit and legends.

## Impact

`src/model/schema.json`, `src/model/load.mjs`, `src/model/normalize.mjs`, `src/plates/whereabouts.mjs`,
`src/plates/opened.mjs`, `src/plates/history.mjs`, `src/plates/change.mjs`, `src/plates/*-words.mjs`,
`src/plates/carrier-rules.mjs`, `src/plates/record.mjs`, `src/sources/history.mjs`, `src/sources/change.mjs`,
`src/overview/house.typ`, `docs/reference/model.md`, their tests under `tests/`, `CHANGELOG.md`, and the
`edition-delivery` specification.

Queue: `carriers`.

Rests on: `docs/research/carriers-committee-2026-12-27.md`, whose committee set the repository section the owner
then refigured.
