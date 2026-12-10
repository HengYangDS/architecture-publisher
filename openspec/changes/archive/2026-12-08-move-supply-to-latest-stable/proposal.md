## Why

On 8 December 2026 the owner asked that every repository ETHOS governs move its third-party supply to the latest
stable release, under the 24-hour release age the repository already sets for mise and npm. Six of the exact npm
pins, one override and Node trail such a release, and the lock's transitive packages trail theirs.

## What Changes

- npm's exact pins move: `@fission-ai/openspec` 2.3.0, globals 17.15.0, knip 6.53.0, `lucide-static` 1.88.0,
  `playwright-core` 1.65.2 and Prettier 3.10.2; the `minimatch` override moves to 11.0.10. npm re-resolves the lock.
- Node 26.14.0 replaces 26.13.1 in mise's pins and lock and in `package.json`'s `devEngines`.
- The bundled icons follow Lucide 1.88.0: the icon policy names it, and the supply's artwork is written again by its
  tool. The bundled example's plates that name a redrawn icon are drawn anew, and the test that pins their digest
  pins the new one.
- The LikeC4 parser's supply is written again by its tool: three packages bundled into it move a patch release.
- `CHANGELOG.md` records the move.

Held, each with the condition that lifts it:

- The `glob` and `cross-spawn` overrides stay at 14.0.6 and 7.1.2: their latest releases begin a new major line, and
  an override forces one version on every package that depends on it.
- `jdx/mise-action` keeps its commit until the fleet's move to its next release; `actions/cache` is already at its
  latest release, v6.1.0.
- The `ethos` tool stays at 0.2.0-beta.12: the governing runtime moves in ETHOS's own release wave.

Taken as the publishers declare them, not at their latest stable release:

- `@emnapi/core` and `@emnapi/runtime` move from 1.11.2 to the prerelease 2.0.0-beta.3, which
  `@oxc-resolver/binding-wasm32-wasi` 11.25.0 pins; that package is optional and installs on the wasm32 platform alone.
- `mute-stream` moves from 4.0.0 to 3.0.0, the range `@inquirer/core` 12.1.2 now declares.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The icons a model may name are the bundled Lucide release's, as before; the release is newer, so the names the
model's requirement admits grow.

## Impact

The published package's icon supply (`renderers/icons/supply/artwork.json` and `supply.json`) and its LikeC4 parser
supply (`supplies/likec4/`); the development tools and their configuration; one test's pinned digest. The runtime
dependencies do not change.

Queue: `maintenance`.
