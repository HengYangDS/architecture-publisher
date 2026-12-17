## Why

The owner asked on 2026-12-17 to cut publisher 0.30.0 (「发」) after the pre-release check of the dev publisher
against the six works in architecture-publications passed for both languages. `dev` holds eleven commits beyond
`main` 0.29.0, two of them breaking. A release is recorded before it is cut.

## What Changes

- `VERSION` becomes 0.30.0, with the version tool's projections in `package.json` and `package-lock.json`.
- The changelog's `Unreleased` items become its 0.30.0 section, dated 2026-12-17, under an empty `## [Unreleased]`
  heading, and the release's link joins the links: the GitHub-only publication, the retired GitLab record in
  `product-identity`, the ETHOS pin through GitHub, and the refusal of a guide range that its file does not hold.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. A release records and cuts; no capability's behaviour changes, so `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `VERSION`, `package.json`, `package-lock.json` and `CHANGELOG.md`. No source or test.

Queue: maintenance.
