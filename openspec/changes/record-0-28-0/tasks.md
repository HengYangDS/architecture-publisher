# Tasks

## 1. The record

- [x] 1.1 `VERSION` states 0.28.0 and the version tool writes its projections into `package.json` and
      `package-lock.json`. Done when `node tools/release/version.mjs --check` passes.
      Met 2026-12-14: `VERSION 0.28.0 projections verified`; the three files differ by the version alone.
- [x] 1.2 The changelog's item under `Unreleased` becomes `[0.28.0] - 2026-12-14` with its link, and an empty
      `## [Unreleased]` stays above it. Done when the dated section carries the item, the heading above it is empty,
      and the links hold `[0.28.0]`.
      Met 2026-12-14: `## [Unreleased]` stands empty above `## [0.28.0] - 2026-12-14`, which carries the booklet's
      removal, and the link stands above `[0.27.0]`.

## 2. Checks

- [x] 2.1 `npm run check:static` passes in the lane. Done when it exits 0.
      Met 2026-12-14: exit 0 in 18 s.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the accepted head is released under a
  signed tag, and the tag reaches both Forges and the package's channels.
