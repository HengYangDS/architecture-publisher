---
subject: architecture-publisher:research-figure-as-a-whole
role: research
state: canonical
relations:
  governed_by: ../reference/product-contract.md
---

# The figure as a whole: no stretched card, and the rows that fill its box

A research page. It records why the publisher stopped stretching cards to fill a plate, which levers of the figure as
a whole two prototypes drew in their place, and what the census of every published plate measured with the Change's
code against dev's, its compose time included. It decides nothing itself: the rules enter the product through the
`compositions` item's Change `draw-every-figure-without-stretched-cards`, whose design repeats them as Rests on /
Considered / Chosen because / Applies to.

## Question

Without stretching any card, can a plate drawn in tiers fill more of its box by the figure it draws, and at what cost
in type, wiring and compose time?

## Short answer

Partly. No card is stretched on any of the 82 published plates. Where a view's rows follow its relations, setting a
lone card in a neighbouring row, layering rows under a narrower limit and ranking the outline that covers most of the
box after the type step change what 34 plates draw: 10 are set at a larger type step and 5 wire better, and none has
more crossings or more route defects; the outline never weighs a view that declares its tiers. Two plates whose band
set a larger step lose it. The blank gate is missed by 46 plates against dev's 45, and planning takes 1.39 times dev's
time.

## What was read or measured

- The tiers fill as it shipped, [Filling the tiers figure](tiers-fill.md): the band, the side card, the justified
  figure and the ranked layout. Read directly.
- The fill-figure prototype, read directly from its report and its census of the 82 plates: every plate drawn plain,
  a lone card set in a neighbouring row (`lonesMoved`), and the outline ranked after the type step (`outlineOf`),
  never below the step the plan sets without them; the reading set where the plan without them sets it. It kept a
  band where the band set a larger step. Its material lies in `build/runtime/work/compositions/fill-figure/`, ignored
  and local to one checkout.
