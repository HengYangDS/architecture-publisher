## Why

The owner asked on 2026-12-15 that `dev` be published and the release cut straight after
(「继续，发布 dev 后直接发版」). `dev` holds the Change `move-style-beside-the-model`, which moves a model's look into
a style file and makes models version 5. A release is recorded before it is cut.

## What Changes

- `VERSION` becomes 0.29.0, with the version tool's projections in `package.json` and `package-lock.json`.
- The changelog's `Unreleased` items become its 0.29.0 section, dated 2026-12-15, under an empty `## [Unreleased]`
  heading, and the release's link joins the links.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. A release records and cuts; no capability's behaviour changes, so `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `VERSION`, `package.json`, `package-lock.json` and `CHANGELOG.md`. No source or test.

Queue: `palettes-and-styles`.
