## Why

ETHOS 0.2.0-beta.18, tagged `v0.2.0-beta.18` and published on GitHub with its three platform archives, is the first
release that reads a `[screen]` declaration in `.ethos/profile.toml`; the fleet scan of 2026-12-22 found this
repository at zero screen gaps on `dev`. The repository pins ETHOS at 0.2.0-beta.14, and `tools/presentation.mjs`
already records that the `[screen].modules` declaration follows once the bound ETHOS reads it.

## What Changes

- `.config/mise/config.toml` selects `"github:HengYangDS/ethos" = "0.2.0-beta.18"` in place of `0.2.0-beta.14`.
- `.config/mise/mise.lock` holds the three `github:HengYangDS/ethos` entries for 0.2.0-beta.18 with
  `provenance = "github-attestations"`; no other entry changes.
- `.ethos/profile.toml` declares `[screen]` `modules = ["src/cli/report.mjs", "tools/presentation.mjs"]`, the two
  modules that write the CLI's and the tools' screen streams.
- `CHANGELOG.md` records the change under `### Changed`.
- `tools/presentation.mjs` updates its comment to say `.ethos/profile.toml` declares the module under `[screen]`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None; `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `.config/mise/config.toml`, `.config/mise/mise.lock`, `.ethos/profile.toml`, `tools/presentation.mjs`
(comment only), `CHANGELOG.md`.

Queue: maintenance.
