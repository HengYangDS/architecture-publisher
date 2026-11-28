## Context

See [proposal.md](proposal.md). The matrix (`draw-a-tangled-view-as-a-matrix`, 2026-11-27) left its rules, diagonal and
brackets out of the balance measure, so the cells of the half of the grid that flow order leaves empty count as blank;
its census recorded all 11 matrix plates missing the empty-space measure. After the tiers fill's third round (20 to 25
of 76 plates passing), 51 plates miss the blank gate, 11 of them these matrices. A committee of three seats judged the
11 pictures on 2026-11-29; the research page `docs/research/matrix-choice.md` records it.

## Goals / Non-Goals

**Goals:**

- A matrix is measured as a reader sees it: a ruled empty cell says "no relation" and is not blank.

**Non-Goals:**

- The 40 plates in tiers that miss the blank gate; the queue item's next round takes them.
- How a matrix is drawn: its cells, rules, diagonal and brackets are drawn as before.

## Decisions

1. A matrix's rules are ink as strokes.
   - Rests on: the three seats read every one of the 11 plates' empty cells as a table, and voted to count the rules
     as a wire is counted; on the rendered pictures, with every visible pixel as ink, the 11 measure 0.026–0.070.
   - Considered: keeping the measure, which the seats judged wrong for plates that read as full; a guard on the share
     of filled cells or on the ruled region, which would fail every acyclic matrix, since a matrix is drawn only for a
     tangled view of at least 8 parts; leaving the rules out as the committee of 2026-11-27 advised, whose worry was
     a matrix flattered in its choice against tiers, which the balance gates never make (`MATRIX_RULE`).
   - Chosen because: a stroke divides the largest blank rectangle and the holes but is not mass, so a band of rows or
     columns crossed only by rules is still a blank band, and an empty cell whose inside, clear of the 8 px
     measuring strips its rules cover, is 240 px square or more is still a hole.
   - Applies to: the rules round the grid and between every two rows and every two columns, each twice its weight
     across, kept within the grid, darkened by its colour on the paper, as a wire's run is (`src/poster/lines.mjs`).
2. The diagonal and the brackets stay out.
   - Rests on: the diagonal crosses only the cells where a part meets itself, which the rules already bound; the
     brackets are the boundary, which no figure's measure counts.
   - Applies to: every matrix.

## Risks / Trade-offs

- [A sparse matrix passes the gate] → The holes and the blank band still count the empty cells; the 11 plates' new
  measures are in the census, and the research page names the three the seats found nearest to blank.
- [The centroid of a matrix moves] → The rules weigh as light strokes; the census reports the centroid gate.
