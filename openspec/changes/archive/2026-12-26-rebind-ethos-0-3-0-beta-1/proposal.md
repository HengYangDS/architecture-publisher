# Proposal

## Why

ETHOS 0.3.0-beta.1 was published on 2026-12-26 at 00:12:51 UTC as a pre-release, tagged
`v0.3.0-beta.1` (annotated tag `c2788643`, peeling to `c007b0881`), with the release declaration
`ethos-0.3.0-beta.1.mise.toml`. The owner's rule R-68 asks every governed repository to move its
pin to each new ETHOS release at once. The same release carries the shared rule of Change
`measures-serve-their-outcome` (the design rule on derived measures and protected outcomes).
This repository pins ETHOS 0.2.0, cue 0.18.0 and node 26.14.0; C-48 moves each to the latest
stable release, together with the npm packages that are behind and its own `mise-action` pin.

## What Changes

- Move `"github:HengYangDS/ethos"` in `.config/mise/config.toml` from 0.2.0 to 0.3.0-beta.1; move
  cue from 0.18.0 to 0.18.1 and node from 26.14.0 to 26.15.1; regenerate
  `.config/mise/mise.lock` with native `mise lock` for the declared platforms.
- Move the outdated packages in `package-lock.json` to the latest stable releases: `@fission-ai/openspec`
  2.4.2, @types/node 26.6.12, `eslint` 10.17.0, fast-wrap-ansi 0.2.4, globals 17.15.1, knip
  lucide-static 1.96.0, markdownlint-cli2 0.25.0, playwright-core 1.66.1, prettier 3.10.3 and
  typescript 7.1.2. `@likec4/language-services` stays at 1.61.1, `knip` at 6.53.0 and
  `opentype.js` at 2.0.0: 1.62.0 carries a nested `.pnpm` graphology directory the LikeC4 supply
  lock check refuses, knip 6.58.0 reports the suite's `--import` fixture as an unresolved import,
  and opentype.js 2.0.2 changes text measurement so `tests/poster-faces.test.mjs` fails; the LikeC4
  supply is regenerated for the transitive versions the lock now names.
- Keep the bundled opentype.js supply (`renderers/opentype/supply/`) at 2.0.0, bound to
  `package-lock.json`'s opentype.js.
- Move the bundled icon supply (`renderers/icons/supply/`) to lucide-static 1.96.0 through its
  policy in `.config/release/icons/policy.toml` and regenerate the artwork.
- Move the workflow's `jdx/mise-action` pin in `.config/ci/pipeline.cue` to v5.7.0
  (`c722c743dbd892aaee8cd40b27c07c71f159aa28`) and project `.github/workflows/verify.yml` again
  through `node tools/ci/projection.mjs --write`.
- Apply the paradigm repair (`ethos lane repair-paradigm --apply`): `openspec/config.yaml`'s
  design rules gain the shared design rule on derived measures and protected outcomes, and 38
  pages under `docs/` move to canonical states and retire the `canonical_for` relation.
- Rebind the repository runtime to 0.3.0-beta.1 through `ethos hook install`.
- Record the move under `Unreleased` in `CHANGELOG.md`.

**BREAKING**: none. No command, output or page changes.

Out of scope: the Python line and the other workflow actions, which are already current; the
opentype.js 2.0.2, `@likec4/language-services` 1.62.0 and knip 6.58.0 moves, which wait for the
suite and the supply checks to admit them; the publication to the forge and the Lane's retirement,
which follow landing.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None (`skip_specs`). The Change moves pins and locked tools, it changes no behaviour the specs
state.

## Impact

The toolchain pin, its lock, the npm lock, the CI workflow projection and the changelog move.

Queue: `maintenance`.
