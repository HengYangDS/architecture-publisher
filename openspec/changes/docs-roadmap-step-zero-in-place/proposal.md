## Why

The previous Change `docs-roadmap-step-zero-rule` corrected the Step 0 record of `docs/reference/roadmap.md` only
by a `Reconciled` note; the bullet above still says a proposal "states `queue: <queue item>` or
`queue: maintenance`" and that "once the comparison command lands, this rule becomes zero byte change across the
twelve editions". A reader of the page still meets the wrong line and the unkept promise before the note.

## What Changes

- `docs/reference/roadmap.md` states the Step 0 queue rule in its own bullet: a proposal's line is
  ``Queue: `<item>`.`` or ``Queue: `maintenance`.`` (`tests/evolution-queue.test.mjs`), and the maintenance rule
  stayed the five source directories `src/layout`, `src/poster`, `src/map`, `src/overview` and `src/plates` after
  the comparison command landed on 2026-11-15 (`3d5ef638`). The `Reconciled 2027-01-01` note is removed.

No requirement changes; `.openspec.yaml` sets `skip_specs: true`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

Changed: `docs/reference/roadmap.md`. No source or test.

Queue: `maintenance`.
