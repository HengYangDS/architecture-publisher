## Context

See [proposal.md](proposal.md). 0.22.0 was recorded by a lane of its own (`record-0-22-0`, 2026-11-28); the release
chain reads the head this lane publishes on `dev`, and before its tag builds every published work with that head.

## Goals / Non-Goals

**Goals:**

- `dev` states the version the release publishes, and the changelog dates it.

**Non-Goals:**

- The release itself: it runs after this lane, on the owner's word.
- The supply chain's move to its latest stable releases, which the owner asked of every governed repository on
  2026-11-29 and which follows this release in its own lane.

## Decisions

1. A release now, with the two blank-space Changes and the fix landed.
   - Rests on: the owner's answer of 2026-11-29 to the maintainer's recommendation to release once
     `set-the-reading-above-a-blank-figure` had landed.
   - Considered: no release until the supply chain has moved.
   - Chosen because: the owner chose it; the fix reaches readers without waiting on the supply's lanes.
   - Applies to: this Change.
2. 0.23.0, a minor version.
   - Rests on: the contract's Evolution makes a change of an existing delivery's bytes a breaking release; under
     1.0.0 a breaking release raises the minor version, and four plates of the published works change.
   - Considered: none other.
   - Chosen because: the version scheme states it.
   - Applies to: `VERSION`.

## Risks / Trade-offs

- A version recorded on `dev` and not yet released states what no channel holds until the release runs; the
  release starts as soon as this lane's `dev` is green.
