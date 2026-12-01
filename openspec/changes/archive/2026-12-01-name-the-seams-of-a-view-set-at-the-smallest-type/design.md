## Context

See [proposal.md](proposal.md). The queue item `compositions` asks that a plate's figure be set as large and as cleanly
wired as its view allows. Three Changes now on dev serve it: `draw-every-figure-without-stretched-cards`,
`set-part-notes-and-title-blocks-on-plates` and `draw-converging-relations-on-one-trunk`. After them, eleven of the 82
published plates set their figure at the smallest type step: eight drawn in tiers (the AIGW client's Chinese `adapters`,
Architecture Publisher's English and Chinese `overview`, ETHOS's English `intent`, `proof` and `runtime`, and its
Chinese `proof` and `surfaces`) and three matrices (DDWG's English `release`, Film Kit's English `narration` and
`picture`); none is a radial figure or a spine. On none of the eight does a lever the publisher holds reach a larger
step: notes beside or under the figure would set smaller type on seven and wire worse on one. A build already warns
where a plate cannot be drawn as its view names (`plate_composition_unfitted`); it says nothing of a view whose figure
composing can set at no type step larger than the smallest. This Change closes the item: it ticks `compositions` in
the contract, and `docs/research/figure-language.md` records which Changes held the item, what holds each clause and
what is left.

## Goals / Non-Goals

**Goals:**

- The author of a view whose plate, a matrix aside, is set at the smallest type step learns of it from every build
  and check, with the seams the model already gives the view.
- The warning costs no layout and changes no plate.

**Non-Goals:**

- Splitting a view, drawing it across two pages, or any other change to a plate, the manifest or an exit status.
- Seams the model does not state, such as the neighbourhood of a hub.
- A warning of a matrix.

## Decisions

1. The build tells the author and splits nothing.
   - Rests on: a view is its author's question and the model the one source of the views. The matrix's committee in
     `docs/research/matrix-choice.md` found a view too large for any one plate better split into narrower questions,
     which changes the edition's views; the ruling recorded in `docs/research/room-size-plate-fit.md` refused a split
     by the build before and left the answer to the author, in the model.
   - Considered: keeping the plates as they are, silent; splitting a view along its seams onto two or more plates with
     a key plate of the whole, which breaks one view to one plate (numbering, contents, index, manifest) and has the
     publisher ask questions the author did not; drawing the view across two pages, which suits paper and not the
     screen the edition is made for.
   - Chosen because: the holder decided on 2026-12-01, under the owner's delegation of 2026-11-15, for the warning
     with its seams: cheap, reversible, and it leaves the content to the author.
   - Applies to: `seamWarnings` in `src/poster/compose/seams.mjs`, gathered with the build's other warnings in
     `src/build.mjs`, which a build and a check both carry and report; the code in `src/refusal.json`.
