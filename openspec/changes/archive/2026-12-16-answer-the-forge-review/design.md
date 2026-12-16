## Context

See [proposal.md](proposal.md). The review read the change on its archived head `a3643022` and found no break; these
are its should-fix and must-fix items.

## Goals / Non-Goals

**Goals:**

- The projection and the format check read one Prettier policy for the same file.
- The references describe GitHub's hosted runners as they run.

**Non-Goals:**

- A protected run of `dev` before a release. GitHub runs the protected jobs on a tag; adding a dispatched rehearsal
  would change `verify.yml` and is the owner's decision, recorded here as a trade-off.
- Removing the shared keys that only the GitLab projection read (`verification.stage`, `verification.timeout`): they
  are where another peer would join, and GitHub ignores them.

## Decisions

- **Resolve the policy per projection.** `resolveConfig` matches overrides by the path it is given, so the projection
  passes each projection's own path, inside the loop after the path is validated.
- **Test the order the comment claims.** The first acceptance command's index must exceed the last preparation
  command's, on every platform and trust role.

## Risks / Trade-offs

- A release is first verified from scratch after its tag is pushed → `publish-npm` still waits for the tag's protected
  jobs, so npm is gated; the GitHub Release and the tag are not. Before 2026-12-16 the GitLab protected jobs ran on
  `dev` through the API first.
