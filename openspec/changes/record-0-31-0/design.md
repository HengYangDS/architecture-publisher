## Context

A release is recorded before it is cut: `VERSION` and the changelog state the version and its notes, and the tag
follows from the recorded head. Since 0.30.0 `Unreleased` has gathered the rebuilt page (the model's spine; the
reading, structure, history in time, change between two pins and opened part pages), the page styles of the house
(`register`, `drawing`, `monograph`, `swiss`, `notebook`, `terminal`, with `signature` retired), the one figure grid,
the card that holds its part's name, strip and kind, and the delivery laid out by kind. Seven items are breaking. A
released changelog keeps an empty `## [Unreleased]` above its dated section.

## Goals / Non-Goals

**Goals:**

- 0.31.0's notes state what a reader of the release needs, as `Unreleased` already holds them.
- Every channel CONTRIBUTING names carries the release: the GitHub Release with its archives and declaration, the
  npm package, and `Formula/archpub.rb` in the Homebrew tap.

**Non-Goals:**

- Any source change; the release records and tags what `dev` already holds.
- The works' pins at 0.31.0: each work moves its pin as its own change.

## Decisions

**A minor release.** Before 1.0.0 this project takes an incompatible change as a minor step, as 0.30.0 did; the
entries name each breaking change and how a work meets it.

**What the release is cut on.** The full proof runs on the archived head under one host ticket; the accepted head is
tagged with SSH signing and the tag reaches GitHub, as 0.30.0 did. The archives are packed from an install
`mise run bootstrap` made at the tag's package, as CONTRIBUTING states.

## Risks / Trade-offs

- A work whose guide or model relies on `signature`, on the figure grid before 0.31.0, on a plate record's `type`
  size, or on a delivery laid out by extension sees the breaking items' refusals or changed output → the changelog's
  breaking items state each change and what it accepts.
- A work that pins 0.30.0 stays on it until its own pin change; the tap, npm and GitHub must all serve 0.31.0 before
  the release is called finished → each channel is read back after publication.
