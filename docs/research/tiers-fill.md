---
subject: architecture-publisher:research-tiers-fill
role: research
state: canonical
relations:
  governed_by: ../reference/product-contract.md
---

# Filling the tiers figure: five rounds of drawings and two committees

A research page. It records why most plates drawn in tiers miss the balance gate on blank space, which fills of the
tiers figure two prototypes drew in five rounds and what each measured, what two committees of three seats found in
their pictures, and the decisions, taken by the delegate, that the later rounds measured. It decides nothing
itself: each fill enters the product through one of the `compositions` item's Changes, whose design repeats the
decision as Rests on / Considered / Chosen because / Applies to.

Amended on 2026-11-30: a card is sized by its content only and never stretched to fill, so the
band, the side card and the justified figure that this page records as shipped were withdrawn, and the plain card
stands even where the band had set a larger type step. The ranked layout stays. Why, and what a plate draws instead,
is in [the figure as a whole](figure-as-a-whole.md); what follows here is the record as it stood.

## Question

A plate whose tiers figure leaves a large blank misses the gate on the largest blank rectangle. Can the publisher fill
that blank from the model, without placing anything by hand and without a figure that answers its question less
clearly, and which fill does it draw where?

## Short answer

Partly. A lone card at the figure's first or last row, of a kind outside the code that parts use (an outside system,
a store, a cloud platform, a message bus), and to which at least half the cards of the row beside it relate, is drawn
as a band across the whole figure. Beside the chosen figure, the same figure with its rows spread across the width is
taken where it clears a gate and wires no worse. Neither is drawn where it would bring an outside part inside the
system's boundary. In the second round's light measure the two together took the plates that miss the blank gate
from 51 to 43 of 65; with that last rule, the shipped code takes them to 46, makes no plate miss it that passed, and
makes no figure's wiring worse.

A second prototype then drew two more levers. A lone outside card of the figure's first or last column, of a kind
that may span the figure, to which at least two cards of the figure and at least half the cards of the nearest column
relate, stands on its side, the figure's height; and among the layouts that wire as the best, one that passes the
blank gate is ranked before a larger type step. Each is taken only where it clears a gate the plate without it
misses, and the ranked layout also only where its blank, its type and its labels are no worse. On the 76 published
plates they take the plates that pass the blank gate from 20 to 25 and make no plate miss a gate it passed.

## The problem and its measures

A plate is measured by four balance gates over its body (`src/poster/balance.mjs`): the largest blank rectangle
covers at most 0.12 of it, no blank band 96 px or taller runs across it, at most 0.4 of it lies in holes, and its
centre of gravity lies within 0.12 of the centre each way. On 2026-10-28 the requirement was set: a layout is to have no large blank areas, and a composition whose centre of
gravity is off or that leaves too much white does not meet it. On 2026-11-02, of the staircase form: the staircase
is not to be used for every repository, as that would be overuse. A composition is chosen by a view's shape, and
every picture is drawn by the product.

The census of the matrix Change's code (2026-11-27, one ticket of the host) built eleven of the twelve published
editions; the English edition of one work was refused by its front page's limit, as on dev. Of their plates, 65 are
drawn in tiers, and 51 of those miss the blank-rectangle gate: 18 by less than 0.02, 5 at 0.20 or more.

- 42 of the 51 blank rectangles touch two edges of the body, a corner (lower left 13, upper right 13, lower right 8,
  upper left 4), and 4 more span its top.
- No single shape tells the missing plates from the passing ones. A first or last row of one card is as common on
  passing plates (9 of 14) as on missing ones (34 of 51); the cards cover a median 0.17 of the body on missing plates
  and 0.19 on passing ones, and their bounding box spans about 0.9 of the body each way on both.
- An earlier measurement found 25 plates that no setting of the grid (type step, wrapping, centring, tier labels)
  passes; ranking the gates higher helps a handful.

So the fills were drawn and measured, not tuned.

## Round 1: the candidates (2026-11-27)

A prototype drew each fill after placement had set the cards on their column lattice and before the wires were
routed, switched on by an environment variable so that the default drew as before; it composed each of the 65 plates
alone, in light runs with the strips at the census's lengths.

