## Why

The owner asked on 2026-12-27 to cut publisher 0.31.0 (「发版」) after the style line finished. `dev` holds 215
commits beyond `main` 0.30.0, seven of them breaking. A release is recorded before it is cut.

## What Changes

- `VERSION` becomes 0.31.0, with the version tool's projections in `package.json` and `package-lock.json`.
- The changelog's `Unreleased` items become its 0.31.0 section, dated 2026-12-27, under an empty `## [Unreleased]`
  heading, and the release's link joins the links above `[0.30.0]`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. A release records and cuts; no capability's behaviour changes, so `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `VERSION`, `package.json`, `package-lock.json` and `CHANGELOG.md`. No source or test.

Queue: maintenance.
