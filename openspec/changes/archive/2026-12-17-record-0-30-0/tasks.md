# Tasks

## 1. The record

- [x] 1.1 `VERSION` states 0.30.0 and the version tool writes its projections into `package.json` and
      `package-lock.json`. Done when `node tools/release/version.mjs --check` passes.
      Met 2026-12-17: `VERSION 0.30.0 projections verified`; the three files differ by the version alone.
- [x] 1.2 The changelog's items under `Unreleased` become `[0.30.0] - 2026-12-17` with its link, and an empty
      `## [Unreleased]` stays above it. Done when the dated section carries the four items, the heading above it is
      empty, and the links hold `[0.30.0]`.
      Met 2026-12-17: `## [Unreleased]` stands empty above `## [0.30.0] - 2026-12-17`, which carries the four items,
      and the link stands above `[0.29.0]`.

## 2. Checks

- [x] 2.1 `npm run check:static` passes in the lane. Done when it exits 0.
      Met 2026-12-17: 14 of 14 items in 12 s.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the accepted head is released under a
  signed tag, and the tag and its Release reach GitHub with its assets.
