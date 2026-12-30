## Why

A read-only audit of the reference pages against the checkout found four statements that no longer describe it:

- `docs/reference/configuration.md` says Knip reads the TypeScript project that `knip.toml` names; the file is
  `.config/checks/knip/knip.toml`.
- `docs/reference/roadmap.md`'s maintenance rule names `src/edition`, which no drawing code occupies; the queue test
  holds `src/plates` instead.
- The same page's measurement record cites line numbers and constants in `src/edition/typeset.mjs`, removed since,
  and in `src/poster/tokens.mjs` and `src/poster/figure.mjs`, where the cited lines no longer hold those values.
- `docs/reference/model.md` illustrates a component claim with `src/cli/credential/` and `docs/credentials.md`,
  neither of which exists; a reader cannot tell the example from the repository.

The roadmap also names `OWNER-RULINGS.md`, a committee ledger kept outside the repository, as if a reader could open
it.

## What Changes

- The configuration page names `.config/checks/knip/knip.toml`.
- The roadmap's maintenance rule names `src/plates`, matching `tests/evolution-queue.test.mjs`, and its measurement
  record states what was verified that round, where that code now lives, and that the boundary line's width and dash
  come from the house's edge tokens.
- The roadmap's unverified-items entry names the chair's rulings ledger without a repository path.
- The model reference's example claims `src/cli/report.mjs` and `src/cli/outcomes.json` beside `src/cli/`, and its
  explanation uses those paths.

No requirement changes; the pages describe the same product, with paths that exist.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. This corrects reference prose, so `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `docs/reference/configuration.md`, `docs/reference/roadmap.md` and `docs/reference/model.md`. No source or
test.

Queue: `maintenance`.
