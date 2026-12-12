## Context

A release is recorded before it is cut: `VERSION` and the changelog state the version and its notes, and the tag
follows from the recorded head. Two items stand under `Unreleased`: the bundled Archify moves from 3.3.0 to 3.3.5,
and the release tools now refuse a package archive that does not match its checkout and lock. A released changelog
keeps an empty `## [Unreleased]` above its dated section.

## Goals / Non-Goals

**Goals:**

- 0.27.0's notes state what a reader of the release needs, as `Unreleased` already holds it.

**Non-Goals:**

- Any source change; the release records and tags what the lane already holds.
- A spec delta: `skip_specs: true`.

## Decisions

**A minor release.** The bundled Archify moves to a new stable upstream version and one measured view's diagram
changes with it, which is more than a fix; the pack check is a fix that ships in the same release. Pre-1.0 versions
in this project treat an upstream dependency move as a minor step (0.26.0 took the previous supply move), and 0.26.1
was a patch because it only fixed a refusal.

**What the release is cut on.** The workflow because it was decided on 2026-11-23: the full proof runs on the
archived head under one host ticket; the accepted head is tagged with SSH signing and reaches both Forges and the
package's channels.

## Risks / Trade-offs

- A note that overstates what the tag holds → the items name the Changes that landed, and the proof runs on the
  archived head.
- Two active Changes in one lane confuse ETHOS's change resolution → the feature Change is archived before this
  record is committed, so the lane holds one active Change at a time.

## Migration Plan

None. Rollback is the revert of this Change's commit before the tag is cut.