2. The seams are the model's own: the tiers the view declares, else the model's groups that hold some of its parts and
   not all of them, each with how many it holds, else none.
   - Rests on: the model's schema: a view declares tiers, each a group's id or a tier of its own with a label and
     members, or members; groups are named sets of components, and the loader refuses a component in two groups. The
     loader resolves a view's tiers (`resolveTiers`, `src/model/load.mjs`), a group's id to the group's label and
     members, and the planned view carries them; the plate in tiers labels its tiers from them (`viewRows`,
     `src/layout/rows.mjs`).
   - Considered: resolving tiers again from the model as written; the rows the engine derives for a view without
     tiers, which are a layout's and not the author's; seams for a view the publisher generated (the whole model, the
     overview, a group's own view), whose group's view would name its own group and whose overview of group cards
     would name none.
   - Chosen because: the holder decided on 2026-12-01 that the seams are the view's declared tiers, else the groups
     that hold some and not all of its parts with their counts, else a message that says there are none, each named
     by its label as the edition names it; and, on the Change's review the same day, that a generated view names no
     seam and says instead that the model declares no views and that declaring views is how its author can split it,
     that a declared view's parts are the cards its plate draws without the context it shows, and that one declared
     tier is no seam, so such a view falls to the groups. The warning reads the tiers and groups the loader resolved.
   - Applies to: `seamsOf` and `messageOf` in `src/poster/compose/seams.mjs`.
3. Every plate whose figure is set at the smallest type step is warned of, but a matrix.
   - Rests on: a radial figure or a spine that a rule takes is drawn only at a type step no smaller than its view's
     figure in tiers would take (`src/poster/compose/plates.mjs`), so one at the smallest step belongs to a view as
     large as a figure in tiers there; one its author names is the same case. The three matrices at step 0 are dense
     by design (their largest blank is 0.028 to 0.071): a matrix's step is its cells' size, not a figure that failed to
     fill.
   - Considered: warning only of a plate in tiers, as the holder first decided, which left a radial figure and a spine
     out with no reason the code gives, as the review found.
   - Chosen because: the holder decided on 2026-12-01, under the owner's delegation of 2026-11-15, on the review's
     finding that no reason holds for leaving them out, that a rule with no reason does not stay, and so that every
     plate at the smallest step is warned of but a matrix. The census is unchanged in effect: no published radial
     figure or spine is at step 0, so the warned plates are the same eight in tiers.
   - Applies to: `seamWarnings`, which reads the plate's recorded kind and step.
4. The warning reads what composing recorded and lays nothing out; it stands in a module of its own.
   - Rests on: a plate records its composition's kind and type step; `src/poster/compose/plates.mjs` holds 495 of
     the 500 effective lines the repository allows a file.
   - Considered: a field on the plate's record naming the seams, which would change the record and the manifest; the
     warning in `compositionWarnings`, whose file has no room and whose callers pass the plates alone.
   - Chosen because: performance is the owner's direction for every repository, and the holder decided that the
     warning adds no layout. A matrix is the plate whose recorded kind is `matrix`. A plate whose view
     the planned views lack is an error of the caller's, raised with the view's name. A build or a check without the
     edition plans no plates, so it gives no such warning.
   - Applies to: `seamWarnings`; an extension of the seams, such as the neighbourhood of the view's hub, would join
     `seamsOf` after the groups, reading the hub as the radial rule reads it (`ringOf`, `src/poster/compose/radial.mjs`:
     the part related to the most others) and naming it with the parts it relates to. It is not built: the holder left
     it out on 2026-12-01.
5. The message names each seam by its label as a JSON string, in English as every warning of the build is.
   - Rests on: a label may hold a comma or a quotation mark, and the build's other warnings are English sentences that
     quote text they cite (`overview_line_loose`). The list takes no "and" before its last seam, which the holder kept
     on the review: the planner may not import the plan's or the command line's `series`.
   - Applies to: `seamsOf`.

## Risks / Trade-offs

- Six of the eight warned plates, the AIGW client's and ETHOS's, name no seam: their models declare neither tiers nor
  groups, so the warning tells the author only that the view is set at the smallest type step. No published model
  declares a group.
- The warning depends on a matrix recording its kind. The tests of `tests/plate-seams.test.mjs` compose small views and
  set the recorded step, and for a matrix, a radial figure or a spine the kind, by hand. Only two runs read real plates
  at step 0: the census, which composes the 82 published plates and calls the warning on each, as a build does, but not
  through the build; and `tests/check-seams.test.mjs`, a check of one small view that its figure sets in tiers at step
  0, which shows the build gathering the warning.
- Compose time: the warning reads each plate's record and draws no layout. In the census on dev `f4edc309` the 82 plates
  draw 69,467 layouts on dev and on the Change, each plate as many, and the warnings of all 82 take 3.5 ms. Composing
  them took 527.8 s on dev and 573.7 s on the Change in one batch, while the host's load rose past 60; both trees
  compose with the same code and draw the same layouts. Six of the plates composed again in the order Change, dev, dev,
  Change took 132.9 s of CPU on the Change and 134.0 s on dev, so the difference is the host's.