- **Justify**: each row of two or more cards spread across the figure's width, its first and last card at the edges,
  equal gaps between; a row that mixes outside and inside parts keeps its places.
- **Band**: a first or last row of one card drawn as a band across the cards it connects to, each wire entering it
  straight at its other end's column, a bus into it drawn as single wires; its text stays set in its own column's
  width at its left.
- **Band-wide**: the same band across every card of the figure.
- **Grow**, cards and type set larger until the widest row spans the body, was checked and dropped: the type step
  already does it. The widest row spans a median 0.85 of the field on missing plates and 0.89 on passing ones, and of
  the 51 missing plates 22 lay out at a larger step only with more crossings or route defects.

| Fill               | Blank misses | Cleared / new | Crossings | Route defects | Bends | Wiring worse / better |
| ------------------ | ------------ | ------------- | --------- | ------------- | ----- | --------------------- |
| none (dev)         | 51           |               | 58        | 22            | 796   |                       |
| justify            | 45           | 11 / 5        | 47        | 31            | 712   | 13 / 15               |
| band               | 47           | 7 / 3         | 58        | 21            | 670   | 0 / 1                 |
| band-wide          | 31           | 21 / 1        | 54        | 18            | 660   | 1 / 3                 |
| justify, band      | 53           | 6 / 8         | 47        | 29            | 556   | 12 / 16               |
| justify, band-wide | 39           | 16 / 4        | 48        | 29            | 552   | 13 / 15               |

Crossings, route defects and bends are totals over the 65 plates; a plate's wiring is worse when it has more
crossings or more route defects. Built under one ticket as whole editions (11:48 to 12:00), the fills also changed
which views the matrix's rule took, since the rule reads the tiers figure's route defects: justify sent 14 views to
the matrix, band 10 and band-wide 9, against 11. Over the tiers plates of those builds, justify left 38 blank misses
with 38 route defects, band 48 with 21, band-wide 31 with 19.

What each costs: justify bends wires that ran straight, since cards no longer share column edges from row to row, and
does nothing for a row of one card, where most corner blanks sit; band reaches only the cards its card connects to,
so the far corner stays blank; band-wide lies under cards it has no relation with.

## The committee (2026-11-27)

Three seats, agents each alone, read the first round's measures and pictures of six plates drawn six ways, and whole
pages as a reader sees them. All three agreed that:

1. A band is a true picture only of an outside store, platform or repository that many parts use; under cards it has
   no relation with, it misleads when its card is an actor, an entry or a peer part. Band-wide is no blanket switch.
2. Justify is not a default: it raises route defects, sends more views to the matrix and bends straight lines. On two
   plates it was the only drawing that passed. Two seats kept it as a candidate under a no-worse guard; one dropped it.
3. A fill is kept only where the figure's crossings and route defects are no worse than the plain figure's.
4. The matrix is chosen on the figure that would ship: the fill comes before the rule reads the route defects.
5. Short figures whose blank is a band across the top or the bottom are a problem of placement, the figure's height
   in its field, not of a fill.

They differed on the width of a band not eligible for the whole figure (two seats: across the columns it connects to;
one: a plain card) and on the test of eligibility (by kind; by kind or coverage of nearly every column; by kind and at
least half the neighbouring row related).

## The decision (2026-11-27, the delegate, on a committee of three)

- A lone card of a first or last row whose kind's category is `external`, `database`, `cloud` or `messagebus` (the
  categories of things outside the code that parts use) and to which at least half the cards of its neighbouring row
  relate is drawn as a band across the whole figure. The kind's category is the model's own statement of what a part
  is, so the test reads the model, not the drawing; half the neighbouring row is the third seat's test, which asks
  that the band say something true of the row above or below it.
- Any other card was to be drawn in one of two ways, measured before either was built: (A) a plain card, or (B) a band
  across the columns it connects to.
- Justify is drawn beside the plate's chosen figure and taken only where it clears a missed gate, adds no crossing or
  route defect and keeps every row's order of cards; left out if it cleared fewer than five of the 65 plates.
