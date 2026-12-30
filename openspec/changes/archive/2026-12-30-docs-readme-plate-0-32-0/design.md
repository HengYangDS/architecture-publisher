## Context

The README shows plate 01 of the publisher's own plates. The publication lives in `architecture-publications` and
pins this repository at v0.31.1; the caption names the publisher version that built the image, as CONTRIBUTING
requires. 0.32.0 released on 2026-12-30, and a build of the same publication with 0.32.0 produced a plate 01 whose
SHA-256 equals the image the repository holds.

## Goals / Non-Goals

**Goals:**

- The caption names the version that built the image, and the image is a 0.32.0 build of the same publication.

**Non-Goals:**

- Re-pinning the publication work from v0.31.1 to v0.32.0. Its model's claims and guides describe the publisher's
  source at that pin, and moving it is that repository's own re-pin change.
- Any source or test change.

## Decisions

**Change the caption, keep the bytes.** A build of `publications/architecture-publisher/en/model.json` with
`archpub 0.32.0` and `--media plates`, reading the checkout at the model's pin `b93a53e7`, wrote
`images/01-overview.png` with SHA-256 `63608704…`; the repository's `docs/architecture/architecture-publisher-plate-01.png`
has the same bytes, so only the version in the caption changes.

## Risks / Trade-offs

- A reader may take the caption as a statement that the publication was re-pinned → the caption names the builder,
  which is what CONTRIBUTING means by "built by the released version".
