# Tasks

## 1. The record

- [x] 1.1 `VERSION` states 0.26.1 and the version tool writes its projections into `package.json` and
      `package-lock.json`. Done when `node tools/release/version.mjs --check` passes.
      Met 2026-12-12: `VERSION 0.26.1 projections verified`; the three files differ by the version alone.
- [x] 1.2 The changelog's items under `Unreleased` become `[0.26.1] - 2026-12-12` with its link, and an empty
      `## [Unreleased]` stays above it. Done when the dated section carries the fix, the heading above it is empty,
      and the links hold `[0.26.1]`.
      Met 2026-12-12: `## [Unreleased]` stands empty above `## [0.26.1] - 2026-12-12`, which carries the fix, and
      the link stands above `[0.26.0]`.

## 2. Checks

- [x] 2.1 `npm run check:static` passes in the lane. Done when it exits 0.
      Met 2026-12-12: exit 0.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the accepted head is released under a
  signed tag, and the tag reaches both Forges and the package's channels.
