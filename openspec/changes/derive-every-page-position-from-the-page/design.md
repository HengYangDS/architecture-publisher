## Context

See [proposal.md](proposal.md). The queue item `portrait-edition` adds an edition of tall pages beside the landscape
one: the committee of 2026-11-18 set its place among the edition's carriers
(`docs/research/edition-carriers-committee-2026-11-18.md`), and the research of a portrait booklet read on a screen
found no prescribed page proportion (`docs/research/text-page-layout.md`, "Portrait electronic booklets"). The
committee of 2026-12-02 derived the portrait page's width, 1200 points (a point reads the same on an upright
4 : 3 tablet at its width as on the landscape page with the tablet turned), and the holder decided the order of the
item's Changes: first the page as a parameter, every position on a page derived from its size, with the landscape
edition unchanged; then the portrait plate and edition; then the overview recomposed for the tall page.

The house tokens (`src/house.json`) state the page's width, height and margin, and `src/house.mjs` already derives
the body's box from the page and the edition. Before this Change, though, the body's bottom (826), the key's line
(850), the rule over the foot (866) and the foot's line (886) were absolute tokens, true only of a 900 point page; the
overview's check bounded its text at 892 points; and the cover set its title's band 900 points wide, its summary's
band at 992 points and its byline's rule at 760 points. The inventory of every such position, with what each follows
from, is kept with the Change's work (`build/runtime/work/page-20261202/inventory.md`, local and ignored).

## Goals / Non-Goals

**Goals:**

- The page's size is stated once, in the tokens, and every line of the page's frame follows from it, in one
  derivation for the JavaScript and one for the class; the title page's positions are measured from the page's right
  and bottom edges.
- A light test moves the derived positions with another page's size, without typesetting, and holds the class's
  derivation to the JavaScript's.
- The landscape edition keeps every page image, plate and figure.

**Non-Goals:**

- A second page size, the portrait edition, or a switch between pages.
- The cover's arrangement on a narrow page: on a 1200 point page the derived title's band is 500 points wide, too
  narrow for the cover's title. The portrait cover is the next Change's.
- Positions measured from the page's top or left edge (the head's baselines, the body's top, the claim's column),
  which the page's size does not move; lengths such as the margin, the gaps, the measures and the type sizes.
- The byline's column pitch (504 points), which matches no measure of the page (the body over three is 501.33).
  Deriving it would move the cover's second and third columns; the portrait cover will set it.

## Decisions

1. The foot's lines are tokens of their distance above the page's bottom edge, in one group, `edition.fromBottom`.
   - Rests on: on the 900 point page the body ends 74 points above the bottom edge, the key's baseline stands 50
     above it, the rule 34 and the foot's baseline 14. Each is a whole number, so each derived position is exact
     and the same as before.
   - Considered: a chain, each line a distance from the one below it (the foot from the edge, the rule from the
     foot, the key from the rule, the body from the key), which states how the lines are spaced but makes every
     reader sum the chain; the absolute tokens kept with a test that holds them to the page, which states each fact
     twice; the distances kept in code beside their readers, which leaves the tokens without the frame's measures.
   - Chosen because: a token says what it is, its derivation is one subtraction, and a page whose height differs, or
     the next Change's page as tall as its content, keeps its foot where the house sets it. The tokens' former names
     meant positions from the top; their meaning changed, so they leave the tokens and the group names the new one.
     The holder decided on 2026-12-02, under the owner's delegation of 2026-11-15, for distances above the page's
     bottom edge.
   - Applies to: `src/house.json`; the development reference, which documents the tokens.
2. One derivation for each language, where it reads the tokens.
   - Rests on: the JavaScript reads the tokens in `src/house.mjs` alone and the class in `src/overview/house.typ`
     alone (`tests/one-source.test.mjs`, `tests/one-source-tokens.test.mjs`); the class runs in Typst, which cannot
     call the JavaScript.
   - Considered: the publisher writing the derived frame into the staged tokens for the class to read, which would
     make the staged file differ from the supply's and the class depend on a writer it does not need today.
   - Chosen because: `frameOf(house)` takes any tokens and gives the frame (`HOUSE_FRAME` for the house's page, and
     `bodyOf` and `HOUSE_BODY` its body, as before); the class derives `_frame` once beside `page-height`, and the
     drawing and the colophon page import it. `tests/one-source-tokens.test.mjs` refuses the frame's values written
     again, as it refused the absolute tokens.
   - What ties the two: `tests/house-frame.test.mjs` reads the class's `_frame` without Typst and holds each of its
     lines to the token of the same name in `edition.fromBottom`, subtracted from `page-height`, which reads the
     page's height, as `frameOf` derives the same line; and it holds the frame's lines in both to one set. What the
     class then sets on a page, the heavy tests and the works build hold under a ticket.
   - Applies to: `src/house.mjs`, `src/overview/house.typ`, `src/overview/drawn.typ`, `src/edition/colophon.typ`,
     `src/poster/compose/notes.mjs`.
