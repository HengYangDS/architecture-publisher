## Why

The 0.31.0 tag `v0.31.0` was pushed before its CI passed, and the tag run failed on the desktop reading floor: the
Big Bank tiered view's chosen diagram drew its component labels at 13.22 px. The fix landed on `dev` after the tag
was cut (archived change `hold-previews-at-the-reading-floor`), and ETHOS does not move a tag already pushed, so the
release goes out as 0.31.1 from the fixed `dev` head. 0.31.0 was never published on any channel: it has no GitHub
Release and is not on npm or in the tap.

## What Changes

- `VERSION` becomes 0.31.1, with the version tool's projections in `package.json` and `package-lock.json`.
- The changelog's `### Fixed` entry — the reading-floor fix — leaves the `[0.31.0]` section, which then states what
  the 0.31.0 tag holds, and becomes the body of a new `## [0.31.1] - 2026-12-27` section under the empty
  `## [Unreleased]`. The `[0.31.1]` link joins the links above `[0.31.0]`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. A release records and cuts; the fix's spec already landed with its own change, so `.openspec.yaml` sets
`skip_specs: true`.

## Impact

Changed: `VERSION`, `package.json`, `package-lock.json` and `CHANGELOG.md`. No source or test.

Queue: maintenance.
