## Why

The `product-identity` specification still requires the GitLab project to be renamed only through a bounded migration
and immutable alpha.7 release evidence to be kept. On 2026-12-16 the owner chose to publish to GitHub alone and to
delete the GitLab project without keeping its alpha releases; the owner then approved amending the requirement.

## What Changes

- The `History-preserving repository rename` requirement names the GitHub repository in place of the GitLab project
  and no longer promises immutable alpha.7 release evidence.
- Its scenario on historical release content reads an alpha.7 tag in the maintainer's checkout, its commit in GitHub's
  history, and states that the GitLab release notes and assets are not kept.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `product-identity`: the history-preserving rename requirement.

## Impact

Changed: `openspec/specs/product-identity/spec.md` when the Change is archived. No code or release changes; the 24
alpha tags stay off GitHub.

Queue: maintenance.