3. The overview's check keeps its own bounds as distances from the page's edges.
   - Rests on: the check bounded the overview's text 16 points from the top and at 892 points, 8 above the bottom of
     the 900 point page; the foot's baseline stands 14 above it, its descenders reach below. The research of the
     house's measures left where the two bounds come from open (`docs/research/one-source.md`, "What is not
     established").
   - Chosen because: the bounds are the check's, not the class's: `liveAreaOf(house)` in `src/overview/checks.mjs`
     derives the area from the page's margins, width and height and the check's two distances.
   - Applies to: `src/overview/checks.mjs`, and the requirement "Text placement", which said 16 points from the top
     and the bottom while the check has used 8 at the bottom since the class was made: a bound 16 points over the
     bottom edge would refuse the foot, whose baseline stands 14 points above it. The holder decided on 2026-12-02
     that the check is right and the requirement stale; the delta states 8 from the bottom.
4. The cover's positions are measured from the page's right and bottom edges; its own distances stay in the class.
   - Rests on: the summary's band ends at the right margin (992 + 560 = 1552); the title's band is the body less the
     summary's 560 points and a 44 point gap (900); the question's block is 40 points narrower; the bands end 24
     points above the byline's rule, which stands 140 points above the bottom edge, its lines 36, 62 and 86 points
     under it.
   - Considered: a token group for the cover's distances (96, 44, 560, 40, 140, 24, 36, 62 and 86), nine tokens that
     the cover alone would read and that the portrait cover will set anew.
   - Chosen because: the holder decided on 2026-12-02 that this Change claims no more than it derives: the cover's
     positions follow the page's right and bottom edges, and its distances stay where the cover is set. On a page of
     another size the cover is placed but not composed for it; the portrait cover is the next Change's.
     `tests/house-frame.test.mjs` refuses the positions written for the 1600 by 900 page (826, 850, 866, 886, 900,
     860, 992, 760, 796, 822 and 846 points) written again in the class, the drawing or the colophon page.
   - Applies to: `edition` in `src/overview/house.typ`.
5. The queue moves `portrait-edition` before `page-figures`.
   - Rests on: `page-figures` still waits for a release of Archify, and the product contract moves an item that
     needs nothing from it before it, as it moved `derived-references` on 2026-11-26 and `compositions` on 2026-11-27.
   - Chosen because: the holder decided on 2026-12-02 that this Change, the item's first, makes the move, as the
     first Change of `compositions` did; `compositions` is ticked by its own last Change, which lands before this one.
   - Applies to: `docs/product-contract.md`, a dated paragraph and the item's place in the queue.

Where the next Change joins: the portrait edition states its page's size, and the publisher stages tokens with that
size for the class, as `stagedTokens` in `src/overview/typeset.mjs` stages an edition's palette over the supply's
tokens; the class then derives its frame from the staged page, and the planner its body's box from `frameOf` given
the same tokens. Neither the second page nor the staging is built here.

## Risks / Trade-offs

- The typeset pages cannot be compared by a light run. The light tests hold the derivation, the census holds the
  plates, and the heavy tests that the Change reaches, with a works build that compares every page image of the
  twelve editions with dev's, hold the pages under a ticket.
- A delivery's manifest records the digest of the class's inputs, so `edition.house` and `overview.house` change in
  every delivery, while no page or image does.
- The byline's pitch and two baselines of 112 points (the colophon's title, the overview's course) stay as written;
  the inventory names them as not established.
- `src/overview/house.typ` held 1349 lines before this Change, over the 500 effective lines the repository allows
  its code; the Change adds 17. ETHOS's size check, which the preflight runs over the listed files, did not refuse
  it. The class is not split here.
- Research pages are dated records: `docs/research/one-source.md` keeps the token names of its date
  (`edition.rule`, `edition.foot`), and this Change leaves it as it is.
