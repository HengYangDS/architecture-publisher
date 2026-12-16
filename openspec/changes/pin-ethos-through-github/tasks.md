# Tasks

## 1. Pin

- [x] 1.1 `.config/mise/config.toml` selects ETHOS through `"github:HengYangDS/ethos" = "0.2.0-beta.14"` with
      `locked_verify_provenance = true`. Done when `mise x -- ethos --version` reports 0.2.0-beta.14 from the
      `github:HengYangDS/ethos` installation.
      Met 2026-12-16: it does; a locked install into an empty Mise root verified the macOS archive's attestation.
- [x] 1.2 `.config/mise/mise.lock` holds the three `github:HengYangDS/ethos` entries with
      `provenance = "github-attestations"` and the old checksums, and no `http:ethos` entry. Done when
      `mise lock --dry-run` reports every entry unchanged.
      Met 2026-12-16: 0 of 18 platform entries would change.

## 2. Record

- [x] 2.1 `CHANGELOG.md` records the change. Done when `npm run check:format` passes.
      Met 2026-12-16: it passes.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket, and a proposal branch's hosted run passes
  before `dev` is published.
