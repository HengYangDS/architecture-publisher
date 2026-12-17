## Context

A release is recorded before it is cut: `VERSION` and the changelog state the version and its notes, and the tag
follows from the recorded head. `Unreleased` holds four items from maintenance Changes archived since 0.29.0:
`publish-on-github-only` and `record-the-retired-gitlab-project` (breaking for maintainers, and a specification),
`pin-ethos-through-github`, and `refuse-a-guide-range-past-its-file` (breaking for a work whose guide cites a range its
file does not hold). A released changelog keeps an empty `## [Unreleased]` above its dated section.

## Goals / Non-Goals

**Goals:**

- 0.30.0's notes state what a reader of the release needs, as `Unreleased` already holds them.

**Non-Goals:**

- Any source change; the release records and tags what `dev` already holds.
- The npm package, the Homebrew tap and the works' pins at 0.30.0: this cut releases GitHub's tag, Release and
  assets alone (the owner's 「发」 to that scope); the other channels follow as their own work.
- A spec delta: `skip_specs: true`.

## Decisions

**A minor release.** Before 1.0.0 this project takes an incompatible change as a minor step, as 0.29.0 and 0.28.0
took theirs; the entry names the breaking change and how a work meets it.

**What the release is cut on.** The full proof runs on the archived head under one host ticket; the accepted head is
tagged with SSH signing and the tag reaches GitHub, as 0.29.0 did.

## Risks / Trade-offs

- A reader on 0.29.0 who upgrades and runs `archpub check --repo` on a guide whose citation lies past its file's end
  now gets `guide_range_missing` → the changelog's breaking item states the refusal and what it accepts.
- A maintainer who still pushes to GitLab finds the publication configuration gone → the changelog's breaking item
  for maintainers states that the repository publishes to GitHub alone.
