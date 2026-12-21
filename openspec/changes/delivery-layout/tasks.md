# Tasks

## 1. The layout in the table and the code

- [ ] 1.1 Name the files by kind in `src/delivery.json`: `images/overview.png` for the overview, `data/model.json`,
      `data/{id}.json` and `data/{id}.md` in `data/`, with `$comment` stating `data/` and dropping `{shared}`. Done
      when the table's rows name each file once and the operations reference regenerates from them.
- [ ] 1.2 Take the names from the table in `src/names.mjs`: `MODEL = DELIVERY.model`, a `DATA` directory export,
      `OVERVIEW_PAGE = "overview"`, no `{shared}` branch. Done when `imageFile(DEFAULT_WIDTH, OVERVIEW_PAGE)` is
      `images/overview.png` and `filesOf("shop")` names `data/shop.json` and `data/shop.md`.
- [ ] 1.3 Make `data/` in `src/build.mjs` before the pinned files are written, and take `imageFile` names as they
      come in `src/plates/typeset.mjs`, `src/manifest.mjs`, `src/projection.mjs` and `src/pinned/*`. Done when a
      build with the plates writes `data/model.json`, `data/<id>.json` and `data/<id>.md`.
- [ ] 1.4 Record delivery version 11 in `src/manifest.mjs`. Done when a manifest and the data state version 11 and
      the earlier versions still read by shape.

## 2. Documents and specs

- [ ] 2.1 Amend `openspec/specs/edition-delivery/spec.md`, `overview-page/spec.md`, `pinned-edition/spec.md` and
      `reader-file/spec.md` by the Change's deltas. Done when `npm run check:spec` passes.
- [ ] 2.2 Update `docs/product-contract.md` Outputs, `docs/reference/operations.md`, `docs/reference/data.md`,
      `docs/tutorial.md`, `skills/architecture-publisher/SKILL.md` and `CHANGELOG.md`. Done when no document names
      the old top-level model, data, reader file or `00-overview` as a current name.

## 3. Tests and checks

- [ ] 3.1 Update the delivery tests and fixtures for the layout and add a regression that the overview's image and
      a plate of a view named `overview` differ, and that a model named `manifest` is accepted while `model` is
      refused. Done when `node --test` passes on the delivery, overview, pinned, reader and one-source tests.
- [ ] 3.2 `npm run check:static` passes in the lane. Done when it exits 0.
- [ ] 3.3 The change has one independent review before archive; its findings are answered in code or in the design.
      Done when the review's findings are each answered.

## Workflow follow-up

- The full ETHOS proof passes on the archived head under one host ticket. Done when it reports pass.
- The change lands to `dev` and `dev` is published; the lane is retired.
- After the change lands, the contract's `delivery-layout` item is ticked with a dated note naming the Change.
