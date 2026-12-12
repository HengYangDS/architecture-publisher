# Proposal

## Why

The bundled Archify is 3.3.0. v3.3.5, released 2026-12-06, is the first stable release whose explainer accepts
`feedback_links` in the diagram's meta arguments, and the works project waits on it: the owner's decision of
2026-11-25 10:37 keeps the works on Architecture Publisher 0.18.0 until an Archify release carries that fix, then
has the publisher take the release and the works move. The owner accepted the swap on 2026-12-07 18:05:52 with
「开始换」.

## What Changes

- `tools/supply/archives/archify-3.3.5.zip` replaces `archify-3.3.0.zip`: the archive committed at the official
  v3.3.5 tag (sha256 `9bd02384…3277`), rebuilt from that tag with the canonical Node 22 toolchain and
  byte-identical to the release artifact.
- `renderers/archify/supply/` takes the 3.3.5 bytes for the 132 files the 3.3.0 supply holds and every module they
  reach: their static imports and the literal `import()` targets the CLI loads at start-up, resolved inside the
  archive, 214 files in all; no file is edited. Two companion trees stay out: `modules/` (Code Analysis, shipped
  for a separate product) and the story command entry `story/cli.mjs`. `supply.json` states version 3.3.5, source
  commit `9045d283…`, the archive digest and each file's digest.
- The upstream source contract in `.ethos/profile.toml` names the new archive and its members; the supplies table
  in `docs/reference/operations.md` regenerates from `supply.json`; `CHANGELOG.md` records the version.
- No renderer or publisher behavior changes beyond the bundled version. The release version is set after the full
  check, and the works lane follows in its own repository.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None; this changes vendored bytes and the supply contract, not a requirement.

## Impact

`tools/supply/archives/`, `renderers/archify/supply/`, `.ethos/profile.toml`,
`docs/reference/operations.md` and `CHANGELOG.md`. The publisher's source, its checks and its dependencies are
unchanged. Out of scope: the release version and tag, and the works' lane.

Queue: `maintenance`.
