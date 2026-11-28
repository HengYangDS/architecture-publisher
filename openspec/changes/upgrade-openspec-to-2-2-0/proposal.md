## Why

Every repository ETHOS governs takes OpenSpec's latest stable release (the owner's words, relayed by the ETHOS fleet
session, 2026-11-28). The repository pins OpenSpec 2.1.0; the latest is 2.2.0, published on 2026-11-24.

## What Changes

- `package.json` pins `@fission-ai/openspec` 2.2.0, and `package-lock.json` moves its one entry; no other package
  changes (a resolution of the lock alone on 2026-11-28 19:1x).
- `CHANGELOG.md` records the move.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. 2.1.1 and 2.2.0 add the `/openspec` skill router and reference files for skills, install skills from the CLI
package, make archive stop before it touches a main spec when the archive folder exists, accept a delta spec with YAML front
matter, and warn on a MODIFIED requirement over 500 characters, which `validate --strict` fails on; the repository
installs no OpenSpec skill, and `npm run check:spec` runs the stricter validation over every spec and active Change.
The lanes' propose, validation and archive run the OpenSpec that ETHOS bundles, 2.0.0 in 0.2.0-beta.12, which is
ETHOS's to move.

## Impact

`package.json`, `package-lock.json` and `CHANGELOG.md`. No published file changes.

Queue: `maintenance`.
