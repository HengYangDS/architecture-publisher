## Why

The owner decided on 2026-11-25 to hold the works at Architecture Publisher 0.18.0 until an Archify release carries the
`feedback_links` fix, and on 2026-12-07 to start the swap. The Change `take-archify-3-3-5` moves the bundled Archify
from 3.3.0 to 3.3.5, the first stable release whose explainer meta accepts `feedback_links`, and `dev` now holds it. A
release is recorded before it is cut.

## What Changes

- `VERSION` becomes 0.27.0, with the version tool's projections in `package.json` and `package-lock.json`.
- The changelog's `Unreleased` items become its 0.27.0 section, dated 2026-12-13, under an empty `## [Unreleased]`
  heading, and the release's link joins the links.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. A release records and cuts; no capability's behaviour changes, so `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `VERSION`, `package.json`, `package-lock.json` and `CHANGELOG.md`. No source or test.

Queue: `maintenance`.
