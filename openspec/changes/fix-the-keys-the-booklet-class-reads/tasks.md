Every command named here is light except the full suite and the full proof: each of those runs as the child of one
host ticket. No task changes a pipeline, gate, Skill or other declaration.

## 1. The keys the class reads

- [x] 1.1 A view's step names itself where the course gives it no label. Done when a step that names only a part
      yields that part's label in the record, and `tests/booklet-record.test.mjs` holds the case.
      Met 2026-12-11: `record.mjs` resolves it as `overviewOf` resolves the course's own steps; the new case passes.
- [x] 1.2 A work that states no summary carries a null one. Done when `work.summary` is `null` rather than absent,
      and every sibling optional field is not `undefined`.
      Met 2026-12-11: `record.mjs` falls it back to `null`; the new case checks it and its five siblings.
- [x] 1.3 A fork sets its branches as lanes. Done when a station that carries only `branches` yields one lane per
      branch, each with the label or the part's label, so the class reads no label a fork does not have.
      Met 2026-12-11: the review found a fork's lane reached the class with no `label` key; `overviewOf` now flattens
      a fork into its branches, and the course case in `tests/booklet-record.test.mjs` holds a fork of two branches.

## 2. The strips a refused note shortens

- [x] 2.1 A plate drawn in another composition is not a refusal. Done when `notesRefused({why: "kind"})` is false
      and each real reason still shortens the strips.
      Met 2026-12-11: `notes.mjs` holds `kind` beside `none`; `tests/plate-notes.test.mjs` covers both sides.

## 3. The delivery version

- [x] 3.1 The manifest's version follows its shape. Done when the version is 10 and one accessor reads a top-level
      array with `edition`'s release and date, and an object with its own, whichever version records it.
      Met 2026-12-11: `manifest.mjs` raises `DELIVERY_VERSION` to 10 and adds `platePages`, which tells the shapes
      apart by the shape; `tests/manifest.test.mjs` holds both, at versions 8, 9 and 10, and the four assertions that
      named version 9 now name 10.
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
      attestation; the lease was resumed, so this run is the one that stands. Proven again after the review's
      fixes, 2026-12-11 15:57 CST: 13 gates pass, `proven`, attestation
      `b3e219ea8a3c833b6195911bf6fff8c86bb47e1477a2480bc099bf7950523a20` on
      `git:commit:982a8502`, under ticket queued 07:41:18Z.

## 5. The review

- [x] 5.1 The change has one independent review before its archive. Done when a reviewer that has not seen the change
      reads the whole of it and answers in findings.
      Met 2026-12-11: a fresh agent session read `854943e7..e54831bd` read-only against the class, the schemas, the
      specs and the history; five findings, its report kept in `build/evidence/review-20261211/`.
- [x] 5.2 The review's findings are answered in code or in the design. Done when every finding holds or is answered.
      Met 2026-12-11: the high finding (a fork's lane read a label it never had) is `1.3`; the medium one (the
      accessor read by version, so a version 7 or 8 delivery lost its plates) and the low ones over the same
      discriminator are `3.1` and the design's decision; the coverage finding is answered by the tests in `1.3` and
      `3.1`; the wording finding is the spec's requirement, now stated by shape.
