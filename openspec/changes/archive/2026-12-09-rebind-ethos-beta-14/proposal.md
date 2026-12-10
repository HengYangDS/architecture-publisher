## Why

The repository declares and locks ETHOS 0.2.0-beta.12 (`.config/mise/config.toml` and
`.config/mise/mise.lock`). The department head asked on 2026-12-09 that every governed repository still behind
bind 0.2.0-beta.14. 0.2.0-beta.14, tagged `v0.2.0-beta.14` and published on 2026-12-07 at 06:06 UTC, is the latest
stable release, and its three archive assets carry the digests this Change pins (`gh release view
v0.2.0-beta.14 --repo HengYangDS/ethos`, read 2026-12-09 12:41 CST). The family's installed runtime already
names 0.2.0-beta.14 as current and keeps 0.2.0-beta.12 as the rollback (`ethos status --json`, read in the lane
at 12:41), so what trails is this repository's declaration, not the runtime it runs.

## What Changes

- Replace the `[tools."http:ethos"]` table in `.config/mise/config.toml` with the 0.2.0-beta.14 declaration:
  version `0.2.0-beta.14`, and linux-arm64, linux-x64 and macos-arm64 rows holding their release URLs, published
  SHA-256 checksums and `bin_path = "ethos/bin"`.
- Lock it again with native `mise lock`; the lock keeps version 3 and the same three platforms.
- Record the move under `Unreleased` in `CHANGELOG.md`.

Out of scope: the runtime binding, which already names 0.2.0-beta.14 as current and 0.2.0-beta.12 as the
rollback; every other tool, pipeline, gate, specification, Skill and declaration; and the changelog preamble and
`AGENTS.md` opening that a later Change takes up.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. `openspec/specs` holds no requirement about the tool supply, the locked release or Mise, so
`.openspec.yaml` sets `skip_specs: true`.

## Impact

`.config/mise/config.toml`, `.config/mise/mise.lock`, `CHANGELOG.md`, and `build/evidence/` for the host-ticket
lines. No product behaviour, delivery byte, pipeline or published work changes. `tasks.md` is the sole progress
ledger.

Queue: `maintenance`.
