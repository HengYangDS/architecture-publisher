## Why

Since 0.23.0, `dev` holds LikeC4's language services at 1.61.1, so the LikeC4 importer reads what LikeC4 1.61
accepts; Lucide 1.83.0 as the bundled icons; and third-party notices that name the licensed works the LikeC4 parser's
bundled packages carry inside their own files. 0.23.0 shipped 62 of those works without their notices. They reach the
published channels in a release, and a release is recorded before it is cut. The owner said yes to releasing 0.24.0
now (2026-11-30).

## What Changes

- `VERSION` becomes 0.24.0, with the version tool's projections in `package.json` and `package-lock.json`.
- The changelog's notes since 0.23.0 become its 0.24.0 section, dated, and the release's link joins the links.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

Changed: `VERSION`, `package.json`, `package-lock.json` and `CHANGELOG.md`. No source or test.

Queue: `maintenance`.
