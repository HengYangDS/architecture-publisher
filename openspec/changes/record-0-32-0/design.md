## Context

A release is recorded before it is cut: `VERSION` and the changelog state the version and its notes, and the tag
follows from the recorded head. Since 0.31.1 `Unreleased` has gathered the repository section's redrawn pages
(structure tree, opened part with its citing relations, history river and change cards, with the optional model
lists `history` and `changes`), the named section and its questions in the contents, the history lanes grouped by
series, the wrapped carrier rows, the ETHOS pin locks at 0.3.0-beta.2 and 0.3.0-beta.3, and the documentation
rework. A released changelog keeps an empty `## [Unreleased]` above its dated section.

## Goals / Non-Goals

**Goals:**

- 0.32.0's notes state what a reader of the release needs, as `Unreleased` already holds them.
- Every channel CONTRIBUTING names carries 0.32.0: the GitHub Release with its archives and declaration, the npm
  package, and `Formula/archpub.rb` in the Homebrew tap.

**Non-Goals:**

- Any source change; the release records and tags what `dev` already holds.
- The works' pins at 0.32.0: each work moves its pin as its own change.

## Decisions

**A minor release.** `dev` changes the output of the repository section's pages and adds two refusal codes and the
model's optional `history` and `changes` lists; before 1.0.0 this project takes an incompatible change as a minor
step, as 0.31.0 did.

**What the release is cut on.** The full proof runs on the archived head under one host ticket; the accepted head
is tagged with SSH signing by `ethos land --release`, and the tag, `dev` and `main` reach GitHub by
`ethos publish`. The archives are packed from an install `mise run bootstrap` made at the tag's package, as
CONTRIBUTING states.

## Risks / Trade-offs

- A work that pins 0.31.1 stays on it until its own pin change; the tap, npm and GitHub must all serve 0.32.0
  before the release is called finished → each channel is read back after publication.
- The repository section's pages change shape for every model that states `history` or `changes`, and a model
  naming an unreachable release tag or an unknown part now refuses → the changelog's item states the two new
  refusals and the optional lists.
