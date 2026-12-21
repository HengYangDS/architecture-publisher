## Why

The queue item `delivery-layout` asks that a delivery be laid out by kind: the print edition, the page and the
manifest at its top; each page's image in `images/`, named by what it shows; the model, the pinned data and the
reader file in `data/`. The Change `delivery-layout` built it and landed on the publisher's `dev` on 2026-12-21;
the archived tasks leave the contract's tick to this Change: "After the change lands, the contract's
`delivery-layout` item is ticked with a dated note naming the Change."

## What Changes

- `docs/product-contract.md` ticks `delivery-layout` and carries a dated note naming the Change that built it, what
  it delivered and where the names are recorded.
- `CHANGELOG.md`'s `[Unreleased]` says the item is finished.
- `tests/cli-commands.test.mjs` and `tests/model-migrate.test.mjs` build the expected paths of the CLI's report
  with `near`, the CLI's own display rule, and `tests/cli-report.test.mjs` pins that rule. The first archive of
  this Change failed its proof because the lane's proof runs with its temp directory inside the worktree, where
  the CLI shows a path relative to the working directory and the tests expected the absolute path.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The item's behaviour was specified and built by `delivery-layout`; this one records that the item is met, so
`.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `docs/product-contract.md`, `CHANGELOG.md`, `tests/cli-commands.test.mjs`, `tests/model-migrate.test.mjs`
and `tests/cli-report.test.mjs`; added: `openspec/changes/finish-delivery-layout/`. No source or delivered byte;
the tests' expectations change, not the publisher's behaviour.

Queue: `delivery-layout`.
