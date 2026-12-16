# Tasks

## 1. Code

- [x] 1.1 `tools/ci/projection.mjs` resolves Prettier's settings for each projection's path. Done when
      `node tools/ci/projection.mjs --check` passes.
      Met 2026-12-16: it passes, and refuses when a `*.yml` override is added to `prettier.toml`.
- [x] 1.2 `tests/ci-projection.test.mjs` asserts that acceptance follows preparation. Done when the file passes.
      Met 2026-12-16: 8 of 8 pass.

## 2. Documents

- [x] 2.1 The two references, the changelog and the archived Change's design and tasks carry the review's answers.
      Done when `npm run check:format` and `openspec validate --strict` pass.
      Met 2026-12-16: both pass (14 of 14 OpenSpec items).

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket.