- A filled figure is kept only where its crossings and route defects are no worse than the plain figure's.
- Out of the Change: the vertical placement of short figures; Spine and Radial.

## Round 2: the decision measured (2026-11-27)

The same light runs over the 65 plates, the matrix's rule reading the figure that would ship, the guards per
composition and again per plate:

| Variant              | Blank misses | Cleared / new | Crossings | Route defects | Bends | Wiring worse / better | Matrices of 76 |
| -------------------- | ------------ | ------------- | --------- | ------------- | ----- | --------------------- | -------------- |
| none (dev)           | 51           |               | 58        | 22            | 796   |                       | 11             |
| A                    | 47           | 4 / 0         | 58        | 22            | 778   | 0 / 0                 | 11             |
| B                    | 46           | 8 / 3         | 58        | 22            | 674   | 0 / 0                 | 11             |
| A and justify beside | 43           | 8 / 0         | 58        | 21            | 776   | 0 / 1                 | 11             |
| B and justify beside | 45           | 9 / 3         | 58        | 22            | 664   | 0 / 0                 | 11             |

- The whole-width band was kept on nine plates in both A and B, and the guards took back one band: an outside
  repository at the foot of one figure, which drawn as a band had two crossings against one plain.
- B's narrow bands were drawn on 35 plates. On the 33 of them with no whole-width band the blank grew on 19, shrank
  on 10 and stayed on 4, and three overviews that passed came to miss.
- Justify beside the chosen figure was taken on six plates in A and cleared a gate on each, four of them every gate.
- No view changed between tiers and the matrix.

**Chosen: A and justify beside.** It leaves the fewest plates missing and adds no miss; "clears more" was read as fewer
plates missing in all, not more cleared alone, so B is left out. Justify cleared a gate on six plates, above the five
the decision set, so it stays.

## The second fill: side cards and the ranking (2026-11-28)

With the band shipped, 56 of the 76 plates of the published editions still missed the blank gate, 45 of them in tiers.
An agent read each of the 45 and found four causes, each with a lever: a lone card at the first or last row (a band of
any kind), an outside part alone in a column beside the boundary (the band turned on its side), a figure shorter than
its box (rows that take the height the channels cannot), and rows that mix outside and inside parts (justify them
too). A plate also ranks its candidates by crossings, route defects, type step, wrapping and flatness before blank, so
a candidate that passes the blank gate at the same wiring and one step smaller loses. A second prototype drew each
lever and the ranking in light runs of the 76 plates, both languages, the strips at the census's lengths.

Its first round settled which went on. A band of any kind drew an actor and entry points across the figure, which the
first committee had judged misleading; rows that take the height made cards taller than their text, which the house's
tokens forbid; justifying mixed rows reached none of its three plates, each of which it gave more route defects. The
side card changed 23 plates and took those passing the blank gate from 20 to 26 with no new miss; the ranking alone
changed 7 and took them to 24, no type step lower. Those two went on.

### Its second round: the side card held to the band's rule

The side card was held to the band's own test: a kind that may span the figure, and at least half its neighbouring
column relating to it, the column read as the card nearest it on the lattice and any card within a column of that one.
A guard kept each lever only where the plate then missed no gate it passed without it.

| Variant               | Plates changed | Blank gate passed (of 76) | New misses | Crossings / route defects | Type step lower | Layouts drawn  |
| --------------------- | -------------- | ------------------------- | ---------- | ------------------------- | --------------- | -------------- |
| none (dev)            |                | 20                        |            | 55 / 20                   |                 | 36,481         |
| side card             | 6              | 22                        | 0          | 55 / 20                   | 0               | 51,312 (+41 %) |
| ranking               | 7              | 24                        | 0          | 55 / 20                   | 0               | 36,477         |
| side card and ranking | 13             | 27                        | 0          | 55 / 20                   | 0               | 51,882 (+42 %) |

Layouts drawn is the deterministic cost: the compose time of two identical runs differed by 13 %. The side card costs
layouts because each layout that may stand one is drawn with it and without it, and a plate that stands one is planned
again plain.

### The committee on the second round (2026-11-28)

Three seats, agents each alone, opened all 13 pairs of pictures, before and after. All three agreed that:

