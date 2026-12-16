## Why

The owner asked on 2026-12-16 that every governed repository select ETHOS through the GitHub pin its distribution
names, on its own and before the next version move. The `http:ethos` table repeats each release's URLs and checksums
by hand, and Mise verifies no provenance for it.

## What Changes

- `.config/mise/config.toml` selects `"github:HengYangDS/ethos" = "0.2.0-beta.14"` in place of the `http:ethos` table
  and its platform table, and `[settings]` gains `locked_verify_provenance = true`.
- `.config/mise/mise.lock` replaces the three `http:ethos` platform entries with `github:HengYangDS/ethos` entries that
  record `provenance = "github-attestations"`; their checksums equal the entries they replace, and no other entry
  changes.
- `CHANGELOG.md` records the change under `### Changed`.

The ETHOS version stays at 0.2.0-beta.14.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None; `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `.config/mise/config.toml`, `.config/mise/mise.lock`, `CHANGELOG.md`. Every `mise install`, locally and in
GitHub's hosted jobs, verifies the ETHOS archive's GitHub artifact attestation again.

Queue: maintenance.