- The bounded-layering probe, read directly from its patch and its census against the fill-figure prototype: the
  rows the engine layers under the limits 4, 3, 2 and 1, offered as moved cards are. The holder's notes name
  width-bounded layering (Coffman and Graham's width bound) as the first technique of the graph-drawing literature
  for a drawing of a given aspect; that literature was not read for this page. Its material lies in
  `build/runtime/work/compositions/essence/balance/`, ignored and local.
- The census of this Change, by the engine alone. Each of the 82 plates of the twelve published editions, from the
  census input the holder built of their pinned works (`compositions/census-input/d1eb830fd8d3`), was composed with
  dev's code (`0e91ea94`) and with the Change's, three plates a run, each tree in turn so that both are timed under
  the same load, each run alone at low priority within two minutes; a plate is said to change where what it draws
  (its SVG and its text runs) or its record differs.

## Findings

| Measure, over 82 plates                         | Dev                                  | The Change                                       |
| ----------------------------------------------- | ------------------------------------ | ------------------------------------------------ |
| Plates with a stretched card                    | 10 (5 bands, 3 side cards, 2 spread) | 0                                                |
| Plates that draw differently                    |                                      | 34, and 2 that no longer take a ranked layout    |
| Type step larger / smaller (same composition)   |                                      | 10 / 2                                           |
| Wiring better / worse                           |                                      | 5 / 0; none with more crossings or route defects |
| Plates whose cards set their details            | 5                                    | 3                                                |
| Plates missing the blank gate (12 % of the box) | 45                                   | 46                                               |
| Plates missing the holes gate                   | 12                                   | 16                                               |
| Plates passing every gate                       | 30                                   | 27                                               |
| Cards set in a neighbouring row                 |                                      | on 4 plates                                      |
| Rows layered under a narrower limit             |                                      | on 13 plates                                     |
| Compose time, wall / CPU                        | 233.9 s / 279.2 s                    | 325.3 s / 372.5 s (1.39 / 1.33 times)            |
| Layouts drawn                                   | 50,359                               | 45,261 (the band's and the spread figure's gone) |

- **The stretched card was filling the blank.** Nine of the ten plates that drew one miss at least one gate more
  without it: both AIGW Client `authority` plates (spread rows), DDWG's English `change` and Chinese `checks`
  (bands), ETHOS's Chinese `runtime` and both proxies' `supervision` (side cards), and Film Kit's `film` in both
  languages (bands). DDWG's Chinese `change` misses none, as with its band.
- **Two plates set smaller type.** DDWG's Chinese `checks` goes from step 1 to step 0 and Film Kit's English `film`
  from step 2 to step 0: their band had let the figure take a larger step. On 2026-11-18 it was ruled that type
  size never outranks a core design rule, and on 2026-11-30 that a card is never stretched, so the plain card
  stands.
- **One plate becomes a matrix.** Drawn plain, the publisher's own English `files` has at least two route defects in
  tiers at the full width, which the matrix rule reads, so the view is drawn as a matrix; dev kept it in tiers. The
  matrix passes the blank gate (0.037 of the box against 0.245) with no crossing or route defect, and misses the
  centroid's.
- **The further rows reach larger type.** Ten plates are set larger, among them ETHOS's Chinese `structure` from
  step 0 to 4, Film Kit's Chinese `sound` from 1 to 4, and AIGW Client's English `overview` from 0 to 3 with its three
  route defects gone; every one of them draws rows layered under a narrower limit or a card set in another row.
- **No figure trades a crossing for route defects.** Before the independent review, seven plates of views the matrix
  rule weighs drew fewer crossings and more route defects than their box's own figure, three of them at a larger step
  (AIGW Client's Chinese `adapters`, ETHOS's `admission` in both languages). Admitted now only with no more crossings
  and no more route defects, each draws its box's own rows, four of them exactly as dev. The rule's reading is
  recorded on 62 plates, and no plate in tiers draws more route defects than the rule read; ETHOS's `admission`, whose
  matrix does not fit, draws the three and the two it read, as dev does.
- **Details follow the type step.** Two plates gain their cards' details in rows layered under a narrower limit
  (ETHOS's English `intent` and Chinese `commits`). Four lose them: DDWG's English `change` and Chinese `checks` with
  their band, and ETHOS's English `commits` and Chinese `structure`, set at a larger step where no rows hold them.
  Setting details from the further rows where no rows the engine draws hold them, as the review asked, changed no
  census plate and no fixture view; it does change a random graph of eight parts that a test keeps.
- **Two plates no longer need their ranked layout.** AIGW Client's `program` in both languages draws what dev drew,
  but as its own figure: the outline took the layout dev's ranked plan had found, so the plate is not ranked. DDWG's
  English `change`, which its band kept unranked, takes a ranked layout.
- **The outline moves cards without changing their rows.** Seven plates change at the same rows, type step and
  wrapping as dev: the outline ranked after the type step takes another composition of the same rows. Their blank
  moves either way (ETHOS's `peers`: 0.132 to 0.174; the proxy's English `request-path`: 0.147 to 0.140).
- **Declared tiers keep their rows.** The publisher's `layout` declares its tiers; in both languages it draws as in
  dev, where the outline would have moved its cards (the Chinese plate's blank from 0.199 to 0.123) and set the
  English plate unranked. The holder decided on 2026-11-30 that the outline never weighs declared tiers; their
  wrapping is chosen by the type step, and in a ranked plan by the blank gate, as on dev.
- **Sixteen plates differ from the probe's census.** Five are the probe's trades of a crossing for route defects,
  which this Change refuses (AIGW Client's Chinese `adapters`, DDWG's Chinese `change` and `release`, ETHOS's English
  `admission` and Chinese `surfaces`). Four took a ranked plan in the probe, whose choice of the plate's box weighed the
  bounded rows in a ranked plan only (the publisher's English `models`, DDWG's English `change`, ETHOS's Chinese
  `admission` and `structure`). Two are the band the fill-figure prototype kept for its larger step (DDWG's Chinese
  `checks`, Film Kit's English `film`), and two the publisher's `layout`, whose declared tiers the probe weighed by
  their outline. Two record fewer moved cards, since a lone card that another joins is not named (AIGW Client's
  English `adapters`, ETHOS's Chinese `intent`), and ETHOS's Chinese `commits` is layered under four where the probe
  wrapped it. The probe's limit 1 drew no published figure.

## Compose time

The further rows cost placement: a set of rows the engine did not draw has its own lattice and placement, which no
other set shares. A profile of the slowest plate, AIGW Client's English `adapters`, showed 40 percent of its time in
asking, inside placement's inner loops, whether a card lies outside the system: the kind of each card was looked up
again on every call. The Change asks it once for each card of a layout. On six of the slowest plates, timed in one
batch with each tree in turn, planning took 55.5 seconds of CPU with dev's code, 128.5 seconds with the Change before
that cut and 90.6 seconds after it; each plate drew the same figure with and without the cut. The host was loaded
through the batch: one plate took longer with the cut than without it, which the cut cannot cause, so only the sums
are given. The fill-figure prototype with the probe had taken 1.86 times dev's time in the holder's census, in another
batch. Over the whole census the Change took 1.26 times dev's wall time before the independent review and 1.39 after
it (CPU 1.25 and 1.33), drawing 45,261 layouts against 42,423: the further rows are now laid out for a centring whose
engine rows lay out in no way, and their details at the figure's step. Other sessions loaded the host through the
second census; how much of the rise is the code's was not measured apart.

## What was compared

- **The band kept where it sets a larger step**, as the fill-figure prototype did. It keeps two plates' step, but it
  is the stretched card that was refused, and by that prototype's report composing the band's figure beside the
  plain one was most of its added time.
- **The box chosen with the further rows.** The plate's width and reading would then be chosen on figures that wire
  as well at a larger step, as the probe's ranked plans did: there, two plates were set larger. It ties the reading to
  rows the plate weighs only to fill its box, and lays the further rows out at every width, height and reading tried.
- **The outline before the type step.** It fills more boxes at a smaller step, which the rule of 2026-11-18
  refuses.
- **The outline weighed for declared tiers too**, as both prototypes weighed it. It moved the publisher's two
  `layout` plates and wrapped the AIGW fixture's `authority` tiers at two cards, which cover 0.569 of its box against
  0.516 in rows of six. The holder refused it: a declared tier is its author's statement, which outranks a measure of
  blank, and the reading-plan specification stays the one statement of how tiers are drawn.
- **The matrix's rule applied to the figure the plate draws**, the other answer the independent review offered to
  figures that traded crossings for route defects. It ties the composition a view is drawn in to rows weighed only to
  fill its box; the holder chose on 2026-12-01 to admit no figure with more crossings or more route defects than its
  box's own instead.
- **Rows layered under a limit of one card.** A column of single cards, as wrapping at one card a row draws
  one; no published figure took it in the probe's census.

## What follows for the product, and where it applies

Amended 2026-12-23: the Change `grid-every-page-style` replaced the choice of a plate's box and the ranked plan: every figure takes the region its
page gives and is weighed as a figure of that region. That no card is stretched, and that lone cards may join a
neighbouring row, stand.

- Plates drawn in tiers; a view whose author declares its tiers keeps its rows, neither a card is moved nor its rows
  layered again, and the outline never weighs it. The page's diagrams, the matrix, the radial figure and the spine are not touched, but a view
  may now fall to the matrix's rule where its band kept it in tiers.
- The limits stand once beside the rows' wrappings (`src/poster/plate.mjs`); the rank of the plan's own choice and of
  the figure stood in `src/poster/compose/rank.mjs`, which went with the ranked plan on 2026-12-23; the short
  statement is in the [compositions reference](../reference/compositions.md#the-figure-and-its-region).

## What is not established

- No person has looked at the 34 plates that draw differently; the prototypes' sheets were seen by their authors and
  the holder.
- No edition was built with the Change's code, and the census reads the engine's plates, not the pages a reader sees.
- The outline is a measure of the figure's silhouette, not of the reader's judgement: on the fill-figure prototype's
  eleven plates it moved with the blank gate on some and against it on others.

## Record

2026-11-30. The census, the timing and this page were made by the agent that implemented the Change, under the
holder's brief; the decisions they rest on are those of the owner and the holder, as the Change's design records. The
working material lies in `build/runtime/work/figure-fill-20261130/`, ignored and local to one checkout: the census
records and summary in `run/c82c/` (the runs before the independent review in `run/c82b/`, and before the holder's
decision on declared tiers in `run/c82/`), the timing in `run/perf/`.
