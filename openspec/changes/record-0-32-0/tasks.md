# Tasks

## 1. The record

- [x] 1.1 `VERSION` states 0.32.0 and the version tool writes its projections into `package.json` and
      `package-lock.json`. Done when `node tools/release/version.mjs --check` passes.
      Met 2026-12-30: `VERSION 0.32.0 projections verified`; the three files differ by the version alone.
- [x] 1.2 The changelog's six `### Changed` items under `Unreleased` become `## [0.32.0] - 2026-12-30` with its
      link, and an empty `## [Unreleased]` stays above it. Done when the dated section holds only Changed, the
      heading above it is empty, and the links hold `[0.32.0]` above `[0.31.1]`.
      Met 2026-12-30: `[0.32.0]` holds the six Changed items; `## [Unreleased]` above stands empty; the link
      stands above `[0.31.1]`.

## 2. Checks

- [x] 2.1 `npm run check:static` passes in the lane. Done when it exits 0.
      Met 2026-12-30: all items pass, with 14 of 14 OpenSpec items.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; `ethos land --release` signs the tag
  `v0.32.0` at the accepted head, and `ethos publish` carries `dev`, `main` and the tag to GitHub with its Release
  and archives; the npm package and the Homebrew tap's `Formula/archpub.rb` follow with the Release's URLs and
  SHA-256 values.
