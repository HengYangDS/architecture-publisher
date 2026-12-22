# Tasks

## 1. Pin and declaration

- [ ] 1.1 `.config/mise/config.toml` selects `"github:HengYangDS/ethos" = "0.2.0-beta.18"`. Done when
      `mise x -- ethos --version` reports 0.2.0-beta.18 from the `github:HengYangDS/ethos` installation.
- [ ] 1.2 `.config/mise/mise.lock` holds the three `github:HengYangDS/ethos` entries for 0.2.0-beta.18 with
      `provenance = "github-attestations"`, and no other entry changes. Done when `mise lock --dry-run` reports
      every entry unchanged.
- [ ] 1.3 `.ethos/profile.toml` declares `[screen]` `modules = ["src/cli/report.mjs", "tools/presentation.mjs"]`.
      Done when the paradigm scan reports no `screen-output` or `structured-logging` gap and no entry naming
      nothing.

## 2. Record

- [ ] 2.1 `CHANGELOG.md` records the change under `### Changed`. Done when `npm run check:format` passes.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the head lands, `dev` is published to the
  `github` remote, and the lane is retired.