1. A card on its side is a true picture of an outside service that several parts use: the proxy's supervision, both
   languages, and ETHOS's runtime, both languages.
2. It misleads on the Chinese ETHOS `intent` plate: one card uses the OpenSpec CLI, through one wire, and a card the
   figure's height says the whole view does; its blank barely moves (0.191 to 0.169). The prototype's column, one
   column wider than the card's true neighbour, let it through.
3. It gains nothing on the Chinese filmkit `picture` plate, which passed every gate before and after.
4. The ranking is better on aigw-client `program`, both languages, and on the English publisher's `layout`, and changes
   nothing a reader sees on the English ETHOS `surfaces`.
5. It is worse on aigw-client `authority`, both languages: the figure is drawn smaller in its field, and the Chinese
   plate opens a hole mid-figure, its blank rising from 0.108 to 0.117. Two seats judged the English proxy's
   `portability` worse, a long wire and labels wrapped to three lines; one called it marginal.
6. The type step does not guard the size a name is set at: a figure drawn smaller in its field keeps its step.

The delegate decided to keep both with conditions, to be measured before either was built. The side card: at
least two cards of the column it truly stands beside relate to it, counted by relations, and at least half of that
column; and it is drawn only where it clears a gate the plain figure misses. The ranking: a ranked layout is taken only
where it clears a gate the plain figure misses, and refused where the blank rises, where the figure's scale in its
field falls, or where a relation's label wraps to more lines than in the plain figure.

### Its third round: the conditions measured

- **Scale.** The edition draws every plate at one scale, a point to 1.5 px (`src/overview/house.typ`), so a card's name
  is set on the page at its type step's size over 1.5, whatever the plate's width. The pictures the seats read drew
  every figure 1560 px wide, so a ranked plate widened from 1466 to 1805 px was shown 19 % smaller; on the page its
  names keep their size. The condition, read as a card's name set smaller on the page, removed no plate.
- **The side card's column.** Read as the decision says, the column it truly stands beside, it kept no plate: the
  proxy's watchdog, which the seats judged a true user of the service manager, stands half a column beyond the nearest
  card. Two other readings were measured. The cells give the cards relating to the side card, counted by relations,
  out of the cards counted.

| Plate                        | The nearest place on the lattice | The nearest card of each row | Anywhere in the figure |
| ---------------------------- | -------------------------------- | ---------------------------- | ---------------------- |
| the proxy's `supervision` ×2 | 1 of 2                           | 2 of 3                       | 2                      |
| ETHOS `runtime`, English     | 1 of 1                           | 1 of 4                       | 2                      |
| ETHOS `runtime`, Chinese     | 1 of 2                           | 1 of 4                       | 2                      |
| ETHOS `intent`, Chinese      | 1 of 1                           | 1 of 5                       | 1                      |
| filmkit `picture`, Chinese   | 2 of 2                           | 2 of 4                       | 3                      |

- **Facing**, two of the nearest card of each row and half of them, kept the supervision plates and stood two of the
  four peer client adapters of aigw-client `adapters`, both languages, on their sides.
- **Wired**, two cards anywhere and half the nearest place, kept the supervision plates and the Chinese ETHOS
  `runtime`, whose blank goes from 0.148 to 0.124 and which clears the holes gate. The gate condition refused the
  English ETHOS `runtime`, which the side card alone takes from 0.196 to 0.150, still over the gate, and filmkit's
  `picture`. Weighed jointly with the ranking, the English `runtime` passes, but one of its labels wraps from one line
  to two.
- **The ranking** kept `program` ×2 (blank 0.130 and 0.134 to 0.088 and 0.073), `layout` (0.160 to 0.107, which also
  clears the blank band) and `surfaces` (it clears the holes gate). It refused `authority` in English, which clears no
  gate, and in Chinese, which clears none and whose blank rises, and `portability`, whose labels go from 14 to 18 lines.

