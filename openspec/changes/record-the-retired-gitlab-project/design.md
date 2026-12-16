## Context

See [proposal.md](proposal.md). Read on 2026-12-16 before the deletion: the GitLab project held 24 alpha tags and 18
alpha releases that GitHub did not, and 156 of the alpha releases' 167 asset links already answered 404 or 401. The
alpha tags are in the maintainer's checkout with their SSH signatures, and each tagged commit is an ancestor of
GitHub's `dev`. GitHub holds no alpha tag and no alpha release.

## Goals / Non-Goals

**Goals:**

- The requirement states what is kept and what is not, so no reader looks for an alpha release on a deleted project.

**Non-Goals:**

- Pushing the alpha tags to GitHub: the owner chose not to keep the GitLab alpha material.

## Decisions

- **Keep the rename's guarantees.** Commit history and signed tags still survive a rename; only the deleted GitLab
  project and the release assets leave the requirement.

## Risks / Trade-offs

- The signed alpha tags live in one checkout → losing it loses them; the tagged commits stay on GitHub.
