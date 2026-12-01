## Why

A critical advisory published on 2026-12-01, GHSA-ghv9-86vm-4v8m (command injection when cross-spawn spawns a batch file
on Windows; releases below 6.0.7 and from 7.0.0 below 7.1.0), names cross-spawn 7.0.6, which the lock holds.
`@fission-ai/openspec` 2.2.0, the latest stable release, pins it exactly; ESLint and foreground-child accept `^7.0.6`.
npm's audit of dev's lock reports the finding as critical (2026-12-01), and ETHOS's dependency acceptance refuses a full
proof on a lock that holds a finding no disposition accepts, as ETHOS's maintainers reported the same day.

## What Changes

- `package.json` overrides cross-spawn to 7.1.2, its latest 7.x release, published on 2026-11-29; `package-lock.json`
  moves its one entry from 7.0.6 to 7.1.2 and no other package (a resolution of the lock alone on 2026-12-01).
- `CHANGELOG.md` records the move under Security.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. cross-spawn is a development dependency only: OpenSpec's CLI, ESLint and foreground-child (under c8) spawn
through it. The repository's own code does not import it, and the published package does not carry it.

## Impact

`package.json`, `package-lock.json` and `CHANGELOG.md`. No published file changes.

Queue: `maintenance`.
