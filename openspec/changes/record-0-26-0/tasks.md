## 1. The record

- [x] 1.1 `VERSION` states 0.26.0 and the version tool writes its projections into `package.json` and
      `package-lock.json`. Done when `node tools/release/version.mjs --check` passes. Met 2026-12-11: `VERSION 0.26.0 projections written` and `--check` verified; `VERSION`, `package.json` and `package-lock.json` differ by the version alone.
- [x] 1.2 The changelog's `Unreleased` section becomes `[0.26.0] - 2026-12-11` with its link, and the section
      gains the manifest's version 10 item. Done when the changelog has no `Unreleased` heading, the dated
      section carries the item, and the links hold `[0.26.0]`. Met 2026-12-11: no `Unreleased` heading remains, the section is `[0.26.0] - 2026-12-11` and carries the manifest's version 10 item, and the link stands above `[0.25.0]`.

## 2. Checks

- [x] 2.1 `npm run check:static` passes in the lane. Met 2026-12-11: 15 of 15 checks pass; the LikeC4 supply check needed the ignored `supplies/likec4/parser.mjs` written with `node tools/supply/likec4.mjs --parser`, which a fresh lane does not hold.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the accepted head is released under a
  signed tag, and the tag reaches both Forges and the package's channels.
