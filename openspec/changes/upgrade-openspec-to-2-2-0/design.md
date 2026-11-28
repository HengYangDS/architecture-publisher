## Context

See [proposal.md](proposal.md). The repository uses OpenSpec as a development tool only: `npm run check:spec` runs
`openspec validate --all --strict`. The lanes' propose, validation and archive run another copy, the one ETHOS bundles
(2.0.0 in 0.2.0-beta.12). The repository tracks no OpenSpec skill files, so `openspec update` has nothing to refresh.

## Goals / Non-Goals

**Goals:**

- The repository's specifications and Changes validate under OpenSpec 2.2.0.

**Non-Goals:**

- The `/openspec` skill router: the repository installs no OpenSpec skill.
- The OpenSpec that ETHOS bundles for the lanes: ETHOS moves it (the ETHOS product session was told on 2026-11-28).

## Decisions

1. Move the pin with npm's own install, exact as before.
   - Rests on: the pin is exact (`2.1.0`), and npm's release age of one day (`.config/npm/npmrc`) admits 2.2.0.
   - Chosen because: the lock moves by its owner's tool, and a resolution of the lock alone changed only OpenSpec's
     entry.
   - Applies to: `package.json` and `package-lock.json`.

## Risks / Trade-offs

- [`validate --strict` refuses a spec or Change that 2.1.0 accepted] → `npm run check:static` runs it in the work
  step; a refusal stops the lane before its commit. Before the lane, 2.2.0's strict validation passed on the 13 specs
  of dev d5395737 (2026-11-28 19:1x).
