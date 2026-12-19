# Design

## Context

The style layer was built in a separate checkout and merged on the Forge, outside the accepted line. Its last head,
`260349bd`, passed the verification workflow on Linux ARM64, Linux x86-64 and macOS; the accepted line stands at
`6163167a`. The commits between them do not meet the repository's commit policy: most subjects fall outside its
grammar, several commits carry no signature, and the Forge's merge commits carry a signature of another format. The
Forge's `dev` already holds that head. See proposal.md for why the layer is wanted.

## Goals / Non-Goals

**Goals:**

- The accepted line takes the tree the hosted verification passed, with two code files and two documents split to
  meet the repository's size ceilings and this Change's artifacts beside it.
- The specifications state the behavior the layer adds, read from the documents and the release notes it carries.

**Non-Goals:**

- No behavior beyond the tested tree: no code, test or document of the layer is rewritten here, beyond the split.
- The drift between `Where a plate's notes stand` and its implementation (modules and bands the engine no longer
  tries) predates the layer and stays for its own Change.

## Decisions

- **One commit carries the layer.** The lane takes the tree of `260349bd` as one signed commit on the accepted head.
  Replaying the thirty-five commits was rejected: their subjects and signatures would have to be rewritten one by
  one, three merges resolved again, and none of the intermediate states was ever tested; only the final tree was. The
  originals stay readable on the Forge through the pull requests that merged them.
- **Two files are split under the code ceiling.** The commit hook refuses a file over 500 effective lines, and at
  `260349bd` `src/poster/lines.mjs` held 509 and `tests/plates-sheet.test.mjs` 574; the Forge's workflow passed them
  without that measure. The lines' stroking geometry moves unchanged to `src/poster/lines/strokes.mjs`, and the
  one-ink tests to `tests/plates-one-ink.test.mjs`, with the work and facts both test files use moved to
  `tests/fixtures/plates-typeset.mjs`. Raising the ceiling in `.ethos/rules.toml` was rejected: the paradigm admits a
  higher value only with a reason, and a file that a split brings under it gives none.
- **Two documents are split under the length ceiling.** The proof refuses an authored document over 500 nonblank
  lines; at `260349bd` `docs/reference/model.md` held 505 and `docs/research/layout-and-routing.md` 522. The model
  reference's guide section, which describes a file beside the model rather than a field of it, moves to
  `docs/reference/guide.md`; the research page's section on line weight and type, a question of its own, moves to
  `docs/research/line-weight-and-type.md`. Each moved text keeps its words; the pages that linked to it link to its
  new place.
- **The layer rests on two research pages.** The column figure rests on `docs/research/layout-and-routing.md`, and
  the lines told apart by type on `docs/research/line-weight-and-type.md`.
- **The specifications follow the layer's code.** Each requirement is drawn from the Unreleased release notes and the
  reference documents in the tested tree, then checked against the code and tests at `260349bd`; where the two
  disagree, the requirement states what the code does. An independent review found eight such places, among them that
  only a figure off the grid of tiers dashes an implied relation, and each was corrected against the code. Inventing
  requirements for undocumented details of the drawing sheet was rejected: the house tokens own those measures, and
  the tests hold them.
- **The share is one house token.** `plates.grid.figure` holds 0.75; the plan and the notes read it, so the plate's
  split is stated once. The requirements name the share rather than modules, which the engine does not use.

## Risks / Trade-offs

- [The layer's finer history is lost from the accepted line] → the pull requests on the Forge keep each original
  commit and its review.
- [The Forge's `dev` holds commits the accepted line does not] → publication replaces it with the accepted head, so
  both hold one line again.
- [The split tree is not the one the Forge tested] → the moves change no statement; the static checks and the test
  files that import the moved code pass on it, and the full proof runs the whole suite on it.
- [The research index already omitted `portrait-page-form.md` before the layer] → the two pages this layer rests on
  are indexed here; that older omission stays for its own Change.
- [A requirement could misstate a behavior] → each was checked against the code by a reviewer that had not written
  it; the full proof runs the layer's tests, not the requirements' words.
- [The release notes and `docs/reference/lines.md` describe the implied line without naming the figures that draw
  it] → they stay as tested here; their wording is corrected in a later Change.

## Migration Plan

A model keeps its page style; every plate is laid out again at the new share. Reverting this Change's commit restores
`6163167a`'s plates.
