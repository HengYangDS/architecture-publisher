# Tasks

## 1. Pin and declaration

- [x] 1.1 `.config/mise/config.toml` selects `"github:HengYangDS/ethos" = "0.2.0-beta.18"`. Done when
      `mise x -- ethos --version` reports 0.2.0-beta.18 from the `github:HengYangDS/ethos` installation.
      Met 2026-12-22: in the lane `mise x -- ethos --version` reports `ethos 0.2.0-beta.18 (0.2.0b18; 75c0a7defa27)`
      after the lane selected the beta.18 runtime with `ethos hook install --runtime ... --reason ...` (receipt
      `runtime-selection/0.2.0-beta.14.json`; `CURRENT` = `dcb52b87…`, `ROLLBACK` = `c9abff8d…`), and
      `mise lock` resolved all three platforms.
- [x] 1.2 `.config/mise/mise.lock` holds the three `github:HengYangDS/ethos` entries for 0.2.0-beta.18 with
      `provenance = "github-attestations"`, and no other entry changes. Done when `mise lock --dry-run` reports
      every entry unchanged.
      Met 2026-12-22: `mise lock github:HengYangDS/ethos` wrote the three 0.2.0-beta.18 entries with
      `provenance = "github-attestations"` and pruned the 0.2.0-beta.14 entry; only that tool's block changed, and
      `mise lock --dry-run` reports 0 of 18 platform entries would change.
- [x] 1.3 `.ethos/profile.toml` declares `[screen]` `modules = ["src/cli/report.mjs", "tools/presentation.mjs"]`.
      Done when the paradigm scan reports no `screen-output` or `structured-logging` gap and no entry naming
      nothing.
      Met 2026-12-22: `ethos status --json` in the lane passes with the declaration under the beta.18 runtime and
      reports no paradigm gap; both entries are tracked files.

## 2. Record

- [x] 2.1 `CHANGELOG.md` records the change under `### Changed`. Done when `npm run check:format` passes.
      Met 2026-12-22: the entry stands first under Unreleased `### Changed`; `npm run check:static` passes,
      which runs `check:format`.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the head lands, `dev` is published to the
  `github` remote, and the lane is retired.
