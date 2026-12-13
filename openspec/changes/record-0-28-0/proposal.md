## Why

The owner set the portrait edition aside on 2026-12-13 and chose to remove the booklet from the product; the Change
`set-the-portrait-edition-aside` does so and asked that it be released once its review was answered. A release is
recorded before it is cut.

## What Changes

- `VERSION` becomes 0.28.0, with the version tool's projections in `package.json` and `package-lock.json`.
- The changelog's `Unreleased` item becomes its 0.28.0 section, dated 2026-12-14, under an empty `## [Unreleased]`
  heading, and the release's link joins the links.
- The product contract marks the queue item `landscape-and-page` finished, which the Change that finished it left
  open.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. A release records and cuts; no capability's behaviour changes, so `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `VERSION`, `package.json`, `package-lock.json`, `CHANGELOG.md` and `docs/product-contract.md`. No source or
test.

Queue: `landscape-and-page`.
