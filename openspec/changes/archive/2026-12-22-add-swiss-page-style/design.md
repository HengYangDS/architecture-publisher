# Design

## Context

See the [proposal](proposal.md). The page style layer (`src/style.mjs`, `src/model/style.mjs`, the `styles` table of
`src/house.json`, the page class `src/overview/house.typ`) draws four styles: `register` (the house's own),
`drawing` (a drawing sheet, foot `sheet`), `monograph` (a serif page with numbered notes) and `signature` (one ink).
A style declares its palette, faces, page and figure; the page class reads `styles.<name>.page` and the plates'
code reads `styles.<name>.figure`.

## Goals / Non-Goals

Goals:

- The page style `swiss` (瑞士) in the house's table, drawn as the 11-11 prototype (`swiss.typ`) draws it within the
  product's tokens and checks: a visible twelve-column grid under a heavy top rule, the large grotesque title, the
  view's three counts at the right, its statements numbered down the left column, flat colour fields for the parts,
  the accent at the heavier weight for emphasised relations, a colour-block key with counts, a rule and a line of
  facts in the foot.
- Work Sans Regular and Bold in the house supply with their licence; the style file's schema lists `swiss` from the
  table.
- Samples of two works in both languages, beside the prototype, for the owner to read.

Non-Goals:

- `notebook` and `terminal`, which have their own Change later.
- The portrait booklet and the web page: the style states the landscape plate only, as the design of 2026-12-09
  said.
- Changing any published work or the default style.

## Decisions

1. **The accent is the seal's cinnabar.** `styles.swiss.palette.accent` is not written as a second hex: the style
   names the house's token `seal.cinnabar` (`src/house.json` `seal.cinnabar`, `#a93d31`) and the palette resolution
   reads it from there. The prototype's `#e30613` is replaced, as the owner decided on 2026-12-09.
2. **The palette is white paper, black ink, greys and the accent.** `ground` `#ffffff`, `ink` `#111111`, the field
   grey `#e8e8e3`, the grey `#6b6b6b`; the dye steps are the greys from the field to the ink so the strips and age
   bands read in one family. The parts' fills by kind are figure colours, not palette roles.
3. **Work Sans ships with the product.** The owner decided on 2026-12-09 that every style's fonts ship with the
   product. Work Sans Regular (400) and Bold (700) and its OFL licence join `renderers/house/supply/work-sans/`;
   Chinese text keeps the house's Noto Sans CJK SC.
4. **The page is its own layout, like the drawing sheet's.** The style's `page` declares `foot: "swiss"` and its
   measures; `house.typ` gains the page branch that sets the rule and ticks, the title block, counts, statements,
   key and foot from the record it already receives, so the register page's layout is untouched.
5. **The figure's fields follow the kind.** The parts are flat rectangles without radius, filled by the kind's
   category (the accent for the kind the view emphasises, the ink, the field grey, or the paper with an ink stroke),
   and the names print on the fill in the contrasting ink; the wires are black at the house's relation weight, and
   the relations the view emphasises take the accent at the heavier weight. The category-to-fill role lives once in
   `src/kinds.mjs` (`fillRoleOf`), which both the figure's colours and the plate's key read.
6. **The figure's box is the prototype's, and it densifies when refused.** The figure takes the box the prototype
   gives it (`page.body`, 340 to 1540 by 320 to 768 points) and no notes or reading column stands beside it, as on
   a drawing sheet (`wholeFigure` in `compositions.mjs`). Real works do not fit that box at the plate's step, so
   the page draws the view denser on the same plate, as a drawing sheet does; the style states no printed card
   size, so a sparse view keeps the largest type step that fits.
7. **Shared rules the wider face needed.** The style's face is wider than the house's, so a few rules the page class
   shares with the other styles changed for every style that uses them, each only where its own face needs it: a
   space after Han or CJK punctuation is set as Typst sets it, in a run of its own with no pair kerning
   (`src/poster/text.mjs`); the contents' question stands closer under its title at a tighter pitch when it wraps,
   and a wrapped question that runs past its row is refused on the grid poster (`plates_contents_too_long`, while
   the other styles keep building a very long question as before); the front page's notes
   stand nearer their rules when the wider face sets them longer; and a card whose style sets no lift draws no
   shadow (`figure.lift: false`). The grid poster's own fit checks refuse a plate whose title, question, statements,
   key or foot pass their places (`overview_swiss_refused`).

## Risks / Trade-offs

- [A new style's page could break the shared page class] → the page is a separate branch, and the published works
  keep `register`; the full suite and the samples are checked.
- [Work Sans adds weight to the package] → two weights only, measured in the supply manifest.
- [The prototype's measures may not suit the product's plate record] → the samples are built from two real works and
  read by the owner before archive.
