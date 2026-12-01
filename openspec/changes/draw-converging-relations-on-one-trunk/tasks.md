## 1. The trunk

- [x] 1.1 Run three or more relations of different labels into one card from its adjacent row on one trunk with one
      arrowhead and a label on each branch; done when the first test of `tests/layout-trunk.test.mjs` passes and fails
      on the Change before it (`build/runtime/work/bus-20261201/run/red-base`; it and every `run/` below are ignored
      and local to one checkout). The first test of `tests/layout-trunk.test.mjs` passes; it fails on the Change before it (`bus-20261201/run/red-base`, 2026-12-01).
- [x] 1.2 Give a trunk whose labels cannot stand side by side no way across its channel; done when the second test of
      `tests/layout-trunk.test.mjs` passes and fails where its labels need not stand clear (`run/red-clear`). The second test of `tests/layout-trunk.test.mjs` passes; it fails where a trunk's labels need not stand clear (`run/red-clear`).
- [x] 1.3 Join a relation from a further row to the trunk where its corridor reaches the card's channel; done when the
      third test of `tests/layout-trunk.test.mjs` passes and fails where no long relation joins (`run/red-join`). The third test of `tests/layout-trunk.test.mjs` passes; it fails where no long relation joins a trunk (`run/red-join`).
- [x] 1.4 Keep a trunk's labels side by side the join apart where the medium sets one and the label gap where it does
      not; done when the fourth test of `tests/layout-trunk.test.mjs` passes and fails where the gap ignores the join
      (`run/red-gap`). The fourth test of `tests/layout-trunk.test.mjs` passes; it fails where the gap ignores the join (`run/red-gap`).
- [x] 1.5 Count a trunk as many labels as its labelled branches where a long relation's label channel is chosen; done
      when the fifth test of `tests/layout-trunk.test.mjs` passes and fails where a trunk counts as one label
      (`run/red-review-labels`). The fifth test of `tests/layout-trunk.test.mjs` passes; it fails where a trunk counts as one label (`run/red-review-labels`).
- [x] 1.6 Run on a trunk only relations into a card from one side, two or more of one status, that no bus takes and none
      from the card to itself, from above the card or below it; done when the sixth and seventh tests of
      `tests/layout-trunk.test.mjs` pass and fail where a trunk groups every status (`run/red-review-status`), counts
      both sides together (`run/red-review-side`), counts a relation to the card itself (`run/red-review-self`), takes
      a bus's relations (`run/red-review-bus`) or takes only relations that point down (`run/red-review-below`). The sixth and seventh tests of `tests/layout-trunk.test.mjs` pass; they fail where a trunk groups every status, counts both sides together, counts a relation to the card itself, takes a bus's relations or takes only relations that point down (`run/red-review-status`, `-side`, `-self`, `-bus`, `-below`).
- [x] 1.7 Tag a trunk's bar, stem, branches and labels with the trunk they serve, and have the route measure tie only
      marks so tagged; done when the eighth and first tests of `tests/layout-trunk.test.mjs` pass and fail where marks
      whose relations nest are tied (`run/red-review-kin`) or the bar and stem carry no tag
      (`run/red-review-untagged-2`). The eighth and first tests of `tests/layout-trunk.test.mjs` pass; they fail where marks whose relations nest are tied (`run/red-review-kin`) or the bar and stem carry no tag (`run/red-review-untagged-2`).

## 2. A plate's trunks

- [x] 2.1 Drop a layout laid out for a trunk that its placement splits; done when the split test of
      `tests/plate-trunk.test.mjs` passes and fails where it is kept (`run/red-drop`). The split test of `tests/plate-trunk.test.mjs` passes; it fails where the layout is kept (`run/red-drop`).
- [x] 2.2 Rank a trunked composition after the plain one of the same rows and channels that wires as it does at its
      step; done when the order test of `tests/plate-trunk.test.mjs` passes and fails without the trunk's place in the
      rank (`run/red-rank`). The order test of `tests/plate-trunk.test.mjs` passes; it fails without the trunk's place in the rank (`run/red-rank`).
- [x] 2.3 Read a view's composition from its figure without trunks; done when the matrix test of
      `tests/plate-trunk.test.mjs` passes and fails where the plan with trunks is always kept (`run/red-kind2`) or the
      plate records the route defects of the plan it is not composed from (`run/red-review-routes`). The matrix test of `tests/plate-trunk.test.mjs` passes; it fails where the plan with trunks is always kept (`run/red-kind2`) or the plate records the route defects of the plan it is not composed from (`run/red-review-routes`).
- [x] 2.4 Plan a view whose figure is drawn in tiers with trunks and without with its trunks; done when the tiers test
      of `tests/plate-trunk.test.mjs` passes and fails where a plate is composed without trunks wherever it draws one
      (`run/red-kept`). The tiers test of `tests/plate-trunk.test.mjs` passes; it fails where a plate is composed without trunks wherever it draws one (`run/red-kept`).
- [x] 2.5 Leave a plate in tiers without a trunk that the matrix's rule would read as a tangle; done when the tangle
      test of `tests/plate-trunk.test.mjs` passes and fails where a plate is composed with trunks wherever its view may
      take one (`run/red-review-kept`). The tangle test of `tests/plate-trunk.test.mjs` passes; it fails where a plate is composed with trunks wherever its view may take one (`run/red-review-kept`).
- [x] 2.6 Draw a trunk that sets a larger type step at the same wiring, or with which a summary stands above the figure;
      done when the larger-step and summary tests of `tests/plate-trunk.test.mjs` pass and fail where no plate is laid
      out with a trunk (`run/red-review-untrunked`) or every plate is planned without one (`run/red-review-plain`). The larger-step and summary tests of `tests/plate-trunk.test.mjs` pass; they fail where no plate is laid out with a trunk (`run/red-review-untrunked`) or every plate is planned without one (`run/red-review-plain`).

## 3. The published works

- [x] 3.1 Plan every plate of the twelve published editions with the Change before it and this Change on one base;
      done when no plate is set at a smaller type step or wires worse and the compose time of both is recorded in one
      batch. On dev 0fc6d9db, of the 82 plates five draw differently, each with a trunk; four are set larger and one wires better, none smaller or worse; the 82 plan in 357.7 s on the Change before it and 409.7 s on this Change in one batch (`run/rebase3/run/r82b`, 2026-12-01). Before the review's answers, on the base the Change was written on, every plate was drawn as the prototype drew it (`run/c82f`, `run/c82g`).

## 4. The record

- [x] 4.1 State the rules in the compositions and operations references and `docs/research/trunks.md`; done when
      `npm run check:docs` passes. `npm run check:docs` passes with the compositions and operations references and `docs/research/trunks.md`.
- [x] 4.2 The Changelog's entry stands under the unreleased version. The Changelog's entry stands under the unreleased version.
- [x] 4.3 Every affected test, the heavy tests of the pre-run and `npm run check:static` pass. Every affected test, the heavy tests of the pre-run and `npm run check:static` pass.
- [x] 4.4 Take every branch the Change adds in a light test; done when c8 over the light tests that reach the changed
      sources leaves no more of their branches untaken than the base leaves under the same tests. c8 over the 54 light test files that reach the changed sources leaves 50 of their 1,938 branch arms untaken, as many in each file as the base leaves under the 52 of them it has (`run/c8-review`, `run/c8-review-base`, 2026-12-01); of the three untaken arms on the Change's lines, the refusal of a view that cannot be laid out is taken by the heavy `tests/edition-plates.test.mjs` alone, and two are the base's own `?? []` and `?? 0`, moved.
