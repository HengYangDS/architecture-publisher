## Context

The queue item `delivery-layout` (see [the product contract](../../../../docs/product-contract.md), clause
`delivery-layout`) asks that a delivery be laid out by kind: the print edition, the page and the manifest at the
top; each page's image in `images/`, named by what it shows; the model, the pinned data and the reader file in
`data/`. The owner asked on 2026-11-17 that what is delivered be organised and named by a rule.

What the publisher does today (`src/delivery.json`, `src/names.mjs`, `src/build.mjs`, `src/manifest.mjs`):

- Every file stands at the top of the delivery: `model.json`, `<model id>.json` and `<model id>.md` beside the print
  edition, the page and `manifest.json`.
- The overview's image is `images/00-overview.png` (and `images/00-overview-<width>.png`), which reads as plate 00 of
  a view named `overview` beside the plates' `images/NN-<view>.png`.
- `src/delivery.json` already names each file once; `src/names.mjs` reads it, `src/projection.mjs` refuses a model id
  that would name two files alike, and `tools/docs/references/delivery.mjs` writes the operations reference's table
  from the rows. The model row is `{shared}`, resolved to `src/shared.json`'s `delivered.model` (`model.json`), the
  name the house class attaches in the plates' PDF.
- The delivery format is version 10.

The research record counts the delivery names and the ids a model may not take in
[one source](../../../../docs/research/one-source.md).

## Goals / Non-Goals

**Goals:**

- One table states the layout: `images/overview.png` and `images/overview-<width>.png` for the overview,
  `images/NN-<view>.png` for each plate, `figures/` for each plate's figure, `data/model.json`,
  `data/<model id>.json` and `data/<model id>.md` for the model, the data and the reader file, and the print
  edition, the page and the manifest at the top.
- A build makes `data/`; every writer and reader takes the names from the table.
- The overview's image and a plate of a view named `overview` never share a name.
- Only an id that would name two files alike is refused: `model`, since `data/model.json` would be both the model
  and the data of a model whose id is `model`, and `colophon`, since the plates `colophon.pdf` would be the colophon
  page an acceptance writes. `manifest` and `acceptance` are accepted.
- The manifest records version 11; the contract, references, tutorial, Skill, specs and changelog state the layout.

**Non-Goals:**

- Changing the PDF's attachment name: it stays `model.json`, a plain file name inside the PDF, which is not a path
  in the delivery.
- Changing the staged names beside the house class (`src/shared.json`'s `files`), which are not delivered.
- Rebuilding the published works: this Change is a publisher change; the delivered works are rebuilt when they are
  next published.
- Changing any model, any vendored file or the data's members.

## Decisions

**The layout is a change of `src/delivery.json`, not of the modules.** The model row's name becomes
`data/model.json` and the data and reader rows become `data/{id}.json` and `data/{id}.md`; the overview image row
becomes `images/overview.png`. The `{shared}` placeholder goes: the delivered model's path is the table's, while
`src/shared.json` keeps `delivered.model: "model.json"` as the attachment name the house class reads. `MODEL` in
`src/names.mjs` becomes `DELIVERY.model` (`data/model.json`), and a new `DATA` export gives the `data/` directory
from `DELIVERY.model.split("/")[0]`, as `IMAGES` and `FIGURES` are taken from their rows. `src/build.mjs` makes
`DATA` in the staging area before writing the pinned files.

**The overview's image is named by what it shows, not by a number.** `OVERVIEW_PAGE` becomes `overview`, so the
overview is `images/overview.png` and `images/overview-<width>.png`; a plate of a view named `overview` is
`images/01-overview.png`, numbered from 01 as every plate is. The Typst label `plate-00` and `OVERVIEW_KEY` stay as
they are: they are the plates' query key, not a delivered file name.

**The ids a model may not take follow from the table, and shrink to two.** `TAKEN` crosses the fixed names with
the id patterns: `data/model.json` fits `data/{id}.json` with the id `model`, and `colophon.pdf` still fits the
plates' `{id}.pdf` with the id `colophon`, so those two are refused. `manifest` and `acceptance` no longer collide
with any file (`data/manifest.json` is beside `manifest.json` at the top), so they are accepted. The refusal message
still names the file and the two things it would be.

**The format version is 11.** The manifest and the data state version 11; the readers keep reading earlier versions
by shape, as they read version 8 and 9 plates and the manifest of a delivery before version 10. No code reads a
delivery's version number: `archpub compare` reports the manifest as differing when its bytes differ, and the
manifest's bytes carry the version.

**The reader file's check command follows the name.** It names `MODEL`, so it becomes
`archpub check data/model.json --repo <checkout>` with no separate change.

## Risks / Trade-offs

- A reader or script that looked for `model.json` or `<id>.json` at the top of a delivery finds them under `data/`;
  the manifest names every file, and the reader file states the path of the model it is checked with.
- A model whose id is `manifest` or `acceptance` is now accepted and its data and reader file stand in `data/` beside
  `manifest.json` and `acceptance.json` at the top; no name is shared.
- The published works keep their earlier layout until they are rebuilt and published again; the publisher reads both,
  since it reads by the manifest's artifact list.

## Migration Plan

None. Rollback is the revert of this Change's commit.

## Rests on

`docs/research/one-source.md`.

## Review

One independent review before archive; its findings are answered in code or here.

The review of `f1cf7e24` found no must-fix defect and five small findings, each answered in the commit after it:

- The version sentence above claimed the comparison reads the version; it now says what the code does.
- The Impact list named `src/pinned/reader.mjs`, which the Change does not touch, and left out `src/map/page-run.mjs`,
  `src/pinned/data.schema.json` and `docs/reference/refusals.md`; it now lists the files the Change changes.
- `tests/delivery-files.test.mjs` kept a `{shared}` branch the table no longer uses; removed.
- `src/delivery.json` called the plates "its the plates"; it calls them "the plates", and the references are
  regenerated from it.
- No test built a model whose id is `acceptance`; `tests/delivery-data.test.mjs` now builds one, as it does
  `manifest`.
