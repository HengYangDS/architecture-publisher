Every command named here is light except the full suite and the full proof: each of those runs as the child of one
host ticket. No task changes a pipeline, gate, Skill or other declaration.

## 1. The keys the class reads

- [x] 1.1 A view's step names itself where the course gives it no label. Done when a step that names only a part
      yields that part's label in the record, and `tests/booklet-record.test.mjs` holds the case.
      Met 2026-12-11: `record.mjs` resolves it as `overviewOf` resolves the course's own steps; the new case passes.
- [x] 1.2 A work that states no summary carries a null one. Done when `work.summary` is `null` rather than absent,
      and every sibling optional field is not `undefined`.
      Met 2026-12-11: `record.mjs` falls it back to `null`; the new case checks it and its five siblings.

## 2. The strips a refused note shortens

- [x] 2.1 A plate drawn in another composition is not a refusal. Done when `notesRefused({why: "kind"})` is false
      and each real reason still shortens the strips.
      Met 2026-12-11: `notes.mjs` holds `kind` beside `none`; `tests/plate-notes.test.mjs` covers both sides.

## 3. The delivery version

- [x] 3.1 The manifest's version follows its shape. Done when the version is 10 and one accessor reads a version 9
      array with `edition`'s release and date, and the current object with its own.
      Met 2026-12-11: `manifest.mjs` raises `DELIVERY_VERSION` to 10 and adds `platePages`; `tests/manifest.test.mjs`
      holds both shapes, and the four assertions that named version 9 now name 10.
- [x] 3.2 The plates are read in one place. Done when no module reads `manifest.plates` directly and the module
      boundary gate passes.
      Met 2026-12-11: `build.mjs` re-exports `platePages` and `delivery.mjs` imports it from `build`, which the
      boundary table allows; `tests/module-boundaries.test.mjs` passes.

## 4. Record and verify

- [x] 4.1 The reference states the version the manifest records. Done when `docs/reference/operations.md` names
      version 10 and the version 9 shape.
      Met 2026-12-11: the paragraph names version 10 and where `platePages` reads either shape.
- [x] 4.2 The repository's full suite passes. Done when `npm test` exits 0 with no failure under one host ticket.
      Met 2026-12-11 12:53 CST: 971 tests, 969 passed, 2 skipped, 0 failed, exit 0, under ticket
      `01796964546026770000-19262-d2d44826fba152fd` (queued 04:49:06Z, released 04:53:59Z).
- [x] 4.3 The Change names the queue item it serves and the research it rests on. Done when
      `tests/evolution-queue.test.mjs` passes with the Change active.
      Met 2026-12-11 13:38 CST: the proposal names `portrait-edition`, the design names `part-notes.md` and
      `figure-language.md`; the test passes 4 of 4.
- [x] 4.4 The Change is proven at its head under one host ticket. Done when the full proof reports `proven`.
      Met 2026-12-11 14:00 CST: 13 gates pass, verdict `pass`, state `proven`, attestation
      `4069b3dbf193e6ef0f51bcb17436f191ba6f9aa3251822d87ec57e830bbb4510` on
      `git:commit:e54831bd7a910d9fe96f10ae9e47f87db2cdfe4f`, under ticket
      `01796968351316902000-34111-9baf60984f9885d7` (queued 05:52:31Z, released 06:00:23Z). An earlier
      ticket the same afternoon ran all 13 gates green and then hit an expired Lane Lease before its
      attestation; the lease was resumed, so this run is the one that stands.
