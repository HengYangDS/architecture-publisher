# Tasks

## 1. Source

- [x] 1.1 `publishDelivery` refuses with `delivery_manifest_invalid` a manifest whose `model.id` is not an id the
      model schema accepts or is an unportable name. Done when the new case in `tests/delivery.test.mjs` passes and
      fails without the change.
      Met 2026-12-19: `tests/delivery.test.mjs` case passes; fails on the base `src/delivery.mjs`.
- [x] 1.2 The LikeC4 importer shares one id maker across views. Done when a new case in
      `tests/likec4-import.test.mjs` with two views whose sanitized ids collide passes and fails without the change.
      Met 2026-12-19: `tests/likec4-import.test.mjs` case passes; fails on the base `src/importers/likec4.mjs`.
- [x] 1.3 `scopeAt` marks every declared include or exclusion that holds a file. Done when a new case in
      `tests/sources-errors.test.mjs` with overlapping includes reports no unmatched declaration and fails without the
      change.
      Met 2026-12-19: `tests/sources-errors.test.mjs` case passes; fails on the base `src/sources/scope.mjs`.
- [x] 1.4 `tests/module-boundaries.test.mjs` states the contract it checks. Done when its test passes.
      Met 2026-12-19: `npm run check:static` passes, module-boundaries test included.

## 2. Documents

- [x] 2.1 `docs/how-to.md` names `--media plates`.
      Met 2026-12-19: `docs/how-to.md` states `--media plates`.
- [x] 2.2 `docs/reference/operations.md`, `docs/reference/model.md`, `docs/reference/compositions.md` and
      `docs/tutorial.md` state the 75:25 figure ratio and the card-details rule the plates hold.
      Met 2026-12-19: the four documents state the 75:25 ratio and the card-details rule.
- [x] 2.3 `docs/reference/configuration.md` states what `tools/release/version.mjs` writes.
      Met 2026-12-19: `docs/reference/configuration.md` names `package.json` and the lockfile root version.
- [x] 2.4 `openspec/specs/poster-composition/spec.md` states the details rule of the holder's instruction of
      2026-12-08, and a new case in `tests/plate-details.test.mjs` pins details set at a smaller type step. Done
      when `openspec validate repair-review-findings --strict` and the test pass.
      Met 2026-12-19: `openspec validate repair-review-findings --strict` valid; `tests/plate-details.test.mjs` case passes.

## 3. Record

- [x] 3.1 `CHANGELOG.md` records the fixes. Done when `mise exec -- npm run check:static` passes.
      Met 2026-12-19: `CHANGELOG.md` Unreleased has the four bullets; `npm run check:static` passes.

## Workflow follow-up

- One independent review of the whole change before its archive.
- The full ETHOS proof runs on the archived head under one host ticket, and a proposal branch's hosted run passes
  before `dev` is published.
