# Proposal: Route Every Screen Write Through the Presentation Modules

## Why

The Screen Surface standard of the product design contract makes a command's result one value
with two renderings, written by the repository's presentation module. The repository paradigm
reports a direct write to standard output outside the modules declared under `[screen].modules`
in `.ethos/profile.toml` as `screen-output`, and a direct write to standard error as
`structured-logging`.

The ETHOS paradigm report for architecture-publisher dev `6c988311` lists 13 gaps: 11
`screen-output` and 2 `structured-logging`, in 11 files: `src/cli/main.mjs`,
`src/importers/likec4-worker.mjs`, `src/map/guide-parse-worker.mjs`,
`tools/checks/locked-pack.mjs`, `tools/checks/package.mjs`, `tools/ci/projection.mjs`,
`tools/docs/references.mjs`, `tools/release/archive.mjs`, `tools/release/version.mjs`,
`tools/supply/icons.mjs` and `tools/supply/likec4.mjs`. The installed ETHOS profile model has no
`[screen]` section and rejects one with `extra_forbidden:screen`, so the declaration cannot enter
`.ethos/profile.toml` yet; this Change clears every gap by routing the writes through the
repository's presentation modules.

## What Changes

- `tools/presentation.mjs` becomes the repository tools' presentation module: `say(line)` writes
  one result line to standard output, `sayJson(value)` one compact JSON line, and `diagnose(line)`
  one diagnostic line to standard error. The eight tools under `tools/` write through it instead
  of `console.log`, `console.error`, `process.stdout.write` and `process.stderr.write`. Every
  line stays byte-identical.
- `src/cli/report.mjs` gains `writeOutput(text, stream)`, the one writer of the command line's
  finished output; `src/cli/main.mjs` calls it instead of `process.stdout.write`.
- The two workers, `src/importers/likec4-worker.mjs` and `src/map/guide-parse-worker.mjs`, bind
  their reply stream once in a variable: each runs as a child process that cannot import a
  shared module, and their stdout line is a private protocol to the parent process. The bytes do
  not change.
- The three test fixtures whose copied tool imports the module, `tests/locked-pack.test.mjs`,
  `tests/version-source.test.mjs` and `tests/ci-projection.test.mjs`, copy
  `tools/presentation.mjs` with it. `tests/release-archive-members.test.mjs` copies only
  `tools/release/archive/{assemble,declaration,tar}.mjs`, which do not import the module.
- `CHANGELOG.md` records the change under `## [Unreleased]`.

Out of scope: `[screen].modules` in `.ethos/profile.toml`, which waits for the ETHOS release that
reads it; `schema_version` and an outcome key in the tools' JSON lines; and a structured logger
for the two diagnostic lines, which stay one concise line on standard error as in dmgr's repair.

## Capabilities

### New Capabilities

None; `skip_specs: true` applies because no accepted capability's requirement changes.

### Modified Capabilities

None.

## Impact

- `tools/presentation.mjs` (new), `tools/checks/{locked-pack,package}.mjs`,
  `tools/ci/projection.mjs`, `tools/docs/references.mjs`,
  `tools/release/{archive,version}.mjs`, `tools/supply/{icons,likec4}.mjs`
- `src/cli/{main,report}.mjs`, `src/importers/likec4-worker.mjs`,
  `src/map/guide-parse-worker.mjs`
- `tests/{locked-pack,version-source,ci-projection}.test.mjs`, `CHANGELOG.md`

Queue: `command-line`.
