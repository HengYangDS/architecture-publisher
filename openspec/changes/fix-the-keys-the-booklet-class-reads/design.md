# Design

## Context

Rests on: `docs/research/part-notes.md` (the notes' refusal and the strips a page retries) and
`docs/research/figure-language.md` (the step a course names and how a view's page points back).

See `proposal.md` for the four defects and why each is reachable. The constraints that shape the fix:

- `booklet.typ` reads a record the JavaScript hands it, and fails the whole build when a key it reads is absent.
- `$defs/overviewStep` permits a step with a `part` and no `label`; `required` omits `summary`.
- `delivery` may not import `manifest` (`tests/module-boundaries.test.mjs`); `build` may.
- `platePages` has to read two shapes because version 9 shipped from v0.20.0 to v0.25.0.

## Goals / Non-Goals

**Goals:**

- A record the class can always read, whatever the model leaves out.
- One accessor for a delivery's plates, read by every consumer.
- A version number that distinguishes the two manifest shapes.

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

**Version 10, with one accessor for both.** Raising the version alone leaves a version 9 delivery unreadable; reading
by shape alone leaves the version lying. `platePages` does both, and `build.mjs` re-exports it so `delivery` keeps
inside its layer. The alternative — `delivery` importing `manifest` — is the boundary the gate refuses.

## Risks / Trade-offs

- A delivery built now is version 10, so a reader pinned to 9 sees a newer record → the version's meaning is
  unchanged for fields it already read; `platePages` reads 9 and 10 alike, and the spec states both.
- `platePages` reads `edition` only for version 9 → a later version that moves release again must add its own arm,
  which is the cost of reading by version rather than by presence.

## Migration Plan

No migration. A delivery produced by an earlier release stays on disk as it is, and is read by its version. Rollback
is the revert of this Change's commits; a version 10 delivery then reads as absent plates, which the version check
makes visible rather than silent.
