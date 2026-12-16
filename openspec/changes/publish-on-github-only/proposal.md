## Why

The owner asked on 2026-12-16 that the repository keep its GitHub end and drop its GitLab end
(「archpub 的 gitlab 远端也清除吧」), after the same choice for the publisher's works. The local checkout already has
no `gitlab` remote, so the GitLab peer the release declares can no longer be reached, and every GitLab line in the
CI declaration, its projection and its tests describes a pipeline that will not run again.

## What Changes

- **BREAKING** `.ethos/release.toml` declares GitHub as the only publication peer.
- `.config/ci/pipeline.cue` keeps the shared graph and the GitHub peer; the GitLab peer and its projection are
  removed, so `npm run check:ci` checks `.github/workflows/verify.yml` alone.
- `.gitlab-ci.yml`, the `.gitlab/` issue and merge request templates, and `.config/ci/linux/` (the runner image and
  the Mise checksum only the GitLab Linux job used) are deleted.
- `tools/ci/projection.mjs`, `tests/ci-projection.test.mjs`, the configuration and development references, the
  contributing guide and the changelog follow.

The product's support for GitLab-hosted models is unchanged: `repo_provider`, the browse templates for
`gitlab.com` and self-hosted GitLab, and the Archify supply's GitLab attachment stay as they are. Archived Changes and
research records keep what they say about the GitLab pipeline at their date.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. No accepted requirement names the repository's Forges as peers, so `.openspec.yaml` sets `skip_specs: true`.
The product-identity requirement keeps commit history, signed tags and alpha.7 evidence; history and tags are on
GitHub and in this checkout, and this Change does not touch the GitLab project that holds the alpha Releases.

## Impact

Changed: `.ethos/release.toml`, `.config/ci/pipeline.cue`, `tools/ci/projection.mjs`, `tests/ci-projection.test.mjs`,
`docs/reference/configuration.md`, `docs/reference/development.md`, `docs/research/one-source.md`, `CONTRIBUTING.md`
and `CHANGELOG.md`. Deleted: `.gitlab-ci.yml`, `.gitlab/`, `.config/ci/linux/`. No product source.

Queue: maintenance.
