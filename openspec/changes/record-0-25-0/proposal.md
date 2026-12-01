## Why

Since 0.24.0, `dev` holds three changes to how a plate is composed and one security fix among the development tools:
no card is stretched to fill a plate, a plate in tiers sets its parts' notes beside or under its figure with a drawing
sheet's title block at its foot, and relations that converge on one card run on one trunk; cross-spawn 7.1.2 replaces
7.0.6. The manifest no longer records the fields of the withdrawn fill, a breaking change. They reach the published
channels in a release, and a release is recorded before it is cut. The owner said yes to releasing 0.25.0 now
(2026-12-01).

The released 0.24.0 section of the changelog says both that LikeC4's language services move to 1.61.1 and that they
stay at 1.60.0; the source at `v0.24.0` holds 1.61.1.

## What Changes

- `VERSION` becomes 0.25.0, with the version tool's projections in `package.json` and `package-lock.json`.
- The changelog's notes since 0.24.0 become its 0.25.0 section, dated, and the release's link joins the links.
- The 0.24.0 section loses the clause that its own first item and its source contradict; its statement that the
  runtime dependencies do not change stays.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

Changed: `VERSION`, `package.json`, `package-lock.json` and `CHANGELOG.md`. No source or test.

Queue: `maintenance`.
