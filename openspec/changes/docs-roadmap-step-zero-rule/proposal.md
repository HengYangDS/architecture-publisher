## Why

A read-only audit of the reference pages against the checkout found two statements in the Step 0 record of
`docs/reference/roadmap.md` that the repository no longer holds:

- It says every proposal "states `queue: <queue item>` or `queue: maintenance`". The line the test reads is
  ``Queue: `<item>`.`` or ``Queue: `maintenance`.`` (`tests/fixtures/evolution-queue.mjs`), as the product
  contract's queue states it.
- It says that "once the comparison command lands, this rule becomes zero byte change across the twelve
  editions". The comparison command landed on 2026-11-15 (`3d5ef638`); the rule a maintenance Change is held to is
  still the five source directories, `src/layout`, `src/poster`, `src/map`, `src/overview` and `src/plates`
  (`tests/fixtures/evolution-queue.mjs`, the spec requirement `The roadmap is one queue in the contract`).

## What Changes

- `docs/reference/roadmap.md` gains a `Reconciled 2027-01-01:` note after the Step 0 bullets that states the line
  a proposal carries, the date the comparison command landed, and the rule in force for a maintenance Change. The
  Step 0 bullets stay as the record of the design.

No requirement changes; `.openspec.yaml` sets `skip_specs: true`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

Changed: `docs/reference/roadmap.md`. No source or test.

Queue: `maintenance`.
