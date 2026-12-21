## Context

The queue item `delivery-layout` (see [the product contract](../../../../docs/product-contract.md)) asks for a
delivery laid out by kind. The Change `delivery-layout` (archived 2026-12-21) built it: the print edition
`<model id>.pdf`, the page `<model id>.html` and `manifest.json` stand at the top; the overview's page is
`images/overview.png` and `images/overview-<width>.png` at other widths; each plate's page stays
`images/NN-<view>.png` and its figure `figures/NN-<view>.png` and `.svg`; the model, the pinned data and the reader
file move into `data/` as `data/model.json`, `data/<model id>.json` and `data/<model id>.md`; the manifest records
delivery version 11. A model whose id is `model` or `colophon` is refused with `delivery_name_taken`; `manifest`
and `acceptance` are accepted. The names come from one table, `src/delivery.json`, and the operations reference is
generated from it.

The Change's full ETHOS proof passed on its archived head `bdf3322f`, it landed to `dev`, `dev` was published to
the `github` remote, and the lane was retired. Its archived tasks leave the contract's tick to a follow-up Change.

The first archive commit of this Change, `c4011baa`, failed its full proof on 2026-12-21: the `node-behavior` gate
exited 1 because four report tests in `tests/cli-commands.test.mjs` and `tests/model-migrate.test.mjs` expected
absolute paths, while the lane's proof step runs with `TMPDIR` at the lane's `build/tmp/.ethos-prove`, inside the
working directory, where the CLI's `near` shows a path relative to it. The archive was compensated, and this head
carries the test fix.

## Goals / Non-Goals

**Goals:**

- The contract ticks `delivery-layout`, with a dated note naming the Change, the delivery version and where the
  names are recorded.
- The changelog says the item is finished.
- The CLI report tests expect the path display the CLI defines, so the full proof passes with its temp directory
  inside the worktree.

**Non-Goals:**

- Any change to the publisher or the published works: the layout is in place; only test expectations follow the
  path display the CLI already defines.
- A spec delta: `skip_specs: true`.

## Decisions

**The note is dated 2026-12-21 and names the Change and its archive commit.** The contract marks an item finished
with a dated note; the note stands after the note of `page` of the same day.

**The changelog bullet sits under `Added` beside the note for `page`.** The feature bullets under `Changed`
already describe the new layout; this bullet records that the queue item is finished.

**The tests build expected paths with `near`, the CLI's own rule, and one test pins that rule.** `near` shows a
path inside the working directory relative to it and any other path as given. A test that hard-codes an absolute
path fails whenever `os.tmpdir()` lies inside the working directory, as it does under the lane's proof; `near` is
the single owner of the display rule, and the test added to `tests/cli-report.test.mjs` states its three cases
(inside, beside and outside the working directory) without depending on the temp directory.

## Risks / Trade-offs

- None beyond a documentation and test edit. Rollback is the revert of this Change's commits.
- The test fix changes no publisher behaviour; a later change to `near` must keep the report test and the tests
  that call it in step.

## Rests on

`docs/research/one-source.md`, `docs/reference/operations.md`, `docs/reference/data.md`, `CHANGELOG.md`.

## Review

One independent review before archive; its findings are answered in code or here.

A fresh agent session on a copy of the lane reviewed `bdf3322f..e9288005`, found the test fix correct and asked
for changes in the record; the commit after `e9288005` answers them:

- The design named no research page, which the check on active Changes requires of a queued item. `Rests on` now
  names `docs/research/one-source.md`, the page the archived `delivery-layout` design rests on.
- The rollback line said "commit" where the Change has more than one; it now says "commits".
- `src/cli/facts.mjs` treats a sibling such as `<cwd>/..cache` as outside the working directory because it tests
  for a leading `..`. The defect predates this Change and is left for its own Change.
