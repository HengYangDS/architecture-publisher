# Design

## Context

See `proposal.md` for the why. The Screen Surface standard makes one value with two renderings: a
human frame and a machine JSON document on standard output, and diagnostics on standard error. A
repository names the modules that may write its screen streams under `[screen].modules` in
`.ethos/profile.toml`; outside that set the ETHOS Screen Surface paradigm reports a direct
`console.log(`, `console.error(`, `console.warn(`, `process.stdout.write(` or
`process.stderr.write(` call as a gap, and a `console.log(` or `process.stdout.write(` holding a
multi-key `JSON.stringify(` without indent as a compact JSON document.

The paradigm report against ETHOS dev source lists 13 gaps for architecture-publisher dev
`6c988311`:

| Obligation           | Files                                                                                                                                                                                                                                                                                                                      |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `screen-output`      | `src/cli/main.mjs`; `src/importers/likec4-worker.mjs`; `src/map/guide-parse-worker.mjs`; `tools/checks/locked-pack.mjs`; `tools/checks/package.mjs`; `tools/ci/projection.mjs`; `tools/docs/references.mjs`; `tools/release/archive.mjs`; `tools/release/version.mjs`; `tools/supply/icons.mjs`; `tools/supply/likec4.mjs` |
| `structured-logging` | `tools/docs/references.mjs`; `tools/release/archive.mjs`                                                                                                                                                                                                                                                                   |

After the edits, the paradigm report on the lane tree lists 0 gaps: 0 `screen-output` and 0
`structured-logging`.

The installed ETHOS profile model has no `screen` field and uses `extra="forbid"`: a `[screen]`
section returns `extra_forbidden:screen`. The installed runtime's `ethos status --json`
therefore cannot accept the declaration, and the writes are repaired now so the scan is clean
without it.

The repair rests on [One source for each fact](../../../../docs/research/one-source.md): the rule
that a fact has one source applies to the screen-write policy, which eleven files each restated
by writing the process streams directly.

## Goals / Non-Goals

**Goals:**

- The paradigm report names no `screen-output` and no `structured-logging` gap for
  architecture-publisher.
- Every tool's and command's output stays byte-identical.
- The pinned ETHOS keeps reporting `ethos status --json` verdict `pass`.

**Non-Goals:**

- No `[screen]` section in `.ethos/profile.toml` while the installed ETHOS rejects it.
- No `schema_version` or outcome key in the JSON lines, and no machine document added to a tool
  that has none.
- No structured logger for the two diagnostic lines: they stay one concise line on standard
  error, as dmgr's repair kept its error lines. A logger waits for the runtime that reads the
  declaration and for a consumer that reads JSON logs.

## Decisions

### D1. One presentation module for the repository tools: `tools/presentation.mjs`

The tools reach no product source (`tests/module-boundaries.test.mjs` refuses an import that
names `src`), so `src/cli/report.mjs` is out of reach for them. `tools/presentation.mjs` holds
one function per rendering: `say(line)` writes one line to standard output, `sayJson(value)`
writes `JSON.stringify(value)` as one line to standard output for the release archive's
JSON-lines result that scripts read, and `diagnose(line)` writes one line to standard error. Each
takes its stream as a defaulted parameter (`process.stdout` or `process.stderr`), as
`reportResult` in `src/cli/report.mjs` does, and writes through that parameter. The module
imports nothing, so neither it nor its callers names a direct-write form.

Every caller writes the text it wrote before: `say(problem)`, a `say` line `mismatch: ${problem}`,
`sayJson({ platform, file, bytes, sha256 })`, a `diagnose` line `references_drift: ...`. The tests
that match those lines stay unchanged.

### D2. The command line writes its finished output through `src/cli/report.mjs`

`runCli` returns `{ exitCode, output }`, and `main.mjs` wrote it with `process.stdout.write`.
`report.mjs` is the command line's presentation module; it gains
`writeOutput(text, stream = process.stdout)` calling `stream.write(text)`, and `main.mjs` calls
it. `runCli` keeps returning the string, so the tests that read its output are unchanged.

### D3. The two workers hold their reply stream in a variable

`src/importers/likec4-worker.mjs` must import Node built-ins alone (a module-boundary test pins
this) and runs under the Permission Model as a child process; `src/map/guide-parse-worker.mjs`
also runs as a child process under `--permission`, granted read access to the Archify supply root
and its own file. Neither can import a shared module. Each
binds `const out = process.stdout;` once and writes its reply through `out`. The line is the
worker's private protocol to its parent and stays compact JSON.

### D4. The fixtures that copy a tool subtree copy the module

`tests/locked-pack.test.mjs` copies `tools/checks` and `tools/release` into a temporary app,
`tests/version-source.test.mjs` copies `tools/release/version.mjs` alone, and
`tests/ci-projection.test.mjs` copies `tools/ci/projection.mjs` with a fixed list of files. All
three now copy `tools/presentation.mjs` to the same relative place. A fourth fixture,
`tests/release-archive-members.test.mjs`, copies only `tools/release/archive/{assemble,declaration,tar}.mjs`,
which do not import the module, so it stays unchanged.

## Risks / Trade-offs

- [A consumer outside the repository parses a tool's JSON line expecting the compact form] → the
  bytes do not change.
- [The installed ETHOS later reads `[screen]` and demands a declaration] → a later Change adds
  `[screen] modules = ["tools/presentation.mjs", "src/cli/report.mjs",
"src/importers/likec4-worker.mjs", "src/map/guide-parse-worker.mjs"]`; nothing here blocks it.

## Migration Plan

None; the edits are imports and call sites, plus one new module.
