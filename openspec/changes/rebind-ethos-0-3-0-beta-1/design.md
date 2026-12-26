# Design

## Context

`.config/mise/config.toml` pins cue 0.18.0, typst 0.15.1, npm 12.2.3, node 26.14.0 and
`github:HengYangDS/ethos` 0.2.0. `.config/ci/pipeline.cue` holds the workflow's own action pins and
`node tools/ci/projection.mjs` projects `.github/workflows/verify.yml` from it, checking that cue
matches the config pin.

## Goals / Non-Goals

**Goals:**

- The ETHOS pin names 0.3.0-beta.1 and the lock holds its archives for the declared platforms with
  provenance.
- cue is 0.18.1, node is 26.15.1, the admitted npm packages are at the latest stable releases.
- `jdx/mise-action` is v5.7.0 and the projected workflow is regenerated from the source.
- `openspec/config.yaml` carries the new shared design rule on derived measures.
- The bundled opentype.js supply stays at 2.0.0 and matches the lock's archive members.

**Non-Goals:**

- Changing a command, output or page.
- Moving the Python line or the workflow actions that are already current.
- Moving opentype.js, `@likec4/language-services` or knip past the versions the suite and the
  supply checks admit.

## Decisions

### 1. One Change for the pin, the shared rule and the moves

R-68 moves the pin at once; the tool, npm and action moves and the shared rule join the same
repository Change so this repository sees one landing.

### 2. The workflow regenerates from its source

`.github/workflows/verify.yml` is projected from `.config/ci/pipeline.cue`; the Change edits the
source pin and runs `node tools/ci/projection.mjs --write`, never the output by hand.

### 3. The shared rule arrives through repair-paradigm

`ethos lane repair-paradigm --apply` writes the paradigm's common design rules first in
`openspec/config.yaml` and keeps the repository's own rules after them; it also repairs the
`docs/` page front matter that the changelog reports.

### 4. opentype.js stays at 2.0.0

Package upgrades run only where the repository's own suite accepts them. opentype.js 2.0.2 changes
text measurement so the semibold figure face measures at least its unkerned width and
`tests/poster-faces.test.mjs` fails; the pin and the bundled supply stay at 2.0.0.

## Risks / Trade-offs

- A new ETHOS release or package version can change behaviour the suite relies on -> the Change
  lands only after `mise run check`, readiness and the full proof pass on the lane head. If a
  supply upgrade adds a gap, the pin move lands first and the upgrade is split into its own
  Change.
