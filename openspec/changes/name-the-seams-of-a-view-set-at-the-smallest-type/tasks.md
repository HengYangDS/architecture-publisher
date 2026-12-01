## 1. The warning

- [ ] 1.1 Warn of a view whose plate, a matrix aside, is set at the smallest type step, naming the tiers it declares,
      where it declares more than one, by their labels as JSON strings; done when the tests of
      `tests/plate-seams.test.mjs` on declared tiers and on one declared tier pass and fail where no plate is warned of
      (`build/runtime/work/view-seams-20261201/run/red2-none`; it and every `run/` below are ignored and local to one
      checkout), the tiers are not read (`run/red2-tiers`), one tier is named as a seam (`run/red2-one-tier`) or a
      label's quotation mark is not escaped (`run/red2-quote`).
- [ ] 1.2 Name, for a declared view without tiers to split along, the groups that hold some of its own parts and not all
      of them, each with how many it holds, or say that it has none; done when the tests on groups, on a view's own
      parts and on a view with neither pass and fail where a group that holds none of the view's parts
      (`run/red2-none-held`) or all of them (`run/red2-all-held`) is named, or the context a view shows is counted
      (`run/red2-context`).
- [ ] 1.3 Say, for a view the publisher generated, that the model declares no views and that declaring views is how its
      author can split it; done when the test on generated views passes and fails where they are named with seams
      (`run/red2-generated`).
- [ ] 1.4 Warn of a radial figure or a spine at the smallest type step as of a plate in tiers, and leave a matrix at any
      step and a plate at a larger step unwarned; done when the tests on those pass and fail where only a plate in tiers
      is warned of (`run/red3-tiers-only`), a matrix is warned of (`run/red3-matrix`) or the step is not read
      (`run/red3-step`).
- [ ] 1.5 Gather the warning among a check's warnings, under the code `plate_type_smallest`, and raise a plate whose
      view was not planned as an error that names it; done when `tests/check-seams.test.mjs` passes and fails where the
      build does not gather it (`run/red2-ungathered`), the test on a view's own parts fails without the error
      (`run/red2-invariant`), and `node tools/docs/references.mjs --check` passes with the code in the refusals
      reference.

## 2. The census

- [ ] 2.1 Compose the 82 published plates on dev and on the Change; done when no plate's digest, step or kind differs
      and the warnings are exactly the plates at step 0 but the matrices, the eight in tiers, since no radial figure or
      spine is at step 0 (`run/c82`).

## 3. Documents and verification

- [ ] 3.1 State the warning in the model reference beside `plate_composition_unfitted`; done when `npm run check:docs`
      passes.
- [ ] 3.2 Add the Changelog's entry under the unreleased version's `Changed`; done when it stands there.
- [ ] 3.3 Run every affected light test and `npm run check:static`, and the 41 heavy test files that reach the Change in
      the holder's heavy pre-run before the lane; done when all pass, among them `tests/delivery.test.mjs` and
      `tests/cli-commands.test.mjs`, which assert that a build gives no warning, and `tests/cli-json-results.test.mjs`
      and `tests/overview-justified.test.mjs`, which read a build's warnings.
- [ ] 3.4 Measure the branches of the Change's lines under c8 with the light tests that reach them; done when every
      branch on them is taken (`run/c8-4`).
