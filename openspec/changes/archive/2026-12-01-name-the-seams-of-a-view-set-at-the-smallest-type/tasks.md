## 1. The warning

- [x] 1.1 Warn of a view whose plate, a matrix aside, is set at the smallest type step, naming the tiers it declares,
      where it declares more than one, by their labels as JSON strings; done when the tests of
      `tests/plate-seams.test.mjs` on declared tiers and on one declared tier pass and fail where no plate is warned of
      (`build/runtime/work/view-seams-20261201/run/red2-none`; it and every `run/` below are ignored and local to one
      checkout), the tiers are not read (`run/red2-tiers`), one tier is named as a seam (`run/red2-one-tier`) or a
      label's quotation mark is not escaped (`run/red2-quote`). The tests of `tests/plate-seams.test.mjs` on declared tiers and on one declared tier pass; they fail where no plate is warned of (`build/runtime/work/view-seams-20261201/run/red2-none`, 2026-12-01), the tiers are not read (`run/red2-tiers`), one tier is named (`run/red2-one-tier`) or a quotation mark is not escaped (`run/red2-quote`).
- [x] 1.2 Name, for a declared view without tiers to split along, the groups that hold some of its own parts and not all
      of them, each with how many it holds, or say that it has none; done when the tests on groups, on a view's own
      parts and on a view with neither pass and fail where a group that holds none of the view's parts
      (`run/red2-none-held`) or all of them (`run/red2-all-held`) is named, or the context a view shows is counted
      (`run/red2-context`). The tests on groups, on a view's own parts and on a view with neither pass; they fail where a group that holds none (`run/red2-none-held`) or all (`run/red2-all-held`) of the view's parts is named, or its context is counted (`run/red2-context`).
- [x] 1.3 Say, for a view the publisher generated, that the model declares no views and that declaring views is how its
      author can split it; done when the test on generated views passes and fails where they are named with seams
      (`run/red2-generated`). The test on generated views passes; it fails where they are named with seams (`run/red2-generated`).
- [x] 1.4 Warn of a radial figure or a spine at the smallest type step as of a plate in tiers, and leave a matrix at any
      step and a plate at a larger step unwarned; done when the tests on those pass and fail where only a plate in tiers
      is warned of (`run/red3-tiers-only`), a matrix is warned of (`run/red3-matrix`) or the step is not read
      (`run/red3-step`). The tests on a matrix, a radial figure or a spine and on a larger step pass; they fail where only a plate in tiers is warned of (`run/red3-tiers-only`), a matrix is warned of (`run/red3-matrix`) or the step is not read (`run/red3-step`).
- [x] 1.5 Gather the warning among a check's warnings, under the code `plate_type_smallest`, and raise a plate whose
      view was not planned as an error that names it; done when `tests/check-seams.test.mjs` passes and fails where the
      build does not gather it (`run/red2-ungathered`), the test on a view's own parts fails without the error
      (`run/red2-invariant`), and `node tools/docs/references.mjs --check` passes with the code in the refusals
      reference. `tests/check-seams.test.mjs` passes in under 2 s; it fails where the build does not gather the warning (`run/red2-ungathered`), and the test on a view's own parts fails without the invariant error (`run/red2-invariant`).

## 2. The census

- [x] 2.1 Compose the 82 published plates on dev and on the Change; done when no plate's digest, step or kind differs
      and the warnings are exactly the plates at step 0 but the matrices, the eight in tiers, since no radial figure or
      spine is at step 0 (`run/c82`). On dev f4edc309, of the 82 plates none differs in digest, drawing, step or kind, each draws as many layouts, and the warnings are exactly the plates at step 0 but the three matrices, the eight in tiers, since none is a radial figure or a spine, two naming their tiers (`run/c82`, 2026-12-01).

## 3. Documents and verification

- [x] 3.1 State the warning in the model reference beside `plate_composition_unfitted`; done when `npm run check:docs`
      passes. `npm run check:docs` passes with the model reference.
- [x] 3.2 Add the Changelog's entry under the unreleased version's `Changed`; done when it stands there. The Changelog's entry stands under the unreleased version.
- [x] 3.3 Run every affected light test and `npm run check:static`, and the 41 heavy test files that reach the Change in
      the holder's heavy pre-run before the lane; done when all pass, among them `tests/delivery.test.mjs` and
      `tests/cli-commands.test.mjs`, which assert that a build gives no warning, and `tests/cli-json-results.test.mjs`
      and `tests/overview-justified.test.mjs`, which read a build's warnings. Every affected test, the heavy tests of the pre-run and `npm run check:static` pass.
- [x] 3.4 Measure the branches of the Change's lines under c8 with the light tests that reach them; done when every
      branch on them is taken (`run/c8-4`). c8 over `tests/plate-seams.test.mjs`, `tests/check-seams.test.mjs`, `tests/cli-report.test.mjs` and `tests/coverage-report.test.mjs` takes all 32 branch arms of `src/poster/compose/seams.mjs` and runs the build's lines that gather the warning, which hold no branch (`run/c8-4`, 2026-12-01).
