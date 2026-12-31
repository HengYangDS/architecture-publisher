## Context

Documents name source, test and tool paths in inline code. When a Change removes or renames a module, the
documents that name it go stale silently; three audits in a row found such references, and a research page's
dated record is the case where the old path is right and must stay. The check therefore needs two outcomes: a
path that is missing and undeclared fails, and a declared record of a path since removed passes.

## Goals / Non-Goals

Goals: a check over the documents that describe the product as it stands; a closed list of historical path
records, each with a reason; the seven stale pages corrected.

Non-goals: checking symbols or line numbers; scanning `openspec/` change material, the changelog or prose outside
inline code; adding a periodic audit.

## Survey

`tool-survey "docs path existence check test"` (2026-12-31) listed no installed skill, library package or CLI
that checks repository paths named in documents; the closest, the repository's own `tools/docs/references.mjs`,
checks only generated tables. The check is therefore built here.

## Decisions

- `tools/docs/paths.mjs --check [--root <repository>]` scans the same documents `check:docs` covers and any
  backticked token that begins with a tracked top-level directory. A token with a placeholder (`<`, `>`, `{`,
  `}`), a space or an ellipsis is not a path; a glob must match a file.
- `CHANGELOG.md` is left out: each of its entries records a release as it stood then.
- The allowlist is closed: every entry names its document, its path and a non-empty reason, a duplicate or an
  incomplete entry fails, and an entry whose path the checkout now holds fails as unused, so the list cannot
  outlive its cause.
- In the seven pages, a name that a rename changed becomes the current name with a `Reconciled 2026-12-31:`
  note; a section that the 2026-12-23 Change replaced gains its `Amended 2026-12-23:` note and is read as the
  record as it stood. Removed paths that a dated record still names go to the policy with that reason.

## Risks / Trade-offs

The scan is lexical: a path written without backticks, or starting from an unrooted short name, is not checked;
a path named in a code span for another purpose under a directory name is checked and may need a reason. The
check costs one Node process and reads markdown only.
