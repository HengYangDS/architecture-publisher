## Context

See [proposal.md](proposal.md). cross-spawn enters the lock through three development dependencies. OpenSpec 2.2.0
pins it exactly (`7.0.6`), so a resolution of the lock alone does not move it, and 2.2.0 is OpenSpec's latest release
(`npm view @fission-ai/openspec dist-tags`, 2026-12-01).

## Goals / Non-Goals

**Goals:**

- The lock holds no cross-spawn release that the advisory names, and npm's audit of the lock reports no finding.

**Non-Goals:**

- OpenSpec's own pin, which its maintainers move.
- ETHOS's own lock, which the ETHOS product session moves.

## Decisions

1. Override cross-spawn to 7.1.2 in `package.json`, exact like the repository's other overrides.
   - Rests on: npm applies an override over a dependency's exact pin; 7.1.2 is the latest 7.x release, published on
     2026-11-29 03:57 UTC, which npm's release age of one day (`.config/npm/npmrc`) admits; its dependencies are
     7.0.6's. 8.0.0, the latest major release, lies outside the `^7.0.6` that ESLint and foreground-child declare;
     7.1.2 stays within it.
   - Considered: accepting the finding with an expiry, since it concerns batch files on Windows only. A fixed release
     exists, and an accepted finding is a risk that someone must renew; the override removes it.
   - Considered: waiting for an OpenSpec release that accepts a fixed cross-spawn. None existed on 2026-12-01, and
     until one does no lane of the repository can pass its proof.
   - Applies to: `package.json` and `package-lock.json`. The override goes with the Change that takes an OpenSpec
     release whose own range admits a fixed cross-spawn.

## Risks / Trade-offs

- [7.1 spawns a command differently from 7.0.6] → the work step runs `npm run check:static`, whose ESLint and strict
  OpenSpec validation spawn through it, and the proof runs the tests under c8, whose foreground-child spawns through
  it. 7.1.0's fix concerns the escaping of a batch file's arguments on Windows.
