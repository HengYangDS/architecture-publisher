## Context

See [proposal.md](proposal.md). mise holds `minimum_release_age = "24h"` and npm `min-release-age=1` in the
repository's npm configuration, which mise's environment points npm at. Every direct npm dependency is pinned
exactly, so a newer release enters only when a pin moves; the lock carries the rest. Two tools derive committed
files from locked packages: `tools/supply/icons.mjs` writes the icon supply from the `lucide-static` release the icon
policy names, and `tools/supply/likec4.mjs` writes the LikeC4 parser's supply, whose `--parser` mode refuses a
manifest or notices that differ from the locked packages rather than rewriting them.

## Goals / Non-Goals

**Goals:**

- Every third-party pin and every locked package at its latest stable release at least 24 hours old when the
  resolvers run, except the holds and the publishers' declared versions the proposal names.
- The icon and parser supplies, the pinned digest and the record stating the moved supply.

**Non-Goals:**

- Moving the runtime dependencies, the CI declaration, the `ethos` governing runtime, or a release.

## Decisions

1. **Each resolver and each supply tool writes its own output.** npm writes the lock with
   `npm install --package-lock-only` and `npm update --package-lock-only`; `mise upgrade --bump node` moves mise's
   pin and lock; `icons.mjs --write` and `likec4.mjs --write` write their supplies. Compared: editing versions,
   digests or notices by hand, which no check could trust.
2. **Upstream choices are taken as published.** `@oxc-resolver/binding-wasm32-wasi` 11.25.0 pins
   `@emnapi/core` and `@emnapi/runtime` at the prerelease 2.0.0-beta.3; it is an optional package for the wasm32
   platform alone, which no supported system installs. `@inquirer/core` 12.1.2 lowers its own `mute-stream` range
   to `^3.0.0`, so the lock moves `mute-stream` from 4.0.0 to 3.0.0. Compared: an override of either, which would
   overrule the publishers' declared ranges for no measured gain.
3. **The overrides keep their major lines.** `minimatch` moves within its line; `glob` 15 and `cross-spawn` 8 begin
   new major lines, and an override forces its version on every dependent, so they move only with a reviewed
   reason.
4. **The digest moves for a named reason.** The bundled example names `app-window` and `database`, which Lucide
   1.88.0 redraws; the test's comment keeps the history of the digest, as each earlier move did.

## Risks / Trade-offs

- [A redrawn icon changes a published work's plate] → the published works are pinned to a released publisher; the
  next release's notes name the redrawn icons, and `CHANGELOG.md` names those the published works use.
- [knip, Prettier or the OpenSpec CLI finds what the earlier releases did not] → `npm run check` runs all of them;
  a finding is answered in this Change or stops it.
- [Playwright 1.65.2 needs another browser build] → the hosted jobs install Chromium through
  `playwright-core`'s own installer and run the browser tests.

## Migration Plan

The Change lands on `dev` in its own lane after the portrait booklet's, refreshed onto it. Rollback is the revert of
its commits; no stored state changes.
