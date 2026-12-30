# Tasks

## 1. The plate

- [x] 1.1 Build the publisher's own publication with 0.32.0 and compare its plate 01 with the README image. Done
      when the two SHA-256 values are read.
      Met 2026-12-30: `node src/cli/main.mjs --version` printed 0.32.0; the build wrote `images/01-overview.png`,
      SHA-256 `63608704ca3a2607a8a35f92699b77b2a65fb104859b66ca75c653a7aa569df6`, equal to the README image's.
- [x] 1.2 Name 0.32.0 in the README's caption. Done when the caption names 0.32.0 and the link to the model is
      unchanged.
      Met 2026-12-30: the caption reads "built by 0.32.0 from its model" and `git diff` shows no other line.

## 2. Checks

- [x] 2.1 `npm run check:docs` passes in the lane. Done when it exits 0.
      Met 2026-12-30: Markdownlint reports 0 issues.
