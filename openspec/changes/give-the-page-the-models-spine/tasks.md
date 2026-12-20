# Tasks

## 1. The research record

- [x] 1.1 Write `docs/research/archify-page-offers.md`: the question, the census of Archify 3.3.5's block types on
      the twelve published pages, what each unused type serves, what this Change takes up, and what is not
      established; list it in `docs/research/README.md`. Done when the page stands, its rows are read from the
      delivered pages, and the index table lists it.
- [x] 1.2 Amend `docs/research/page-weight.md` with the 2026-12-20 measurement of the twelve published pages under
      Archify 3.3.5 (bytes, dependencies, distinct dependency contents). Done when the dated section stands and its
      figures are the measurement's.

## 2. The spine

- [x] 2.1 Add `src/map/page-spine.mjs`: the overview panels and index panel drawn from the model, the spine's ids,
      the composed guide draft and `checkPageModel`; move `text`, `quoted` and `plain` there. Done when the module
      exports these and `explainer.mjs` imports the helpers.
- [x] 2.2 Add the page words (`view`, `index`, `plate`, `plates`, `kind`, `after`, `at`) to `src/locale.mjs` in every
      locale, and their rows to `docs/reference/terms.md`. Done when `tests/terms.test.mjs` passes.
- [x] 2.3 Draw the spine in `explainerDraft` (overview when stated, index) and pass the plate numbers from
      `composePlates` in `src/build.mjs` before the page starts. Done when a generated page of a model with an
      overview carries `{#overview}`, `{#index}`, `{#part-<id>}` and the plate links, and one without an overview
      carries the index alone.
- [x] 2.4 Compose guide pages under the spine in `src/map/guide.mjs`: the author's draft validated as written at the
      quality's writing level, the composed page delivered with writing off, the model's pin in `@meta`. Done when
      the guide tests pass and a guide page is titled with the model's question.
- [x] 2.5 Check the delivered bytes against the model in `holdDelivery`, refusing with `page_model_mismatch`
      (registered in `src/refusal.json` and `docs/reference/refusals.md`). Done when a page that fails a check is
      refused with the failed checks named.
- [x] 2.6 Update `docs/reference/guide.md`, `docs/reference/operations.md`, `CHANGELOG.md` and the contract's
      Outputs paragraph for the composed page. Done when they describe the spine and the guide's composition.

## 3. Tests and checks

- [x] 3.1 Update `tests/map-explainer.test.mjs`, `tests/guide.test.mjs` and `tests/fixtures/guide-work.mjs` for the
      spine and add `tests/page-spine.test.mjs` for the overview, index, plate links, guide composition and
      `page_model_mismatch`. Done when `node --test` passes on the page tests.
- [x] 3.2 `npm run check:static` passes in the lane. Done when it exits 0.
- [ ] 3.3 The change has one independent review before archive; its findings are answered in code or in the design.
      Done when the review's findings are each answered.
- [ ] 3.4 The full ETHOS proof passes on the archived head under one host ticket. Done when it reports pass.

## 4. The published works and the contract

- [ ] 4.1 After the Change lands, rebuild the twelve published works with the new `dev` under one host ticket and
      record the census of each delivered page (size, overview, index, addresses, plate links) in
      `docs/research/page-weight.md` and `docs/research/archify-page-offers.md`. Done when all twelve builds exit 0
      and the pages show the spine.
- [ ] 4.2 Tick `page` in `docs/product-contract.md` with a dated note in a docs-only Change after the build is
      measured. Done when the item is ticked and the note names the Change and the measurement.

## Workflow follow-up

- The change lands to `dev` and `dev` is published; the lane is retired. No release: the contract is not shipped
  behaviour.
