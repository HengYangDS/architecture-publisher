# Design

## Context

Rests on: `docs/research/part-notes.md` (the notes' refusal and the strips a page retries) and
`docs/research/figure-language.md` (the step a course names and how a view's page points back).

See `proposal.md` for the four defects and why each is reachable. The constraints that shape the fix:

- `booklet.typ` reads a record the JavaScript hands it, and fails the whole build when a key it reads is absent.
- `$defs/overviewStep` permits a step with a `part` and no `label`; `required` omits `summary`.
- `delivery` may not import `manifest` (`tests/module-boundaries.test.mjs`); `build` may.
- `platePages` has to read two shapes because versions 8 and 9 shipped the plates as an array (v0.15.0 to v0.25.0),
  and a version 9 object also stands in this worktree's own build output.

## Goals / Non-Goals

**Goals:**

- A record the class can always read, whatever the model leaves out.
- One accessor for a delivery's plates, read by every consumer.
- A manifest whose plates are found by the shape it records, whatever its version.

**Non-Goals:**

- Rewriting the class to tolerate an absent key; the record is the one place that decides what a page reads.
- Changing what a delivery holds, only how its plates are found.
- The 47 low and 19 medium findings that are style, efficiency or a documentation nit.

## Decisions

**The record resolves, the class reads.** `overviewOf` already resolves a step's label as `label ?? part's label ??
part ?? id`. The view's `step` repeats that resolution rather than the class guarding `vw.step.label` against
absence: one place decides a step's name, and the class stays a reader. The alternative — an `#if "label" in
vw.step` in Typst — puts the model's shape into the class and would have to be repeated at every read.

**`kind` is not a refusal.** `notesRefused` answers one question: would a shorter strip mend this? A plate in another
composition never tried notes, so nothing is mended. The alternative — a separate `attempted` flag — would add a
second predicate over the same record for one caller.

**Version 10, with one accessor for both.** Version 10 names the object shape; `platePages` tells the shapes apart
by the shape itself, not by the version. The version alone does not identify a shape: version 8 and version 9 both
shipped the array, and a version 9 object stands in this worktree's build output, so a version test would misread
either one and lose its plates and its release. `build.mjs` re-exports the accessor so `delivery` keeps inside its
layer. The alternative — `delivery` importing `manifest` — is the boundary the gate refuses.

**A fork sets its branches as lanes.** A fork carries only its branches ($defs/overviewFork), so it has no label to
give a lane. Rather than name it by a label the model never states, the record sets each branch as a lane of its own,
with the label or part the branch names — which is how the landscape draws a fork's branches side by side. The
alternative — a joined label — would put words in the page that the model does not hold.

## Risks / Trade-offs

- A delivery built now is version 10, so a reader pinned to 9 sees a newer record → the version's meaning is
  unchanged for fields it already read; `platePages` reads 9 and 10 alike, and the spec states both.
- A manifest whose `plates` were some third shape would read as absent plates rather than refusing → the array and
  the object are the only shapes either version wrote, and a record with neither is a record this reader does not
  know; the manifest's own version still states which shape its writer meant.

## Migration Plan

No migration. A delivery produced by an earlier release stays on disk as it is, and is read by its shape. Rollback is
the revert of this Change's commits; a version 10 delivery then reads as absent plates, which the shape check makes
visible rather than silent.
