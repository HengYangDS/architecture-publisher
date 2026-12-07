## Why

`tests/evolution-queue.test.mjs` holds a `maintenance` Change to the source outside the drawing by comparing the
checkout against `dev`, the accepted branch. A Work Lane starts from the candidate branch, which ETHOS names as the
default base of `ethos lane start`, so its checkout carries every commit the candidate holds and `dev` does not: the
portrait booklet's source among them. Those files are not the lane's, yet the test reports them as the `maintenance`
Change's, and no lane that adds such a Change can pass `npm test` while the candidate stands ahead of `dev`. Measured
on 2026-12-08: the lane `work/20261207-changelog-preamble` (head `466ec5f2`) reports twenty-one `src/` files against
its `changelog-preamble` Change, and an empty `maintenance` Change placed on the candidate head fails the same way.

## What Changes

- The comparison base becomes the candidate branch, `candidate/dev`, with `dev` read where no candidate ref exists, as
  in a hosted job on a released head. The commit a lane started from is that branch's tip, so a three-dot diff names
  the lane's own commits alone.
- The product contract says which branch the test compares against.
- No other test, source or delivered byte changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The check's rule is unchanged; only the branch it reads as the base changes, so `.openspec.yaml` sets
`skip_specs: true`.

## Impact

`tests/evolution-queue.test.mjs` and one sentence of `docs/product-contract.md`. No source, build, gate or CI file
changes. Out of scope: what a `maintenance` Change may change, and the queue's order.

Queue: `maintenance`.
