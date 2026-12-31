## Why

A read-only audit of the research pages against the checkout found that seven pages, amended or touched by later
Changes, still state replaced rules in the present tense or name paths the checkout no longer holds:

- `docs/research/build-and-suite-time.md` and `docs/research/channel-search-cost.md` name the measured test file
  `tests/edition-plates.test.mjs`, renamed `tests/plates-pages.test.mjs` on 2026-12-10 (`1ac0c02c`).
- `docs/research/edition-map.md`'s clause table names `tests/edition-contents.test.mjs` and
  `tests/edition-index.test.mjs`, renamed `tests/plates-contents.test.mjs` and `tests/plates-index.test.mjs` on
  2026-12-10, and `tests/plate-answer.test.mjs`, removed on 2026-12-23 (`c8b6de5e`).
- `docs/research/layout-and-routing.md` cites `tests/drawing-sheet-rules.test.mjs` and `tests/columns-two-hubs.test.mjs`
  as live tests; both were removed on 2026-12-23, and the page has no amendment saying so. Its Archify reading names
  `renderers/architecture/`, which is in the installed skill, not this repository.
- `docs/research/figure-language.md` states the removed rule that chose a composition from the view's shape, and
  cites `src/poster/compose/composition.mjs`, `terms.mjs`, `rank.mjs` and three deleted tests, with no amendment.
- `docs/research/tiers-fill.md` says the share rule and the terms stand in `src/layout/fill.mjs` and
  `src/poster/compose/terms.mjs`, removed on 2026-12-01 and 2026-12-23.
- `docs/research/part-notes.md` states the replaced rule that the figure beside the notes may give up type and one
  wiring defect (`wiresWithin` in `src/poster/compose/rank.mjs`, `WIRING_SLACK` in `notes.mjs`), both removed on
  2026-12-23.

The class recurs because nothing checks that a path a document names in inline code exists in the checkout.

## What Changes

- A new check, `tools/docs/paths.mjs --check`, scans the root pages, `docs/**/*.md` and `skills/**/*.md` for
  backticked tokens that begin with a tracked top-level directory; each must exist in the checkout, match a glob,
  or stand in a closed declared list, `.config/checks/docs-paths/policy.toml`, with the reason its path is gone.
  An allowance whose path the checkout holds is refused as unused.
- The check joins `npm run check:docs`, with its test `tests/docs-paths.test.mjs`.
- The seven pages are corrected: renamed tests take their current names with a reconciliation note, the amended
  sections gain their dated amendment, and the replaced rule is stated as what held until 2026-12-23.

No requirement changes; `.openspec.yaml` sets `skip_specs: true`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

New: `tools/docs/paths.mjs`, `.config/checks/docs-paths/policy.toml`, `tests/docs-paths.test.mjs`; `package.json`
`check:docs`. Changed: `docs/research/build-and-suite-time.md`, `channel-search-cost.md`, `edition-map.md`,
`figure-language.md`, `layout-and-routing.md`, `part-notes.md` and `tiers-fill.md`. The policy also declares the
historical paths that other documents already name.

Queue: `maintenance`.
