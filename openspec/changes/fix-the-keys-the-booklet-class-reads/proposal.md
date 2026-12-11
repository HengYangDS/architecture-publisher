## Why

The portrait booklet's Change was archived on 2026-12-11 at `854943e7`, and the change has one independent review:
`ocr` against `deaf78e9..854943e7` (Fable 5.2, 198 files, 75 findings, cancelled at 60 minutes). Four of its
findings were verified against the code and are real defects this Change fixes; each is reachable, and each was
introduced by the archived Change rather than earlier.

The class `booklet.typ` reads `vw.step.label` on every non-`none` step and `w.summary` on the cover. The record
wrote both as `undefined` where the model stated none: a course step that names a `part` instead of a `label`, which
`$defs/overviewStep` allows, and a work that states no `summary`, which `required` omits and `load.mjs` checks as
optional. `JSON.stringify` drops a key whose value is `undefined`, so either case aborted the build with a Typst
"key not found" rather than drawing the page.

`notesRefused` read every reason but `none` as a refusal a shorter strip could mend. `composePlates` records
`kind` for a matrix, a radial figure or a spine, where notes were never attempted by design, so a document that
drew one such plate was laid out again at the shortest strip length although nothing had been refused.
`withStripLength` (`src/build.mjs`) uses that predicate, so the rework reached every page.

The delivery manifest moved its plates from a top-level array to an object with `pages`, and their `release` and
`date` from `edition` into that object, while `DELIVERY_VERSION` stayed 9. Version 9 shipped from v0.20.0 through
v0.25.0 (`git tag --contains 84abee66`), so a version 9 delivery written by those releases is read as current and
silently loses its plates and its release date.

## What Changes

- `src/booklet/record.mjs`: resolve a step's label as `overviewOf` resolves the course's own steps, and fall the
  work's summary back to `null` as every other optional field of the work already does.
- `src/poster/compose/notes.mjs`: `kind` joins `none` as a reason that is not a refusal.
- `src/manifest.mjs`: raise `DELIVERY_VERSION` to 10 and add `platePages`, which reads the version 9 array with
  `edition`'s release and date, and the current object with its own.
- `src/build.mjs` and `src/delivery.mjs`: read a delivery's plates through `platePages`, which `build.mjs`
  re-exports because `delivery` may not import `manifest` (the module-boundary gate).
- `docs/reference/operations.md`: state version 10 and the version 9 shape.

Out of scope: the 47 low and the 19 medium findings that are style, efficiency or a documentation nit rather than a
defect; the archived Change's own record; and any further behaviour of the booklet or the plates.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

`edition-delivery`: the manifest records version 10, and a version 9 delivery is read by its own shape.

## Impact

`src/booklet/record.mjs`, `src/poster/compose/notes.mjs`, `src/manifest.mjs`, `src/build.mjs`, `src/delivery.mjs`,
`docs/reference/operations.md`, and the four test files that hold the new regression. A delivery built from this
Change is version 10; every delivery a reader already holds stays readable, version 9 by its array and later ones by
their object. `tasks.md` is the sole progress ledger.

Queue: `portrait-edition`.
