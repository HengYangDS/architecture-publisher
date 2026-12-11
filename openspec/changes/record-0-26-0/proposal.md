## Why

Since 0.25.0, `dev` holds the landscape medium renamed `plates` beside the portrait `booklet`, every position on a
page derived from the house tokens, the seam warning for a view set at the smallest type step, the portrait page
drawing the same measured facts as the plate, and Lucide 1.88.0 with the development tools at their latest
releases. The delivery's manifest moved to version 10 when the plates moved from a top-level array to `plates`,
and the changelog does not say so. These reach the published channels in a release, and a release is recorded
before it is cut. The owner said yes to releasing now (「发吧」, 2026-12-11).

## What Changes

- `VERSION` becomes 0.26.0, with the version tool's projections in `package.json` and `package-lock.json`.
- The changelog's `Unreleased` section becomes its 0.26.0 section, dated 2026-12-11, and the release's link joins
  the links.
- The 0.26.0 section gains one Changed item: the manifest records version 10, its plates as an object with
  `pages`, `release` and `date`, and one accessor reads an earlier delivery by its array shape.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. A release records and cuts; no capability's behaviour changes, so `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `VERSION`, `package.json`, `package-lock.json` and `CHANGELOG.md`. No source or test.

Queue: `maintenance`.
