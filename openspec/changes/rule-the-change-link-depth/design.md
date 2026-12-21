## Context

`openspec/config.yaml` holds the rules OpenSpec loads for each artifact of a Change. Its `rules.design` says how a
design is written: the official template, architecture and tradeoffs, and keeping execution history with its
evidence owners. It does not say how a link to a repository file is written.

On 2026-12-21 two Changes in a row wrote their design's links at the archived depth, copied from the archived
`finish-page/design.md`; `archive-change` refused each with `archive_reference_target_outside_repository`. A file
under `openspec/changes/<change>/` is three levels below the repository root and needs `../../../docs/…`; the
archive tool rewrites the links to the archived depth when it archives the Change.

## Goals / Non-Goals

**Goals:**

- A Change's design states the depth of its links to repository files once, where OpenSpec reads it before the
  design is written.

**Non-Goals:**

- A check that refuses a link before the archive: `archive-change` already refuses a link that leaves the
  repository, and this rule states the positive contract.
- Changes to archived Changes or their links.

## Decisions

**The rule lives in `rules.design`, beside the other design artifact rules.** OpenSpec loads `rules.design` as
the design artifact's guidance; a rule kept in a person's memory or in an evidence note is not read at the moment
the design is written.

**The rule states the path from the Change's own directory and names the archive's rewrite.** A writer who copies
a link from an archived Change copies the rewritten depth; the rule gives the depth to write and why the archived
copy is not a model.

## Risks / Trade-offs

- None beyond a documentation edit. Rollback is the revert of this Change's commit.
