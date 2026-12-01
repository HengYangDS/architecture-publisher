## Context

See [proposal.md](proposal.md). 0.24.0 was recorded by a lane of its own (`record-0-24-0`, 2026-11-30); the release
chain reads the head this lane publishes on `dev`, and before its tag builds every published work with that head.

## Goals / Non-Goals

**Goals:**

- `dev` states the version the release publishes, and the changelog dates it.
- The changelog's 0.24.0 section no longer contradicts itself.

**Non-Goals:**

- The release itself: it runs after this lane, on the owner's word.
- The release notes of v0.24.0 on GitHub and GitLab: they are published text, changed only on the owner's word, and
  they stay as published.
- Moving the published works to 0.25.0: their pins stay as they are; the publisher's own work moves after the release
  in a lane of the works' repository.
- A check that reads one release's entries against each other: none is built here.

## Decisions

1. A release now, while the queue's current item has one step left.
   - Rests on: the owner's answer of 2026-12-01 to the maintainer's recommendation to release now; a census of the
     82 published plates on 0.24.0's source and on `dev`'s found 16 set at a larger type step and 8 wired better, none
     smaller or worse.
   - Considered: a release once the queue's item `compositions` closes.
   - Chosen because: the owner chose it; the works gain the three changes without waiting on the item's last step,
     which changes no plate.
   - Applies to: this Change.
2. 0.25.0, a minor version.
   - Rests on: the contract's Evolution makes a change of an existing delivery's bytes a breaking release, and the
     manifest no longer records `bands`, `unbanded`, `sides`, `unsided` or `justified`; under 1.0.0 a breaking release
     raises the minor version.
   - Considered: none other.
   - Chosen because: the version scheme states it.
   - Applies to: `VERSION`.
3. The 0.24.0 section corrected in place.
   - Rests on: its Lucide item was written while LikeC4's language services were still at 1.60.0, and a later Change
     of the same release moved them to 1.61.1, as the section's first item says; `package.json` at `v0.24.0` holds
     1.61.1 and the same runtime dependencies as `v0.23.0`.
   - Considered: a line under 0.25.0 that corrects the earlier entry.
   - Chosen because: a changelog states what each release holds; a reader of 0.24.0 should not meet two versions of
     one package there, and the correction removes words without adding a claim.
   - Applies to: `CHANGELOG.md`.

## Risks / Trade-offs

- A version recorded on `dev` and not yet released states what no channel holds until the release runs; the
  release starts as soon as this lane's `dev` is green.
- The published v0.24.0 release notes keep the contradictory clause until the owner says otherwise.
