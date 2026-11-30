## Context

See [proposal.md](proposal.md). 0.23.0 was recorded by a lane of its own (`record-0-23-0`, 2026-11-29); the release
chain reads the head this lane publishes on `dev`, and before its tag builds every published work with that head.

## Goals / Non-Goals

**Goals:**

- `dev` states the version the release publishes, and the changelog dates it.

**Non-Goals:**

- The release itself: it runs after this lane, on the owner's word.
- Moving the published works to 0.24.0: their pins stay as they are.

## Decisions

1. A release now, while the queue's current item waits on the owner.
   - Rests on: the owner's answer of 2026-11-30 to the maintainer's recommendation to release now rather than at the
     close of the current item, since 0.23.0 ships 62 carried works without their notices.
   - Considered: a release at the close of the current item.
   - Chosen because: the owner chose it; the notices reach the published package without waiting on a decision that
     has no date.
   - Applies to: this Change.
2. 0.24.0, a minor version.
   - Rests on: the contract's Evolution makes a change of an existing delivery's bytes a breaking release; under
     1.0.0 a breaking release raises the minor version, and Lucide 1.83.0 redraws 49 icons a model may name.
   - Considered: none other.
   - Chosen because: the version scheme states it.
   - Applies to: `VERSION`.

## Risks / Trade-offs

- A version recorded on `dev` and not yet released states what no channel holds until the release runs; the
  release starts as soon as this lane's `dev` is green.
