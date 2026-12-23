## Why

The repository pins ETHOS 0.2.0-beta.18. ETHOS 0.2.0 was published on 2026-12-23 at 05:15:52 UTC as a stable
release, tagged `v0.2.0` (annotated tag `6273f463`, peeling to `4521849e`; `gh api
repos/HengYangDS/ethos/releases/tags/v0.2.0`), and the owner approved moving every managed repository to it
(relayed by `ETHOS 仓库纳管`). 0.2.0 adds a `CLI Surface` section to ETHOS's product design contract, admits a
stable version tag in ETHOS's own release pipeline, and overrides `css-select` in ETHOS's own supply tree. It
reports no new obligation on this repository and changes no gate verdict.

## What Changes

- `.config/mise/config.toml` selects `"github:HengYangDS/ethos" = "0.2.0"` in place of `0.2.0-beta.18`.
- `.config/mise/mise.lock` holds the three `github:HengYangDS/ethos` entries for 0.2.0 with
  `provenance = "github-attestations"`; no other entry changes.
- `CHANGELOG.md` records the change under `### Changed` and states the beta.18 entry as history.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None; `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `.config/mise/config.toml`, `.config/mise/mise.lock`, `CHANGELOG.md`.

Queue: maintenance.
