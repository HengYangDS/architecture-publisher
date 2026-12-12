## Context

A release is recorded before it is cut: `VERSION` and the changelog state the version and its notes, and the tag
follows from the recorded head. The one item since 0.26.0 stands under `Unreleased`. A released changelog keeps an
empty `## [Unreleased]` above its dated section; the 0.26.0 record dropped it and needed a second Change.

## Goals / Non-Goals

**Goals:**

- 0.26.1's notes state the fix a reader of the release needs, as `Unreleased` already holds it.

**Non-Goals:**

- Any source change; the release records and tags what the lane already holds.
- A spec delta: `skip_specs: true`.

## Decisions

**A patch release.** The change fixes a refusal and changes no interface or file a delivery holds beyond the
strip length its manifest already records, so the version is 0.26.1.

**The section is dated on the day it is cut, and `Unreleased` stays.** Dating once, on the release day, avoids a
re-dating Change; keeping the empty heading avoids the paradigm gate's refusal that 0.26.0 met.

## Risks / Trade-offs

- A note that overstates what the tag holds → the item names the Change that landed, and the proof runs on the
  recorded head.

## Migration Plan

None. Rollback is the revert of this Change's commit before the tag is cut.
