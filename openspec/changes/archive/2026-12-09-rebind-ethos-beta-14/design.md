## Context

See [proposal.md](proposal.md). The change moves one supply declaration, in the order the earlier
0.2.0-beta.11 and 0.2.0-beta.12 binds used: replace the rows, lock them natively, record the move, and let the
repository's check and the full proof decide the exact head. What only this repository's own reading can show is
whether its declaration and lock still trail the runtime that every lane of the family already runs.

## Goals / Non-Goals

**Goals:**

- Declare and lock ETHOS 0.2.0-beta.14 for linux-arm64, linux-x64 and macos-arm64.
- Keep the lock at version 3 with the same three platforms and no other change.
- Record the move once, under `Unreleased`.

**Non-Goals:**

- Binding the runtime: the installed selection already names 0.2.0-beta.14 as current and 0.2.0-beta.12 as the
  rollback, and `hook install` is an effect of a Change that moves the runtime, not of this one.
- Moving any other tool, pipeline, gate, specification or Skill.
- Answering the paradigm obligations a later release reports, each of which changes a file readers see first.

## Decisions

- Copy the release's own rows into the `[tools."http:ethos"]` table, the form the repository holds, and verify
  each archive checksum against the digest the release publishes. Alternative considered: the declaration
  another governed repository already binds; used only as a cross-check, since a copy of a copy carries its
  errors.
- Relock with native `mise lock` rather than editing `.config/mise/mise.lock` by hand. The lock is the
  declaration's derived artifact, and one writer owns it.
- Leave the runtime selection untouched. `ethos status --json` reports the 0.2.0b14 runtime as current and names
  the 0.2.0b12 runtime as the rollback, so this Change aligns the declaration with what the lanes already run.
- Record the move in the `Unreleased` section that already carries the supply's moves, rather than opening a
  second entry for one release.

## Risks / Trade-offs

- [A gate passes under 0.2.0-beta.12 and fails under 0.2.0-beta.14] → The repository's check and the full proof
  decide on this lane's head. A failure is repaired at its owner; if the release itself is at fault, a later
  Change restores the 0.2.0-beta.12 rows and re-binds the retained rollback runtime.
- [The lock writes a different platform set] → Compare it with the declared three after locking; a differing set
  refuses the lock task rather than landing.
- [The checksums differ from the published ones] → `mise lock` and the supply check both read the declaration;
  a mismatch stops the lock before any commit.

## Migration Plan

Replace the rows, lock natively, record the move, run the check and the full proof on the lane head, publish the
proposal ref, read its run, land, publish the accepted ref, and retire the proposal ref. To roll back before
landing, restore the 0.2.0-beta.12 rows and relock; after landing, bind the retained 0.2.0-beta.12 runtime from a
Work Lane with `hook install --runtime <0.2.0-beta.12 runtime> --reason <text>` in a new Change.
