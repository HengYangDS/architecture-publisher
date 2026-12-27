# Tasks

## 1. The record

- [x] 1.1 `VERSION` states 0.31.1 and the version tool writes its projections into `package.json` and
      `package-lock.json`. Done when `node tools/release/version.mjs --check` passes.
      Met 2026-12-27: `VERSION 0.31.1 projections verified`; the three files differ by the version alone.
- [x] 1.2 The changelog's `### Fixed` entry leaves `[0.31.0]` and becomes `## [0.31.1] - 2026-12-27` with its link,
      under the empty `## [Unreleased]`. Done when `[0.31.0]` holds only Added, Changed and Removed, `[0.31.1]` holds
      `### Fixed`, and the links hold `[0.31.1]` above `[0.31.0]`.
      Met 2026-12-27: `[0.31.1]` holds `### Fixed` alone; `[0.31.0]` holds Added, Changed and Removed; the link
      stands above `[0.31.0]`.

## 2. Checks

- [x] 2.1 `npm run check:static` passes in the lane. Done when it exits 0.
      Met 2026-12-27: all items pass, with 14 of 14 OpenSpec items.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the accepted head is released under a signed
  tag `v0.31.1`, and the tag and its Release reach GitHub with its archives and declaration; the npm package and the
  Homebrew tap's `Formula/archpub.rb` follow with the Release's URLs and SHA-256 values.
