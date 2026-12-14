# Tasks

## 1. Before the code

- [x] 1.1 The order against the drawing style's patch is settled: the owner chose this Change first on 2026-12-15, and
      the patch rebases onto what it leaves on `dev`. Done when `design.md` and `proposal.md` state that order and no
      session holds the patch to land ahead of this Change.
      Evidence: owner's 「2」 at 05:5x on 2026-12-15, choosing "land this Change first"; 样式设计 answered that it is not
      making the patch and will not land it (`local_303de655`, 05:4x). The patch's base is 16 commits behind `dev`
      `23cf3a52`, 6 files conflict and 13 are gone from `dev`.
- [x] 1.2 Bring `letter` into this Change's decisions and specification wherever they name `icon` for a kind. Done
      when `design.md` and the delta name `letter` beside `icon`, and `openspec validate --strict` passes.
      Evidence: letter named beside icon in the style file decision, the problem report and the kind requirement;
      `openspec validate move-style-beside-the-model --strict` valid (22:11).

## 2. The style file

- [x] 2.1 Write the style file's schema (`house`, `palette`, `kinds` with `icon` and `letter`, `$schema`) from the
      house's tables, as the model's schema is written. Done when the check of generated inputs passes and fails
      after one style is removed from `src/house.json` without rewriting the schema.
      Evidence: `src/model/style.schema.json` is settled by the reference writer; `check:generated` passes
      (00:48); the test "the writer refuses a style schema whose page styles differ from the house's table"
      renames a page style, sees `references_drift` and writes the enumeration back from the table (0cee9b6e).
- [x] 2.2 Read the style file at the model's boundary in `loadModel`, bounded in size, and refuse an unreadable or
      malformed file with its own code before validation. Done when a test shows both refusals naming the file.
      Evidence: `tests/style-file.test.mjs` — `style_unreadable`, `style_json_invalid` and `style_too_large` before
      validation, each message naming the file, and the read file's path and SHA-256 (dc044c3a).
- [x] 2.3 Validate the style file with the model: `house`, `palette` and each kind's look at `/style/...`, a kind
      the model does not declare refused, the nearest-name messages kept. Done when tests cover each scenario of
      the requirements "Plates palette", "Plates page style", "Kind categories and icons" and "Style file reference".
      Evidence: `plates-style` holds the palette and page-style cases (`/style/palette`, `/style/palettes`,
      `/style/house` naming the names it holds, the near-missed palette named); `style-file` holds the kinds'
      look, the unknown icon naming the file and the paths; the plate tests draw from the file (f56b92b, dc044c3a).
- [x] 2.4 Model version 5: `style` is a path within the model's directory or its parent; top-level `palette` and a
      kind's `icon` are refused as unknown fields. Done when tests show the three refusals and the two accepted paths.
      Evidence: `model_field_unknown /palette`, `/kinds/k/icon` and `/edition` in `model-input` and
      `fixtures/model-problems.json`; `style: "style.json"` and `style: "../style.json"` accepted in
      `style-file` (dc044c3a).

## 3. The build and the delivery

- [x] 3.1 Draw from the style file: the page style, palette and icons a build uses come from it, and from the house's
      defaults when the model names none. Done when the focused plate and style tests pass unchanged in what they
      assert about the drawing.
      Evidence: the plate and style tests pass unchanged on f56b92b, whose full suite passed (937/939, 0 fail);
      the fixtures' style files carry each model's former look and their pinned digests hold.
- [x] 3.2 Record `style` (path and SHA-256) in the delivery's data beside `guide`, and in the data's schema. Done
      when a test builds a model with a style file and reads both values, and the data reference is regenerated.
      Evidence: `data.style` is `{ path, sha256 }` and the delivery carries no `style.json`; the delivery-data
      test reads both values and the data reference's tables are regenerated (dc044c3a).

## 4. Migration

- [x] 4.1 `archpub migrate`: a version 4 model is written as version 5 with `style.json` beside it; every earlier
      version's branch ends in the same split; an existing `style.json` is refused with nothing written. Done when
      tests cover the three scenarios of "Version 4 models migrate" and a version 3 palette ends in the style file.
      Evidence: `model-migrate` covers the version 4 look written as `style.json`, the model without a look, the
      existing `style.json` refused with nothing written, and the version 3 palette's fourth dye (f56b92b).

## 5. Documents

- [x] 5.1 Regenerate the model reference, the schema and the Skill's statements with
      `node tools/docs/references.mjs --write`, and state the style file in the reference's prose and the how-to
      guide. Done when the check of generated inputs passes.
      Evidence: `check:generated` passes (00:48); the model reference states the style file's fields, defaults and
      problems, and the how-to gains "Give a work its look" (dc044c3a).
- [x] 5.2 Record the format change under Unreleased in `CHANGELOG.md`, marked as breaking, with how to migrate.
      Done when the entry stands under `### Changed`.
      Evidence: the breaking entry stands under `### Changed` in Unreleased, naming version 5, the refused fields
      and `archpub migrate` (dc044c3a).

## 6. Checks

- [x] 6.1 `npm run check:static` passes in the lane. Done when it exits 0.
      Evidence: 14 of 14 items pass at 00:48 on 0cee9b6e.
- [x] 6.2 The suite passes under a host ticket with coverage at or above the repository's floors. Done when its
      report shows no failure.
      Evidence: 952 tests, 950 pass, 0 fail, 2 skipped on 4d19558a (ticket queued 03:07:34, released 03:11; 218 s),
      and `npm run test:coverage` on 69807dc4 (ticket queued 04:24:23, released 04:30:26, exit 0): the same 952
      tests and floors met, lines and statements 99.32%, branches 95.38%, functions 99.63%
      (`build/evidence/move-style-beside-the-model/coverage/`).
- [x] 6.3 The twelve published models, migrated in a copy and merged into one style file per work, build plates and
      pages identical to those their version 4 models build at `dev`. Done when every PNG and PDF page compares equal,
      or each difference is named and explained.
      Evidence: twelve baselines built at their pinned revisions and the eleven migrated builds compared: 188 files,
      0 differ; the 12 page PDFs differ in bytes, their text and every rendered page equal (`compare.mjs --pages`).
- [x] 6.4 One independent review of the whole Change, its findings answered in code or in `design.md`. Done when the
      review's findings each have an answer.
      Evidence: 15 findings, each answered in a commit and listed under `## Review` in `design.md`.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the head lands and `dev` is published. The
  release carries it with the four research palettes. The publications then migrate in their own lane.
