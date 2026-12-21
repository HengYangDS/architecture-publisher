# Tasks

## 1. Give the repository tools a presentation module

- [x] 1.1 Add `tools/presentation.mjs` with `say`, `sayJson` and `diagnose`, each writing one
      line through a defaulted stream parameter. Done when the module names no `console.` call
      and no `process.stdout.write` or `process.stderr.write`.
- [x] 1.2 Route the writes of `tools/checks/locked-pack.mjs`, `tools/checks/package.mjs`,
      `tools/ci/projection.mjs`, `tools/docs/references.mjs`, `tools/release/archive.mjs`,
      `tools/release/version.mjs`, `tools/supply/icons.mjs` and `tools/supply/likec4.mjs` through
      `say`, `sayJson` and `diagnose`. Done when the eight files name no direct write form and
      their focused tests pass.

## 2. Route the command line and the workers

- [x] 2.1 Add `writeOutput(text, stream = process.stdout)` to `src/cli/report.mjs` and call it
      from `src/cli/main.mjs`. Done when `src/cli/main.mjs` names no `process.stdout.write`.
- [x] 2.2 In `src/importers/likec4-worker.mjs` and `src/map/guide-parse-worker.mjs`, bind
      `const out = process.stdout;` and write the reply through `out`. Done when neither names
      `process.stdout.write` and their tests pass.

## 3. Fixtures, record and verify

- [x] 3.1 Copy `tools/presentation.mjs` in the fixtures that copy a tool file into a
      temporary tree: `tests/locked-pack.test.mjs`, `tests/version-source.test.mjs` and
      `tests/ci-projection.test.mjs`. Done when those three test files pass.
- [x] 3.2 Add one `### Changed` bullet under `## [Unreleased]` in `CHANGELOG.md` describing the
      route through the presentation modules. Done when `npm run check:docs` passes.
- [x] 3.3 Run `npm run check:static` and the focused tests on the changed files. Done when both
      exit 0.
- [x] 3.4 Run the ETHOS Screen Surface paradigm scan on the lane and record the result: 0
      `screen-output` and 0 `structured-logging` gaps. Done when the scan reports total 0.
