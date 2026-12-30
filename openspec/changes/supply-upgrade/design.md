## Context

C-48 moves every governed repository's pinned third-party supply to its latest stable release,
respecting the 24-hour release age (R-1). All five target releases are older than 24 hours
(openspec 2.5.0 on 2026-12-29, clack 1.9.1 and knip 6.59.0 on 2026-12-27,
@likec4/language-services 1.62.0 on 2026-12-16, opentype.js 2.0.2 on 2026-12-12).

## Goals / Non-Goals

Goals: raise the five pinned devDependency versions and install them. Non-goals: changing tool
pins, the ETHOS pin or source code.

## Decisions

- Move each pin to the latest stable release and install through npm so the lock follows the
  manifest.

## Risks / Trade-offs

openspec 2.5.0 and @likec4/language-services 1.62.0 are minor releases; the repository's own
checks decide whether they pass.
