## Why

The 0.26.0 record dated the changelog's `Unreleased` section and removed the heading, and the proof refused it:
`repository_paradigm_changelog`, because a released changelog keeps an empty `## [Unreleased]` above the dated
section, as the 0.25.0 release does. The record's own tasks cannot be edited after its archive; the fix is a Change
of its own.

## What Changes

- `CHANGELOG.md` gains the empty `## [Unreleased]` heading above `## [0.26.0] - 2026-12-11`.

Out of scope: the 0.26.0 section's items, the version and its projections, and every other file.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The heading states no behaviour; `.openspec.yaml` sets `skip_specs: true`.

## Impact

`CHANGELOG.md` only.

Queue: `maintenance`.