| Variant                  | Plates changed | Blank gate passed (of 76) | New misses | Crossings / route defects | Type step lower | Layouts drawn  |
| ------------------------ | -------------- | ------------------------- | ---------- | ------------------------- | --------------- | -------------- |
| none (dev)               |                | 20                        |            | 55 / 20                   |                 | 36,481         |
| side card, nearest place | 0              | 20                        | 0          | 55 / 20                   | 0               | 45,528 (+25 %) |
| side card, facing        | 4              | 24                        | 0          | 53 / 20                   | 0               | 51,107 (+40 %) |
| side card, wired         | 3              | 22                        | 0          | 55 / 20                   | 0               | 49,479 (+36 %) |
| ranking                  | 4              | 23                        | 0          | 55 / 20                   | 0               | 36,521         |
| side card wired, ranking | 7              | 25                        | 0          | 55 / 20                   | 0               | 49,561 (+36 %) |

No plate drawn in another composition than tiers changed: such a plate took the box of its plan in tiers without
either lever.

### The decision on the third round (2026-11-28, the delegate)

- **The ranking, as decided**: among a plate's layouts that wire no worse, a ranked layout is taken only where it
  clears a gate the plain layout misses, and refused where the blank share rises, where a card's name is set smaller
  on the page, or where any relation's label wraps to more lines.
- **The side card, wired**: a lone outside card of the first or last column stands on its side only where at least
  two cards of the figure relate to it, counted by relations, and at least half the cards of the nearest column do,
  and only where that clears a gate the plain figure misses. Two cards, so that one part's use is not drawn as the
  whole view's, as on the Chinese `intent`; half the column, as the band asks of its row. Not facing: standing two of
  four peer adapters on their sides says that those two differ from the others, and the model says they do not.
- **Each weighed alone**, the side card first: weighed jointly, the ranking takes the English `runtime` past the gate
  only by wrapping a label.

## What follows for the product, and where it applies

Amended 2026-12-23: the Change `grid-every-page-style` replaced the box a figure in tiers was laid out in and the ranked plan: its region is its page's, its rows are spread over the region's height, and the ranked layout went with the per-style engines. The bullets that follow are the record as it stood on 2026-11-30.

- Plates drawn in tiers only; the page's diagrams and the matrix are not filled. Which categories may span stands once,
  as `spans` in the table of categories (`src/categories.json`), from which the model reference's table is written;
  the share of the neighbouring row stood once, beside the rule in `src/layout/fill.mjs`, which went with the band
  on 2026-12-01 (`f0abb59f`). The rule's short statement stood in the compositions reference until the band was
  withdrawn on 2026-11-30; its detail is here.
- The band is drawn as a card, in the card's tokens; only its width differs. It spans from the left edge of the
  leftmost other card to the right edge of the rightmost, as those stand after any justified row is spread; its
  name, caption and details keep the width of a card of its column, at the band's left. A lone card that the rest of
  the figure is no wider than, as in a figure one column wide, stays a card and is not recorded as a band.
- Each relation between the band and its neighbouring row is a wire of its own, and a bus into the band is taken
  apart, so each enters the band straight at its other end's column. A relation from a row further away is routed as
  any long relation is: down a corridor between columns, a lane or a gap, and into the band where that route reaches
  it, with a jog just above the band where the corridor is not its other end's column.
- A justified figure is drawn beside a chosen figure in tiers that misses a balance gate, and it keeps that figure's
  type step, wrapping, centring, tier labels, details, box and rows, in the same order; each row of two or more cards
  is spread with its first and last card at the figure's insets and equal gaps between, and a row that mixes outside
  and inside parts keeps its places. The plate takes the first such figure, among those its caption forms give, that
  passes a gate the chosen figure misses, misses none that figure passes, and has no more crossings and no more route
  defects.
- Neither fill may bring an outside card inside the system's boundary. A band of one of the system's own kinds (a
  database, a cloud platform, a message bus), or a justified row of its own parts, widens the boundary to its extent;
  where a `person` card or an outside system of the boundary's rows stands within it, the figure is refused as
  `layout_boundary_unplaced`. The band's guard then draws the figure plain and records the band as taken back, and a
  plate drops the justified figure. A refusal, not a band clamped to the inside cards' extent, keeps one rule for
  both fills and keeps every band one width, the figure's.
