## Why

The independent review of `publish-on-github-only` found that the projection reads its formatter settings through a
file that is not the one it writes, that two references describe the GitLab guests' kept caches as if GitHub's
hosted runners kept them, that a release no longer runs the protected jobs before its tag and nothing says so, and
that the archived Change ticks a task whose condition its own record says was not met.

## What Changes

- `tools/ci/projection.mjs` resolves Prettier's settings for each projection's own path, so an override that the
  format check applies to a workflow file applies to the projection too.
- `tests/ci-projection.test.mjs` holds the order its comment states: every acceptance command runs after the last
  preparation command.
- The configuration and development references state what a hosted job keeps (Archify's answers, in review jobs) and
  when a release is first verified from scratch (on its tag, before npm publishes).
- `CHANGELOG.md` records the removal under `### Removed`.
- The archived Change's task 3.1 states the condition that was met, and its design drops the drafting history and
  records the release-verification trade-off.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None; `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `tools/ci/projection.mjs`, `tests/ci-projection.test.mjs`, `docs/reference/configuration.md`,
`docs/reference/development.md`, `CHANGELOG.md`, and the archived `publish-on-github-only` design and tasks.
`.github/workflows/verify.yml` does not change.

Queue: maintenance.
