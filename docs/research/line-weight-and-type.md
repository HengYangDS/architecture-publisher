---
subject: architecture-publisher:research-line-weight-and-type
role: research
state: canonical
relations:
  governed_by: ../reference/product-contract.md
---

# Line weight and line type on a drawing sheet

A research page, split on 2026-12-19 from §13 of [laying out a column figure](layout-and-routing.md), whose §12 the
question follows. It records the scheme decided on 2026-12-17.

## Question

The owner read the sheets of the column figure's §12 and found the weights still unsettled: the frame, the cards, the
block and the relations each kept a weight of their own, and the lighter line read as faint rather than as a kind.
What does a drawing standard do with weight and with type, and how few of each does a sheet need?

## Short answer

Three weights in the ratio 1:2:4, as ISO 128-20 sets them, and a line's type for everything else, every type at a
relation's weight. An implied relation is drawn in its own short dashes and numbered in parentheses.

## What was read

**The standards.** ISO 128-20 sets line widths in the ratio 4:2:1 and gives each line type, not each width, its
meaning; its dash is 12 line widths, its gap 3 and its long dash 24. ISO 128-24 draws the main representation of a
diagram in a wide continuous line and grid lines narrow, two widths in the ratio 1:2, and frames a field in a long-dash
double-dot line. ISO 5457 draws the frame at 0.7 mm and the grid at 0.35 mm, and GB/T 14689 the frame thick and the
sheet's edge thin. IEC 61082-1 draws a boundary frame in a dash-dot line and keeps two widths of one type at least 2:1
apart. ASME Y14.5-2018 §4.4.6 and ISO 129-1 set a reference dimension, one derived from others, in parentheses.
Structurizr styles a relationship as solid, dashed or dotted, and UML marks a derived association with a slash.

**The evidence on reading.** Sterzik et al. (VIS 2023) measured the just noticeable difference of line attributes and
found width gives the most levels; Akbulut (2023) found width and lightness interfere, so a thinner line in a paler
tone is read as one change, not two. Schwank (2016) found dashed lines read best for secondary edges.

## Findings

**The scheme.** Three weights, 1:2:4 as ISO 128-20 sets them: 0.53 pt for the inner grid, the plaques and the rings and
the sheet's outer edge; 1.07 pt (1.6 px) for a relation, a card, the inner frame and the block's outer cells; 2.13 pt
(3.2 px) for the hub lines. A line's type carries the rest, every one at a relation's weight: continuous for a
relation, short dashes of 9 px with gaps of 6 px for a relation others already lead to, long dashes of 24 px with gaps
of 6 px for a planned one, dots for a retired one, and the boundary in a dash-dot line, 24 px dashes broken by 2.5 px
dots. The implied relation's number is set in parentheses, `(R3)`, after the reference dimension, and its ring is
drawn wider, 30 pt (45 px) against a plain ring's 22 pt (33 px).

**The ring's width.** The plain ring was made smaller at the same time (24 pt before) and set at 22 pt rather than
20 pt, because the ring's width decides which column grouping the rank picks: at 20 pt the best crossing-one grouping
of the peers view ranked first (cost 3.675 against the zero-crossing grouping's 4.041), and at 22 pt the zero-crossing
grouping ranks first (4.004 against 4.504), so the peers view has no crossing. Measured on the ten ETHOS Chinese views
at 20 pt and 22 pt, crossings fall from 5 to 4, route defects from 2 to 1 (`proof` 1 to 0) and bends from 82 to 78; no
view gains a crossing, a route defect or a bend.

**A count clear of the ring.** A cited-file count stands 9 px from its line, 6 px further out, or on a short run past
the widest ring a sheet sets on it — half that ring's width and 2 px of paper from the line (`ringWidestOf` in
`tokens.mjs`, `drawCount` in `lines.mjs`) — so a count never stands under an implied relation's 45 px stadium: before
that rule the count of `cli-ref-admission` stood under the `(R8)` stadium on the peers view, and on the ten views at
22 pt no count stands under a ring.

## What was compared

The scheme replaced the lighter line of the column figure's §12, which told an implied relation by a paler tone; the
evidence on reading above found that width and lightness are read as one change. Dropping implied relations from the
figure, as Graphviz's `tred` and a Hasse diagram do, was not chosen.

## What follows

The table of lines (`src/house.json`, `lines.rows`) holds the weights and patterns, and the
[line values](../reference/lines.md) write them out. The scheme applies to every plate; a plate drawn in the grid of
tiers marks no relation as implied, so only a figure off that grid draws the short dashes.

## Not established

No reading has tried the dashed line or the parentheses, and the row stays marked not yet tested by a work. Dropping
implied relations from the figure remains the owner's to choose.

## Record

The `implied` row stands by the owner's ruling of 2026-12-17, as the [line values](../reference/lines.md) record, on
the standards and the measured views above. The page was split from the column figure's research page on 2026-12-19,
with no finding changed; the measurements of the ten views are those that page records, and it names no working
directory beside them.
