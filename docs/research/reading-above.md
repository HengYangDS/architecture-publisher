---
subject: architecture-publisher:research-reading-above
role: research
state: canonical
relations:
  governed_by: ../reference/product-contract.md
---

# A plate that leaves blank beside its reading

A research page. It records which published plates leave a large blank beside their reading, what a rule that sets
the reading above the figure instead does to them, what a committee of three seats found when it looked at the pages,
and what the census of every published plate measured. It decides nothing itself: the rule enters the product through
the `compositions` item's Change `set-the-reading-above-a-blank-figure`, whose design repeats it as Rests on /
Considered / Chosen because / Applies to.

## Question

Where a plate sets its view's summary beside a figure that leaves a large blank, would the page be better with the
summary above a figure that takes the full width, and on what condition, so that the rule holds for works not yet
drawn?

## Short answer

Yes, where its author and the composition rules leave the view in tiers, the figure beside its summary misses the blank
gate, and the figure below it passes the gate, misses no gate beside passes, wires no worse and gains what a reader
sees: a larger type step, or at the same step strictly better wiring. On the 82 plates of the twelve published editions
four plates move, and the plates passing the blank gate go from 35 to 39; none misses a gate it passed. A rule that
moved a plate for its blank alone was refused, and so was one that weighed a figure in tiers where the plate draws a
matrix.

## What was read or measured

- The 82 plates of the twelve published editions as pinned on 2026-11-29, built with the code of
  `typeset-every-published-work` (dev 0aefb27f), planned twice by the planner's census, once with that code and once
  with the rule as the Change writes it (2026-11-29 13:41 to 13:53, light runs): 35 and 39 pass the blank gate. The 35
  counts the publisher's own English files plate, which that Change sets above its figure, missing the gate, where the
  code before it refused the edition; the Changelog's count of 36 for the matrix's measure is of that code. The four
  plates that move are AIGW Client `readiness` in English and Chinese (type step 1 and 2 to 4), Film Kit `acceptance`
  in English (step 1 to 2) and the Responses proxy's `install` in Chinese (step 1 to 4); all four pass every gate
  after. Planning lays out 34 figures more, 49,005 against 48,971, and took 251.8 seconds of the planner's time with
  either code, on a host other work loaded.
- A first form of the rule, which also took a plate above at the same type step and wiring, moved a sixth plate,
  ETHOS `peers` in English, whose only gain was its largest blank, 0.132 to 0.100 of its field.
- The prototype the committee judged moved a fifth plate, ETHOS `admission` in English: its figure in tiers missed the
  blank gate beside its summary, and with the full width the matrix rule drew it as a matrix above the summary (5
  crossings and 3 route defects in tiers to none). The Change's review found that a plate drawn as a matrix, a radial
  figure or a spine takes the box of its figure in tiers, so the rule had weighed a figure the plate does not draw.
- The five editions built whole with each code (2026-11-29, under one ticket): every page set; one picture a plate,
  the page as built today above the page with the prototype, for the committee.
- On the plates that move, the reading above takes 3 to 5 lines, wrapped at one measure for every language, 32 ems at
  the summary's size.
- The fixture models of the repository's tests: no plate among them moves; each sets its reading beside a figure that
  is already at the largest type step, or passes the blank gate.

## Findings

The committee met on 2026-11-29: three seats, agents each alone on the same brief and the six pictures (a talk on a
large screen; a book and information designer; the product's maintainer), in two rounds; in the second round each
seat read the holder's checks of the points it raised.

- **The rule.** All three take it, on the condition all three asked for in the first round: a gain the reader sees,
  not the blank alone. Under it `peers` stays beside, where all three found the page no better above.
- **A figure the plate does not draw.** The seats were told that `admission` turned into a matrix through the
  product's matrix rule, and judged that matrix apart. The Change's review then found the rule had given it the box;
  the rule now decides only for a view left in tiers, and `admission` stays beside, which one seat had asked for.
- **The files beside the figure.** Three of the four plates that move set, beside their figure, where each part lives; above,
  the plate sets the summary alone. All three first asked to keep the list; all three withdrew it in the second round,
  since every part named on a plate leads to its paragraph in the edition's index, which lists every file, and a
  plate already leaves the list out where the reading column is too tall for it.
- **A cap on the reading's lines.** One seat would cap it at five lines; two found the type-step condition enough,
  since a reading long enough to shrink the figure is refused by it.
- **The matrix.** All three found the matrix of `admission` sparse, about one cell in seven filled.
- **What the gate does not see.** On every plate with a reading above, the part of the band right of the reading's
  32 ems is empty; the blank gate measures the figure's field and does not see it (two seats).

## What was compared

| Rule                                                           | For                                              | Against                                                                |
| -------------------------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------- |
| None: the reading beside the figure wherever it wires no worse | no plate changes                                 | four plates keep a large blank and their smallest type                 |
| Above wherever it passes the blank gate at no smaller step     | six plates pass                                  | `peers` moves for its blank alone and reads no better                  |
| Above for a larger step or better wiring, in any composition   | five plates pass, each with a gain a reader sees | `admission` becomes a sparse matrix, by its box                        |
| Above for a larger step or better wiring, a view left in tiers | four plates pass, each with a gain a reader sees | `admission` keeps its blank; three plates list files in the index only |

## What follows

Amended 2026-12-23: the Change `grid-every-page-style` replaced the summary above a figure and in the plate's head: a summary stands in the column
beside the figure on every plate, so that no words change a figure's region.

Until 2026-12-23 the planner set a view's summary above its figure, at the full width, where its author and the
composition rules left the view in tiers, the figure beside the summary missed the blank gate, and below it passed
the gate, missed no gate the figure beside passed, wired no worse, and set a larger type step or, at the same step,
strictly better wiring. This applied to every view in tiers with a summary whose figure gave up width for it; a view
drawn as a matrix, a radial figure or a spine kept its summary beside.

## What is not established

- The seats were agents reading pictures, not people reading pages.
- The empty part of the band beside a reading above, which no gate measures.
- The matrix on a sparse view that reads as a flow, and whether a matrix may take the box a summary above leaves,
  which are the matrix rule's questions.
- A cap on the reading's lines: no published plate needs one; it would join where the planner wraps the reading above.

## Record

2026-11-29, the publisher's maintainer, an agent under the delegation. The working material, the brief, the
seats' answers, the pictures and the census, lies in the ignored local directories
`build/runtime/work/compositions/standfirst-committee` and `build/runtime/work/compositions/standfirst-proto`.
