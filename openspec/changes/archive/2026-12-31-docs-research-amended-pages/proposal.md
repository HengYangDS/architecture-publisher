## Why

A read-only audit of the research pages against the checkout found that five pages, amended or touched by the
Change `grid-every-page-style` on 2026-12-23, still describe the replaced rules and modules in the present tense:

- `docs/research/radial.md`, `docs/research/spine.md` and `docs/research/reading-above.md` each carry an
  `Amended 2026-12-23` note saying a rule left the product, followed by a paragraph that still says the rule is
  stated once and where: `RADIAL_RULE`, `SPINE_RULE`, `compositionOf` and `src/poster/compose/composition.mjs`
  no longer exist.
- `docs/research/figure-as-a-whole.md` cites the rank of the plan and of the figure in
  `src/poster/compose/rank.mjs`, removed with the ranked plan on 2026-12-23, right below the same amendment.
- `docs/research/part-notes.md` says the title block's words stand in the edition's words at
  `src/edition/words.mjs`; `src/edition/` no longer exists, and the words stand in `src/plates/words.mjs`.

## What Changes

- The three amended paragraphs read as what held until 2026-12-23, and name the constants and modules they
  cite as the ones the Change removed.
- The rank sentence in `figure-as-a-whole.md` states that its module went with the ranked plan.
- The words path in `part-notes.md` names `src/plates/words.mjs`.

No requirement changes; the pages describe the same records with the names the checkout holds.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. This corrects research prose, so `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `docs/research/radial.md`, `docs/research/spine.md`, `docs/research/reading-above.md`,
`docs/research/figure-as-a-whole.md` and `docs/research/part-notes.md`. No source or test.

Queue: `maintenance`.
