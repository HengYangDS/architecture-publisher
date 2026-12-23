# Tasks

## 1. Pin

- [x] 1.1 `.config/mise/config.toml` selects `"github:HengYangDS/ethos" = "0.2.0"`. Done when
      `mise x -- ethos --version` reports 0.2.0 from the `github:HengYangDS/ethos` installation.
      (Met 2026-12-23: in the lane `ethos --version` reports `ethos 0.2.0 (0.2.0; 4521849e0182)` after
      `ethos hook install --runtime .../2e61104b.../runtime/2e61104b... --reason ...`.)
- [x] 1.2 `.config/mise/mise.lock` holds the three `github:HengYangDS/ethos` entries for 0.2.0 with
      `provenance = "github-attestations"`, and no other entry changes. Done when `mise lock --dry-run` reports
      every entry unchanged.
      (Met 2026-12-23: `mise lock github:HengYangDS/ethos` checked 3 targets and pruned the beta.18 entry;
      `mise lock --dry-run` reports 0 of 18 platform entries would change.)

## 2. Record

- [x] 2.1 `CHANGELOG.md` records the change under `### Changed`. Done when `npm run check:format` passes.
      (Met 2026-12-23: the 0.2.0 entry stands first under Unreleased `### Changed`, the beta.18 entry reads as
      history; `npm run check:static` passes, which runs `check:format`.)

## 3. Checks

- [x] 3.1 `ethos status` on the lane head under 0.2.0 reports no screen gap and no new required gap. Done when
      read on the lane head.
      (Met 2026-12-23: `ethos status` passes, required gaps empty, no screen gap.)

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the head lands, `dev` is published to the
  `github` remote, and the lane is retired.
