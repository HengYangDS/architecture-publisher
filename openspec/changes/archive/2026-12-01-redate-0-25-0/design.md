## Context

See [proposal.md](proposal.md). The release chain reads the head this lane publishes on `dev`; its publish phase
refuses a changelog whose section for the version is dated on another day than the release's.

## Goals / Non-Goals

**Goals:**

- The 0.25.0 section is dated with the day the release is published.

**Non-Goals:**

- Any other change to the record of 0.25.0: its version, notes and links stay as `record-0-25-0` wrote them.

## Decisions

1. Date the section again in a lane of its own.
   - Rests on: Keep a Changelog dates a release by the day it is published; the release is published on 2026-12-02,
     after the record's pipelines crossed midnight.
   - Considered: publishing with the section dated 2026-12-01; dating a release only when it is cut.
   - Chosen because: the first states a day on which nothing was released; the second leaves `dev` without the
     version's date between the record and the release, and a release is recorded before it is cut.
   - Applies to: `CHANGELOG.md`.

## Risks / Trade-offs

- A lane that ends after midnight again would leave the date wrong again; the release then stops before its tag, as
  it did here, and nothing is published with a wrong date.
