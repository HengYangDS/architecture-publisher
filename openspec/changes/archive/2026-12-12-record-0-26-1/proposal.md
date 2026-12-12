## Why

v0.26.0 refuses the Chinese edition of the Architecture Publisher work with `plate_unfittable`, and `dev` now holds
the fix: the Change `choose-the-longest-strip-length-that-fits`, which takes the strip length that loses the fewest
notes of the lengths that lay out every view, 264 px among them. A fix reaches the published channels in a release,
and a release is recorded before it is cut. The owner chose on 2026-12-12 to fix the plates in the publisher and
release it, then build the Chinese booklet again with that release.

## What Changes

- `VERSION` becomes 0.26.1, with the version tool's projections in `package.json` and `package-lock.json`.
- The changelog's `Unreleased` items become its 0.26.1 section, dated 2026-12-12, under an empty `## [Unreleased]`
  heading, and the release's link joins the links.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. A release records and cuts; no capability's behaviour changes, so `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `VERSION`, `package.json`, `package-lock.json` and `CHANGELOG.md`. No source or test.

Queue: `maintenance`.
