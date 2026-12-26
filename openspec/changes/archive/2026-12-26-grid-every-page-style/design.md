# Design

Rests on: `docs/research/palettes-and-styles.md`.

## Context

The archived design of `add-notebook-page-style` (2026-12-23) names the causes the grid repairs and the owner's
principles it serves: one paradigm, no coordinate set by hand, a composition of the whole page, the paper filled, regions
divided by a clear logic, a clean and even look. It left four styles on the per-plate engine until the owner had seen
the grid. The owner accepted it that evening and asked for the rest.

Two rulings bound the notes and the names: a part's description may not be missing from both the figure and the side
(「组件说明不能在图上和右侧都没有」, 2026-12-08), and a name never wraps but is set smaller (2026-12-08).

## Goals / Non-Goals

**Goals:**

- One engine and one statement of the grid for the six styles.
- Everything the older default style could set still stands, and what does not is named so its author can act.
- The older engine, its rules, its tokens, its documents and its tests removed, not left beside the new.

**Non-Goals:**

- The model's format: `views[].composition` keeps its four values.
- Archify's page, which lays out its own diagrams.
- A drawing sheet of more than 16 parts or 16 relations: its schedule refuses them, as before.

## Decisions

1. **The grid is the house's, not a style's.** `plates.grid` states the way between columns, the letters a card holds, the
   strip's length, the padding and the type steps. Change 1 had set a card's width by hand for each style, 13.5, 14.5 and
   15 ems. Measured, those numbers were the faces' widths: a letter runs 0.488 em in Source Sans 3 semibold and 0.564 in
   Work Sans Bold. So the house states 24 letters, and each style's card follows from its face: 13.0, 13.7 and 14.9 ems.
2. **The wires' way comes before the card.** With cards at 15 ems the register's columns stood 70 px apart, and the view
   `edition` of architecture-publisher crossed 11 wires; with 108 px between them it crosses 1. Columns are counted, not
   stated: the region's width over a card and a way, rounded. The region holds 4 at the largest step and 5 or 6 at the
   smaller ones, so a tier of five or six parts stands whole there; at the largest step it is cut inside the tier, as the
   owner agreed for `notebook` and `swiss`.
3. **A row may be spread.** Placement keeps cards near those they relate to, which left a row of two in the middle. Each
   placement is offered again with its rows of several cards at the region's sides, and the cost chooses. The blank of
   architecture-publisher's five-tier overview fell from 0.30 of the region to 0.09 without strips.
4. **A wire stays in its region.** The layout took a lane outside the cards to save one crossing. Each such layout is
   offered again with its wires kept between the outermost cards, and an outside lane costs as much as five crossings. It
   is drawn only where the page leaves it room, as a sheet's frame does, or at the least type step. What had forced lanes
   was a wire sent through a gap that a label filled: a wire now passes beside the label or by another gap. A lane between
   two parts inside runs round the cards, and the boundary takes it in, as it does the words on every wire inside.
5. **Words to the side, structure in the figure.** The region and the column are the page's, so neither gives way to the
   other. A note takes the text size or the least smaller one that fits, then each part's first detail alone. What still
   does not fit is left out, and the build names the view. The number of a part's files moved from its card to its note,
   which freed the card's second line.
6. **An author's composition, never a rule's.** The rules drew one view as a matrix beside another in rows, so a work
   mixed four kinds of figure. No published view names a composition. The three kinds stay for an author who does, in the
   same region, on every style.
7. **One type step, and its cause named.** `held` records for each view why it does not stand at the step above.
8. **Strips follow the type step.** Three lengths were tried in turn and the whole work planned again for each. The length
   is now 10.5 ems of the name, which every card holds. It was 11 ems while a figure's field hung a hang past its region
   on each side; inside the region the columns leave a card 289 px wide at the largest step, 257 px within its padding,
   and the strip token is shared by every style, so all strips are half an em shorter.
