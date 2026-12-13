## Context

A release is recorded before it is cut: `VERSION` and the changelog state the version and its notes, and the tag
follows from the recorded head. One item stands under `Unreleased`: the portrait booklet leaves the product. A
released changelog keeps an empty `## [Unreleased]` above its dated section.

The record shares its lane with `set-the-portrait-edition-aside`, archived before it, as 0.27.0's record shared
`take-archify-3-3-5`'s; the queue test reads the lane's whole diff against its base as the active Change's, and that
diff holds the drawing the booklet's removal touched. The record therefore names the item it releases,
`landscape-and-page`, not `maintenance`, and rests where that item rests: the committee of 2026-11-18
(`docs/research/edition-carriers-committee-2026-11-18.md`) and `docs/research/portrait-page-form.md`.

## Goals / Non-Goals

**Goals:**

- 0.28.0's notes state what a reader of the release needs, as `Unreleased` already holds it.

**Non-Goals:**

- Any source change; the release records and tags what the lane already holds.
- A spec delta: `skip_specs: true`.

## Decisions

**A minor release.** `--media booklet` is refused where 0.27.0 delivered a booklet, which is an incompatible change;
before 1.0.0 this project takes an incompatible change as a minor step, as 0.25.0 and 0.22.0 took theirs.

**The item is marked finished here.** The contract's queue marks an item finished in the Change that finishes it;
`set-the-portrait-edition-aside` left `landscape-and-page` open, so this record marks it, with the evidence that
Change's tasks hold (the twelve works' plates and pages equal byte for byte with 0.27.0's).

**What the release is cut on.** The full proof runs on the archived head under one host ticket; the accepted head is
tagged with SSH signing and reaches both Forges and the package's channels, as 0.27.0 did.

## Risks / Trade-offs

- A note that overstates what the tag holds → the item names the Change that landed, and the proof runs on the
  archived head.
- Two active Changes in one lane confuse ETHOS's change resolution → `set-the-portrait-edition-aside` is archived
  before this record is committed, so the lane holds one active Change at a time.

## Migration Plan

None. Rollback is the revert of this Change's commit before the tag is cut.
