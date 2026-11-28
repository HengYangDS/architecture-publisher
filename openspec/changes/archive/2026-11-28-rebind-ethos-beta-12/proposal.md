## Why

ETHOS released 0.2.0-beta.12 on 2026-11-28. The repository is bound to 0.2.0-beta.11. The owner exempted ETHOS's own
releases from the 24-hour wait that the repository's Mise settings hold for other tools (relayed by the ETHOS product
session, 2026-11-28).

## What Changes

- `.config/mise/config.toml` declares ETHOS 0.2.0-beta.12 for linux-arm64, linux-x64 and macos-arm64, the platforms
  it declared for 0.2.0-beta.11, with the release's digests.
- Native `mise lock` rewrites `.config/mise/mise.lock`: ETHOS's three entries move to 0.2.0-beta.12; every other tool
  and every platform stays as it is, so the release's platforms, which it reads from the lock, do not change.
- The repository's ETHOS hooks run under 0.2.0-beta.12, with 0.2.0-beta.11 kept as the rollback.
- `CHANGELOG.md` records the move.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The binding is configuration; no product behaviour changes.

## Impact

`.config/mise/config.toml`, `.config/mise/mise.lock` and `CHANGELOG.md`; the ETHOS runtime of the repository's hooks
and lanes. No published file changes.

Queue: `maintenance`.
