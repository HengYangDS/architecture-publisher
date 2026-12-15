## Context

A release is recorded before it is cut: `VERSION` and the changelog state the version and its notes, and the tag
follows from the recorded head. `Unreleased` holds two items, both from the queue item `palettes-and-styles`: the four
research palettes added by `take-in-the-research-palettes`, and the style file that `move-style-beside-the-model`
moves a model's look into. A released changelog keeps an empty `## [Unreleased]` above its dated section.

The record shares its lane with `move-style-beside-the-model`, archived before it, as 0.28.0's record shared
`set-the-portrait-edition-aside`'s. The queue test reads the lane's whole diff against its base as the active
Change's, and that diff holds the model's source, so the record names the item it releases, `palettes-and-styles`, not
`maintenance`. It rests where the Change it releases rests: `docs/research/one-source.md`.

## Goals / Non-Goals

**Goals:**

- 0.29.0's notes state what a reader of the release needs, as `Unreleased` already holds them: the format change and
  how a version 4 model is migrated.

**Non-Goals:**

- Any source change; the release records and tags what the lane already holds.
- Marking `palettes-and-styles` finished: its third part, further house styles, is not built.
- A spec delta: `skip_specs: true`.

## Decisions

**A minor release.** A version 5 model refuses the fields a version 4 model states, and 0.29.0 reads no version 4
model; before 1.0.0 this project takes an incompatible change as a minor step, as 0.28.0 and 0.25.0 took theirs.

**What the release is cut on.** The full proof runs on the archived head under one host ticket, and `dev`'s protected
GitLab pipeline passes on it; the accepted head is tagged with SSH signing and reaches both Forges and the package's
channels, as 0.28.0 did.

## Risks / Trade-offs

- A reader on 0.28.0 who upgrades finds every version 4 model refused → the changelog's breaking item names
  `archpub migrate`, which writes the style file and the version 5 model.
- Two active Changes in one lane confuse ETHOS's change resolution → `move-style-beside-the-model` is archived before
  this record is committed, so the lane holds one active Change.

## Migration Plan

None for the release itself. Rollback is the revert of this Change's commit before the tag is cut.
