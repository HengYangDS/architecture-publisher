## Context

See [proposal.md](proposal.md). The queue item `compositions` asks that a plate's blank space and balance be improved
by the product's own mechanism. On 2026-11-29 the causes of the 47 published plates that miss the blank gate were
split, and a prototype set the summary above five plates' figures. A committee of three seats looked at the pages in
two rounds (`docs/research/reading-above.md`); its decision is the holder's under the owner's word that product
questions are the holder's to settle, with a committee where they are unsure.

## Goals / Non-Goals

**Goals:**

- A plate whose figure beside its summary leaves a large blank takes the summary above, where that gives the reader a
  larger figure or a clearer one.

**Non-Goals:**

- The other causes of blank in rows of cards (a lone card on the first or last row, a part alone in a column, a figure
  shorter than its box), which this rule does not reach.
- The matrix on a sparse view, and the empty band beside a reading above, which belong to the matrix and to the
  reading above.

## Decisions

1. A summary stands above a figure that leaves blank beside it only for a gain the reader sees, and loses no gate.
   - Rests on: `docs/research/reading-above.md`: on 82 published plates the rule moves four, which then pass every
     gate, and the passing plates go from 35 to 39; a looser rule also moved ETHOS `peers` for its blank alone,
     which all three seats found no better above. The review of the Change found that above was tested for the blank
     gate only, so a plate could gain it and miss another gate it passed beside.
   - Considered: no rule, which keeps the plates blank at their smallest type; the summary above wherever the figure
     there passes the blank gate at no smaller step, which moves a plate for its blank alone.
   - Chosen because: the owner's words of 2026-10-28 ask for no large blank, and those of 2026-11-15 and 2026-11-16 put
     the figure and the reader in a talk first; a plate moves only where its figure grows or its wiring clears, and it
     misses no gate its figure beside passes, the terms a plate takes any other drawing on (`takesBeside`, terms.mjs).
   - Applies to: each plan of a plate in tiers (`widthOf`), as every width and reading is chosen; the plate then takes
     a plan on its terms (`takenPlan`). A plan that sets its summary above in this way and misses no gate leaves the
     plate no ranked plan to try, as any plan that misses none.
2. Only a view left in tiers takes its summary above in this way.
   - Rests on: the review: a plate drawn as a matrix, a radial figure or a spine takes the box of its figure in tiers
     (`barePlan`), so the rule would weigh a figure the plate does not draw and change the box of the one it does. ETHOS
     `admission` turned into a matrix that way, not through the matrix rule as the committee had read it, and all three
     seats found that matrix sparse; a larger box also raises the type step a radial figure or a spine a rule takes must
     match.
   - Considered: weighing the figure the plate draws, which the box the summary leaves decides, so the choice would go
     round; keeping the reading of every composition its figure in tiers sets, stated and tested.
   - Chosen because: the rule weighs a figure in tiers, so it decides only for a plate drawn from one; a view its author
     or a composition rule draws otherwise is planned with its summary beside and drawn as before (`composePlates`).
     Whether a matrix may take the box a summary above leaves is the matrix rule's question.
   - Applies to: a view whose author names a matrix, a radial figure or a spine, or that a rule draws as one, including
     one whose figure there is refused and drawn in tiers.
3. No cap on the reading's lines.
   - Rests on: the plates that move take 3 to 5 lines above at one measure for every language; the rule already
     refuses a figure set smaller above than beside.
   - Considered: a cap of five lines, which one seat asked for.
   - Chosen because: no published plate needs it, and the type-step condition refuses a reading long enough to shrink
     the figure; a cap would join where the planner wraps the reading above (`standfirstOf`).
   - Applies to: the reading above any figure.
4. The rules that choose a view's composition stand in their own module.
   - Rests on: the planner held 496 effective lines on dev and 506 with the rule, over the repository's 500; the
     radial, spine and matrix rules (`compositionOf`, `shapesOf`, `byMatrixRule`, 29 lines) read the view and its
     route defects only, never a layout.
   - Considered: trimming comments, which the measure does not count; moving the reading's own choice out, which reads
     the planner's private layouts.
   - Chosen because: the composition rules are the planner's one part with no tie to its layouts; they move as they
     are, and the planner keeps 484 lines.
   - Applies to: `src/poster/compose/composition.mjs` and its three tests.

## Risks / Trade-offs

- A plate that sets its summary above leaves out the list of where each part lives beside the figure; every part named
  on the plate leads to its paragraph in the index, which lists its files, and a plate already leaves the list out
  where its column is too tall.
- A view a composition rule takes and whose figure there is refused keeps its summary beside a figure in tiers that may
  leave blank; ETHOS `admission` is one.
- Planning lays out 34 figures more over the published plates, 49,005 against dev's 48,971 (0.07 percent), and took
  251.8 seconds of the planner's time with either code: the figure below the summary is laid out for a plate that
  misses the blank gate beside its summary, and a plate of another composition than tiers is planned twice, on
  layouts already measured.
