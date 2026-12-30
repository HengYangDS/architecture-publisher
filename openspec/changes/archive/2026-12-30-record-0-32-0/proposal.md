## Why

The owner asked on 2026-12-30 to cut publisher 0.32.0 from `dev` (「发版，按 0.32.0 起」). `dev` holds 71 commits
beyond `main` 0.31.1: the repository section's four pages redrawn as figures, the section named with its four
questions in the contents, the history lanes grouped by series, the wrapped carrier rows, two ETHOS pin locks
(0.3.0-beta.2 and 0.3.0-beta.3), and the documentation audit and objective-prose revisions. A release is recorded
before it is cut.

## What Changes

- `VERSION` becomes 0.32.0, with the version tool's projections in `package.json` and `package-lock.json`.
- The changelog's six `### Changed` items under `Unreleased` become its `## [0.32.0] - 2026-12-30` section, under
  an empty `## [Unreleased]` heading, and the `[0.32.0]` link joins the links above `[0.31.1]`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. A release records and cuts; every requirement the release carries already landed with its own change, so
`.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `VERSION`, `package.json`, `package-lock.json`, `CHANGELOG.md` and this change's record. No source or test.

Queue: `maintenance`.
