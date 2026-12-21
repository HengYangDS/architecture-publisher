## Why

The queue item `delivery-layout` asks that a delivery be laid out by kind, so a reader finds each thing where its
kind says: the print edition, the page and the manifest at the top; each page's image in `images/`, named by what
it shows; the model, the pinned data and the reader file in `data/`. The owner asked on 2026-11-17 that what is
delivered be organised and named by a rule.

Today every file stands at the top of the delivery: `model.json`, `<model id>.json` and `<model id>.md` beside the
print edition and the page, and the overview's image is `images/00-overview.png`, which reads as plate 00 of a view
named `overview` beside the plates' `NN-<view>.png`. The one table `src/delivery.json` already names each file
once, so the layout is a change of that table and of the code that reads it.

## What Changes

- The delivery's files are named by kind in `src/delivery.json`: the print edition `<model id>.pdf`, the page
  `<model id>.html` and `manifest.json` at the top, with the files an acceptance writes; the overview's image
  `images/overview.png`, and `images/overview-<width>.png` at other widths, beside each plate's
  `images/NN-<view>.png`; each plate's figure in `figures/`; and the model `data/model.json`, the data
  `data/<model id>.json` and the reader file `data/<model id>.md` in `data/`.
- A build makes the `data/` directory; the reader file's check command names `data/model.json`; the plates' PDF
  still attaches the model as `model.json`, a plain file name.
- The manifest records version 11. A model whose id is `model` is refused as before, since `data/model.json` would
  be both its data and the delivered model, and so is `colophon`, since its plates `colophon.pdf` would be the
  colophon page an acceptance writes; `manifest` and `acceptance` no longer take another file's name and are
  accepted.
- The contract's Outputs paragraph, the operations and data references, the tutorial, the Skill, the specs and the
  changelog state the layout.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `edition-delivery`: the files of a delivery laid out by kind, the image names, the manifest version and the ids
  a model may take.
- `overview-page`: the overview's image named `overview.png`.
- `pinned-edition`: the model and the data in `data/`.
- `reader-file`: the reader file in `data/`.

## Impact

Changed: `src/delivery.json`, `src/names.mjs`, `src/build.mjs`, `src/map/page-run.mjs`, `src/manifest.mjs`,
`src/projection.mjs`, `src/pinned/data.schema.json`, `tools/docs/references/delivery.mjs`, `docs/product-contract.md`,
`docs/reference/operations.md`, `docs/reference/data.md`, `docs/reference/refusals.md`, `docs/tutorial.md`,
`skills/architecture-publisher/SKILL.md`, `CHANGELOG.md` and the delivery, overview, pinned and reader tests. Added:
`openspec/changes/delivery-layout/specs/`. No model, no vendored file and no delivery already published changes.

Queue: `delivery-layout`.