- The guards: a figure keeps its bands only where it has no more crossings and no more route defects than the same
  figure drawn plain, and a plate keeps them only where its figure wires no worse than the plate drawn plain. A plate
  whose figures drew no band, at the full width and as it ships, is not planned again plain, since its guard has no
  band to take back. The matrix's rule reads the full-width figure as the guards leave it, its bands where kept.
- The plate records what it drew: the cards drawn as bands, the bands a guard took back, and whether the justified
  figure was taken; a figure without a band carries no `bands`.
- The shipped code is the prototype's variant A with justify beside, always on, with three differences: the corridors
  midway between cards that moved are tried only where rows were justified, where the prototype tried them in every
  filled figure; a lone card the rest of the figure is no wider than stays a card; and a fill that would bring an
  outside card inside the boundary is refused. So a plate with no card the rule takes and no justified figure is
  drawn as before: of the 16 plates of the six works the tests use, 12 are drawn byte for byte as on dev and 4 draw a
  band.
- The shipped code was measured as round 2 was, in light runs of the same 65 plates, the strips at the census's
  lengths: 46 plates miss the blank gate against 51 on dev, 5 clear it and none comes to miss it, with 58 crossings,
  22 route defects and 796 bends as on dev, no plate wiring worse and no view sent to the matrix. Seven plates draw a
  band, three take a band back and two take their justified figure; 53 plates are drawn byte for byte as on dev.
  Round 2's variant left 43 missing: the refusal took back the band of two plates and the justified figure of four,
  and on all six that fill had drawn people or outside systems inside the boundary, as the same runs show. Clamping
  the fills to the inside cards' extent was not taken, since the refusal keeps seven of round 2's nine bands.
- A plate that may take a band and whose figures drew none is planned once: 9 of the 65 plates, whose composing took
  12.0 s in place of 14.2 s; the 65 plates are drawn the same either way.
- The census of the shipped code (2026-11-27, one ticket of the host) built the published editions twice from the
  same works, once with dev's code and once with this: eleven of twelve each, the English edition of one work
  refused by its front page's limit as on dev. Of 65 plates in tiers, 50 miss the blank-rectangle gate against 54 on
  dev; 4 clear it and none comes to miss any gate. Five bands are drawn, four taken back and two justified figures
  taken; crossings (61) and route defects (21) are as on dev, and the same 11 views are matrices. 63 of the 76 plates
  are recorded as on dev. The light runs above read the works before their re-pin of the same day, so their counts
  differ from the census's; the census is the measure of record.
- The same census found one plate drawn past its edge, on dev's code as on this: the English Architecture Publisher
  edition's `models` plate, 1805 px wide, whose system boundary reaches 1825.5. The move that centres the figure's
  ink was bounded by its cards and labels, not by the boundary's frame. The Change that keeps the boundary inside
  its plate answers it.

### The side card and the ranked layout

- Both applied to plates drawn in tiers. The side card's two numbers, two cards and half the nearest column stood
  once, beside its rule in `src/layout/fill.mjs`, which went with the band on 2026-12-01, the half taken from the
  band's share; a card could stand on its side where its category both may span and lies outside (`spans` and
  `outside` in `src/categories.json`), which only `external` does; the terms a plate took either on stood once in
  `src/poster/compose/terms.mjs`, which went with the ranked plan on 2026-12-23. The short statement stood in the
  compositions reference until the side card was withdrawn on 2026-11-30.
- A side card is drawn as a card in the card's tokens, at its own width and at the left or right end of the lattice,
  from the top of the figure's first row that is not a band to the foot of its last; its regions are its own, not its
  row's. It stands once the wires are routed: each wire of its relations is cut where it reaches the card, its head
  there pointing into it, a bus into it taken apart first and a stretch of wire the card now covers dropped, since the
  router draws a wire row by row. A wire of its that would leave by its outer side, any wire that would run through
  it, its own or another card's, a label it would cover, or a card that would cross the boundary refuses the figure,
  and so does a figure whose other rows are all bands, which leave it no height; the figure's guard then draws it
  upright and records it as `unsided`. A figure that stands a side card is not justified, and a justified figure is
  drawn with every card upright (`src/poster/compose/plates.mjs`).