9. **A sheet's schedules stand on fixed columns.** The schedule of parts in the first three zones and the schedule of
   relations in the last three, each in two fixed groups of eight rows (the owner's decision of 2026-12-25 05:02). A word
   wider than its column, or a schedule with more entries than its groups hold, is refused and the column does not
   widen; the author shortens the word or bundles the parts it names. A sheet sets names and titles as its author writes
   them. The columns of numbers read `No.`; the schedule's own title says of what.
10. **An unboxed part is as wide as its words**, and no narrower than the ports on its fuller side, so that a wire starts
    at the words (`monograph`). The cards of a column take one width so that their edges align; words without a box have
    no edge, and widened so, their wires started on blank paper. Of 839 wire ends in three works, 71 stood more than 30 px
    past the words and 4 do now, with 91 crossings for 99.
11. **The page that teaches the marks shows a card as it is drawn.** Its specimen set the part's details, which no plate's
    card holds any more. It now carries the number of the part's note instead, and a group of marks the edition does not
    draw leaves the page. With it went the code that set details on a card.
12. **What the boundary says is checked on the figure drawn.** Spreading a row, and a lane round the cards, could widen the
    boundary over a part outside. A figure whose boundary covers such a card is not drawn, so the claim rests on the
    drawing and not on the steps before it. Of 973 random models, 808 plates with a boundary broke it nowhere; the engine
    before broke it on 23 of 132.
13. **A named composition stands alone.** It takes a type step of its own and no longer holds the work's step down. A
    matrix is not drawn on a page that keys its figure or schedules its relations itself, since such a page has no words
    for its cells; no published work names one.
14. **A sheet's number stands over the name.** The name kept clear of the number at its sides, which set it as small as 9
    points. The card now leaves the number its height, 9 px more at the least step and none at the others.
15. **Words on a line stand on one row where they can.** The owner ruled on 2026-12-24 that they are never folded: the
    author shortens them or they stand elsewhere, on every plate. An arrangement is still chosen with one place for
    every relation's words; the words are then set on one row and are folded only where no arrangement holds them so. In
    the register the words folded fell from 91 of 722 to 34 over five works, at the same type steps or larger, for 4
    crossings more. filmkit, which draws the most relations, folds 4 of 155 and crosses 18 times in English where it
    crossed 10, and 21 in Chinese where it crossed 19. What is left stands mostly between two cards of a row, whose gap
    is 4.5 ems. A wider gap or another place for those words, and the refusal the ruling asks for, are a Change of their
    own.
16. **Rows and wires are chosen for the fewest crossings.** The owner asked on 2026-12-24 for fewer crossings and for
    the premises behind them. Of the 20 views that crossed, 19 have planar graphs, and only 2 of 41 views declare tiers:
    the engine crossed the wires. Its false premises, and what replaced each: rows follow the arrows, no crossing
    counted (`src/layout/arrange.mjs` seeks rows and orders over the graph alone); a row's order weighs neighbouring
    rows only (the order found is kept); long wires take their gaps one by one, so the first stood in the middle of a
    gap that holds four (`leadsOf` leads all together); a wire between rows leaves by head or foot (any side); none runs
    round the outside (a lane costs less than a crossing, and the columns draw in for it); two cards of a row that
    others part are joined under it (or over it); relations of one label share a wire (only where it crosses no more);
    any words fit between two neighbours (they keep their place, or the cards part); in a channel a wire takes the
    highest free track, so the nearer of two wires from one card could not lie under the farther and crossed it twice
    (the order of wires is their order down the channel); words take one place whatever their width (their own, once the
    rows are chosen); a crossing costs 6 % of the region's blank (16 %). An independent review on 2026-12-24 found that
    no wire left by a side, since a way by a side was priced above every other; a figure is now laid out with the sides
    open and closed, and the two are weighed, a turn costing half a point. It found the search unbounded in a dense
    view; it is bounded by the arrangements it weighs, not by a clock.
17. **A crossing is a bridge, a joint a dot.** The gap was 3 px either side and hard to see. The level line runs over the
    upright one, which is broken either side of the crown. The web page's diagrams are drawn by Archify, which marks a
    crossing with a gap of its own and has no setting for it.
18. **A relation that skips rows is weighed against the wires of every row it passes.** The order search weighed a long
    wire only in the rows of its two ends, so a row between them could be chosen as if the wire were not there. The
    second pass lays the wire straight between its ends across the rows it passes and prices the crossings it makes
    (`wire-cost.mjs`, `refineLongWires`). Total crossings over the six samples fell from 108 to 104, and monograph rose
    from 22 to 36: the pass took the long wire's path from the first pass and kept it while it chose another placement,
    so the price it paid was not always the one the wires met. The bank example's first plate draws one crossing where
    it drew none (`tests/delivery.test.mjs` records it). Pricing each candidate by its own path, keeping the cheapest
    across the plain pass and up to three rounds, was built and run on all six styles (24f48bdb): the five monograph
    samples it helped fell from 28 crossings to 22 and the bank returned to none, but across the twelve samples the
    total rose from 104 to 119 (register and signature 18 to 25, swiss and notebook 13 to 16, monograph 36 to 31,
    drawing 6) and three tests on the unrelated models failed; it was reverted. The single pass stands; the monograph's
    rise is recorded as open. Sizing each relation's label in the structure search at the width the worded plate sets
    (`wordedLabel`, 7136ace1) was built and run on the twelve samples: register and signature 13, monograph 35, drawing
    6, but swiss and notebook 21 and two register works set at 12 pt, 109 in all; it was reverted.
19. **Every unfolded stage of a figure is weighed, and the fewest crossings wins.** `figureOf` returned from the first
    `[folds, wide]` stage that held the words, so a wider list whose best figure crossed fewer wires never ran. All
    unfolded stages are now weighed and the figure with the fewest crossings stands, then the lowest cost; folded stages
    are still tried only when no unfolded one holds the words. Total crossings fell from 104 to 93 (monograph 36 to 26,
    swiss 13 to 12) with the steps unchanged. Six label rows in a channel would have lowered them to 58, but let one
    language's words stand in an arrangement the other's did not: a view's rows and columns must be the same in any
    words, and `plate-grid.test.mjs` failed on monograph, so the limit stayed at three (3207b1eb).
20. **The arrangement is the wordless search's own, and the six-row limit is closed.** Choosing the arrangement by
    how the words wire (decision 19) gave one view different rows in two languages; at six label rows the
    cross-language test failed (3207b1eb). Taking the wordless search's best arrangement alone makes the rows and
    columns the same in any words, but the wordless layout sizes each label at one place (7 em) and two lines, and
    words set on it can run wider or taller. On `ethos/en` at 16 pt the accepted wordless figure of `proof` ran a wire
    past `native-tools`, a part outside the repository (x 84 to 246), at x=246; the boundary drew its left edge one
    padding left of that wire, at x=226, inside the card's own edge, so the card counted as enclosed and the plate was
    refused (`outside_enclosed`). Five trials, each measured on monograph samples alone, none held the steps of the six-row
    trial: the wordless best arrangement alone with six rows (`ethos/en` 16 pt, 1 crossing; `ddwg/en` 13.3 pt, 3;
    `filmkit/zh` refused on `acceptance`); worded labels capped at the place width (`ethos/en` 12 pt; `ddwg/en` 13.3 pt, 5;
    `filmkit/zh` refused on `acceptance`); words folded into the place instead of widening it (`ethos/en` 12 pt; `filmkit/zh`
    13.3 pt, 1); a fixed label box one place wide and two lines high (`ethos/en` 12 pt, 0; `ddwg/en` 13.3 pt, 3); and that
    box with corridors kept clear of outside cards in the neighbouring rows, which let `proof` stand at 16 pt
    (`ethos/en` 16 pt, 1; `ddwg/en` 13.3 pt, 3; `filmkit/zh` 12 pt, 0). `MAXIMUM_LABEL_ROWS` stays at three and decision 19's
    selection stays. A word-independent selection needs the worded layout to be the wordless geometry with words set
    inside its boxes alone; until then the six-row gain is set aside.
21. **A style's page gives its figure the grid's field, and its overview the pitch its face needs.** The terminal page
    reserved 282 pt above and 110 pt below, leaving its figure 508 pt where the grid's least type step needs 523 pt for
    five tiers, and the mono face sets relation labels on two lines. The owner chose on 2026-12-26 to keep the terminal
    look and give its figure the field the other styles give theirs: the head is compacted to 122 pt with its three
    baselines inside the inner frame (facts 40, title 68, question 88 pt), the view's summary stands justified at the head
    of the side column (`page.terminal.side.summary`), and the status bar stands in the foot margin below the figure's
    ground (gap 12 pt, height 28 pt), so the region is 706 pt tall (1059 px). The overview page's line pitch becomes a
    style token (`page.overview.pitch`, read by `_overview-pitch` in house.typ and shared by the masthead and the body);
    terminal sets 13 pt, which keeps its English overviews above the foot. The drawing sheet's vertical inset narrows
    from 24 to 16 pt (figure 902 px), so architecture-publisher's five-tier overview stands in the sheet's cell; its
    schedules stay on fixed columns as decision 9 states. With these, the works that were refused on the terminal page
    (architecture-publisher in both languages, `ethos/en`, `aigw-client/en`, `filmkit/en`) build again.

Alternatives set aside: the style-by-style numbers of Change 1, which a new face would have to tune again; laying a
structure out for the work's own card width, which gives two languages two figures; four columns at every step, which
refused tiers of five.

## Survey

`tool-survey` on 2026-12-23 found no installed Skill, library package or command that lays a graph out in rows and columns
within a region; the owner of the task is this repository's `src/layout/`, which the grid already uses.

## Measured

Six published works in both languages, 82 plates a style and 70 on the drawing sheet, built on 2026-12-24 at 161e3b10
(decision 19). Crossings are per plate; blank is the mean share of the region its largest empty rectangle covers; steps
count the works at names of 16, 13.3 and 12 points. At 88fd2b3f (before decision 19) crossings were register 0.22,
signature 0.22, monograph 0.44, swiss 0.16, notebook 0.16 and drawing 0.09; on 2026-12-23, before decision 16, they were
register 1.7, signature 1.7, monograph 2.3, swiss 1.9, notebook 1.7 and drawing 1.5.

| Style     | Crossings | Blank | Works at 16 / 13.3 / 12 pt |
| --------- | --------- | ----- | -------------------------- |
| register  | 0.22      | 0.129 | 12 / 0 / 0                 |
| signature | 0.22      | 0.129 | 12 / 0 / 0                 |
| monograph | 0.32      | 0.150 | 10 / 2 / 0                 |
| swiss     | 0.15      | 0.137 | 12 / 0 / 0                 |
| notebook  | 0.16      | 0.131 | 12 / 0 / 0                 |
| drawing   | 0.09      | 0.137 | 7 / 1 / 2                  |

- filmkit is refused on the drawing sheet: its views `narration` and `picture` draw 17 and 19 relations.
- In the register, without strips, 40 of 41 views stand alike in Chinese and English.
- Tiers the default style sets, tried from 5 by 1 to 5 by 6 parts with short and with long words: all that stood before
  stand, and three, four or five tiers of six parts besides. Seven single parts stand with short words, as they did not.
- Fifteen random graphs of 8, 11 and 14 parts: 0.1 to 4.2 s each, most under half a second, where the older plan took 0.3
  to 11.5 s.

## Risks / Trade-offs

- [Every published edition changes its look at its next build] → the owner saw the grid on two styles first, and sees the
  four before this Change is archived.
- [A name longer than about 32 letters is refused] → the refusal names the part; the longest published name has 33 letters
  and stands in every style.
- [A tier's name is printed on no style] → tiers still fix the rows; the owner accepted this on `notebook` and `swiss`.
- [A dense view sets a whole work smaller] → the build names the view, and the step is never under 12 points.
- [A figure's field is its region, so its cards are 2·hang narrower than the candidate's] → `hang` stays the inset the
  cards keep inside the region and the lanes reach the region's edge; a work whose figure needs the width keeps a
  smaller step. Big Bank fell from the 13.3-point step to the 12-point step and its two longest names to 10.7 points,
  where the candidate stood at the larger step. The edge-room Change's note that existing card widths and columns stay
  does not hold for the merged tree; this is the width of the decision.
