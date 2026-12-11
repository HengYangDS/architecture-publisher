## Context

A release is recorded before it is cut: `VERSION` and the changelog state the version and its notes, and the tag
follows from the recorded head. The notes since 0.25.0 stand in `Unreleased`; the manifest's moved version does not.

## Goals / Non-Goals

**Goals:**

- 0.26.0's notes state what a reader of the release needs: the renamed medium, the derived positions, the seam
  warning, the portrait page's facts, the icons and tools, and the manifest's version 10.

**Non-Goals:**

- Any source change; the release records and tags what `dev` already holds.
- A spec delta: `skip_specs: true`.

## Decisions

**The section is dated on the day it is cut.** The 0.25.0 release needed a second Change to re-date its section;
dating it once, on the release day, avoids that. The alternative — dating at record time and re-dating after —
costs a Change and proves the tree twice.

**The manifest's version 10 gets its own item.** The `plates` rename item names the manifest's record but not its
version; a reader of the release must see that an earlier delivery is read by its array shape.

## Risks / Trade-offs

- A note that overstates what the tag holds → the items name the Changes that landed, and the proof runs on the
  recorded head.

## Migration Plan

None. Rollback is the revert of this Change's commit before the tag is cut.