- A plate is planned with its side cards and, only where one of its figures, at the full width or as it ships, stands
  one or a guard drew one upright, again with every card upright. It keeps them only where the plate it would publish
  stands one and it takes them over the upright plate on the terms of any drawing beside its chosen one; else it takes
  the upright plan, which draws as before. A plate that still misses a gate is planned once more for the ranked
  layout, which weighs the very compositions the plan weighed, so a plate that takes no ranked layout draws its chosen
  composition, as before.
- A ranked layout is drawn from the compositions that wire as the best of each centring and tier labels, the
  blank-rectangle gate passed before the larger type step, and taken over the plate the type step chose, side cards
  as already decided, only where it clears a gate and is no worse in wiring, blank, the size its names are set at on
  the page, and the lines of each relation's label. The plate records `ranked: true`.
- A plate's composition is chosen on its bare plan in tiers, every card upright and unranked, and a plate drawn as a
  matrix, a radial figure or a spine takes that plan's box and is weighed against its type step: both levers are the
  tiers figure's, and their terms, read on two plates in tiers, do not weigh a change of composition.
- The shipped code was measured in light runs of the 76 plates, base's code and this one batch by batch on the same
  host: 7 plates are drawn differently, the 7 the third round named (the proxy's `supervision` ×2 and the Chinese ETHOS
  `runtime` on their side; aigw-client `program` ×2, the English publisher's `layout` and the English ETHOS `surfaces`
  ranked); the blank gate passes on 25 plates against 20, the blank band on 66 against 65 and the holes on 59 against
  57; no plate misses a gate it passed; crossings (55) and route defects (20) are as on base; no type step is lower
  and no view changes composition. Nine more plates record a side card drawn upright, seven by their figure's guard
  and two by the terms, and draw as on base.
- What it costs: the layouts drawn rose from 34,303 to 43,487 (+27 %). Of the 9,184 more, 6,568 are on the 12 plates
  in tiers where a side card stands or is drawn upright, and 2,598 on 5 plates drawn as matrices whose figures in
  tiers took a side card, each planned again with every card upright since its composition is chosen on that plan;
  ranked plans, which weigh the compositions already weighed, drew 18. The compose time of the 76 plates rose from
  129.1 s to 136.5 s (+6 %). The third round's prototype had planned 36 % more layouts, most of them plans drawn
  without either lever for plates that stand no side card.

## What is not established

- No person read the pictures or the pages; the seats and the prototype are agents.
- The rounds' measures are light runs of single plates, the strips at the census's lengths; whole editions were built
  in round 1 and in the shipped code's census.
- 50 of the 65 plates still miss the blank gate with the band's shipped code. Most have no lone end row that the rule
  takes, or a short figure whose blank is a band across the top or the bottom: the vertical placement of short
  figures is the item's next measured cause, and Spine and Radial, the compositions that need lines that are not
  horizontal or vertical, come after it.
- With the side card and the ranked layout, 51 of the 76 published plates still miss the blank gate in light runs; no
  edition was built with their code. Readings of the side card's column other than the one built were measured and
  left out, and the judgement that two of four peer adapters on their side mislead is the prototype's and the
  holder's, not a seat's.
- Whether three of B's narrow bands were wider than their own column was estimated from the drawings, not measured; B
  is left out, so it bears on no choice.

## Record

2026-11-27. A prototyping agent drew and measured both rounds; three seats, agents each alone, read the first; the
delegate decided and chose; an implementing agent wrote the shipped code, and an agent that had not seen it
reviewed it. The working material (the prototype's code and reports, the pictures, the seats' answers and the
decision) lies in `build/runtime/work/compositions/fill/` and `build/runtime/work/compositions/fill-committee/`, which
are ignored and local to one checkout.

2026-11-28. A second prototyping agent drew and measured the side card and the ranking in three rounds; three seats,
agents each alone, read the second; the delegate decided on the second and on the third; an implementing
agent wrote the shipped code and measured it. Its working material lies in `build/runtime/work/compositions/fill2/`,
ignored and local to one checkout.
