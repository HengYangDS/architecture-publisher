## Why

The owner asked that ETHOS and the repositories it governs move their supply to its latest stable releases (relayed by
the ETHOS fleet session, 2026-11-29). Seven of the repository's pins and one override trail their latest release that
is at least a day old, the release age the repository already sets for mise and npm. Six of the pins and the override
move; LikeC4's language services stay, since the repository's supply guard refuses their latest bundle.

## What Changes

- CUE 0.18.0 replaces 0.17.1 in mise's pins and lock, for the three platforms the lock holds. CUE 0.18's formatter
  aligns the values of a struct's fields, so `.config/ci/pipeline.cue` is formatted by it; the projected workflows do
  not change.
- npm's exact pins move: `@types/node` 26.6.11, ESLint 10.16.0, knip 6.49.0, `lucide-static` 1.83.0 and
  markdownlint-cli2 0.24.2; markdownlint's `re2js` override moves to 2.10.0. The lock moves 33 entries, two of them
  new, and removes none; none of the moved versions has an advisory in OSV (2026-11-29).
- The bundled icons follow Lucide 1.83.0: the icon policy names it, and the supply's artwork is written again by its
  tool. 52 icons are added and 49 redrawn, among them `smartphone`, `cloud-upload`, `file-input` and `sunrise`; none
  is removed. A model that names a redrawn icon draws its new shape.
- The bundled example's mobile app names `smartphone`, so two of its plates are drawn anew; the tests that pin their
  digests (`tests/plate-fill.test.mjs`, `tests/poster-palette-key.test.mjs`) pin the new ones.
- knip 6.49.0 finds two things 6.45.1 did not: `valueOf` in `tests/fixtures/line-tables.mjs` is exported and used only
  in its own module, so it is no longer exported, and `ssh-keygen` needs no entry in knip's `ignoreBinaries`, so the
  entry goes.
- `CHANGELOG.md` records the move.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The icons a model may name are the bundled Lucide release's, as before; the release is newer, so the names
the model's requirement admits grow by 52.

## Impact

The published package's icon supply (`renderers/icons/supply/artwork.json` and `supply.json`); the development tools
and their configuration; one test fixture and two tests. The runtime dependencies do not change.

Queue: `maintenance`.
