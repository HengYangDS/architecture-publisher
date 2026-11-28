## Context

See [proposal.md](proposal.md). The publications took the same release earlier the same day with the recipe of the
ETHOS fleet session's DDWG rebind: declare, native `mise lock`, `mise install`, the locked console's `hook install`,
`ethos status` and `ethos lane project --check`.

## Goals / Non-Goals

**Goals:**

- The repository runs its hooks, proofs and lanes under ETHOS 0.2.0-beta.12.

**Non-Goals:**

- The repository's supported platforms: they are already linux-arm64, linux-x64 and macos-arm64, and the release
  reads them from the lock.

## Decisions

1. No `lockfile_platforms` setting.
   - Rests on: the lock already holds the three supported platforms only, and a dry run of native `mise lock` on a
     copy of `.config/mise` (2026-11-28 19:0x) changed ETHOS's three entries and nothing else.
   - Considered: the publications' setting, which they needed to drop the Windows entries.
   - Chosen because: the release's platforms stand once, in the lock; a second statement of them would be a copy.
   - Applies to: `.config/mise/config.toml`.
2. The rebind lands after 0.22.0 is published.
   - Rests on: `hook install` moves the runtime that every lane of the repository uses, and the release's proof and
     phases run under 0.2.0-beta.11.
   - Chosen because: one release proven and published under one runtime.
   - Applies to: when the lane starts.

## Risks / Trade-offs

- [0.2.0-beta.12 refuses a state the repository's lanes rely on] → `ethos status` and `ethos lane project --check`
  run under the new runtime before the commit; 0.2.0-beta.11 stays installed as the rollback.
