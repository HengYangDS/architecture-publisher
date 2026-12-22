## Why

The style layer's design of 2026-12-09 (`build/review/20261209-style-layer/DESIGN.md`) planned seven page styles:
`register`, `drawing`, `monograph`, `swiss`, `notebook`, `terminal` and `signature`. The house holds four of them;
`swiss` (瑞士), `notebook` (札记) and `terminal` (终端) were never built. The owner asked on 2026-12-22 to finish
them, starting with `swiss`.

The prototype `build/runtime/work/style-prototypes/ethos/swiss.typ` and the inventory of 2026-12-09
(`build/review/20261209-styles-inventory/index.md`, section 三) state what the style draws: a visible grid of twelve
columns under a heavy top rule; a large grotesque title; the view's three counts at the right; its statements
numbered down the left column; flat colour fields for the parts; heavy rules in the accent for the relations the view
emphasises; a colour-block key with counts; a heavy rule and a line of facts in the foot. The owner set the accent to
the seal's cinnabar (`#a93d31`) and the fonts to ship with the product.

## What Changes

- The house gains the page style `swiss` (瑞士): its palette, its faces (Work Sans, with the house's Noto Sans CJK
  SC), its page and its figure, declared in `src/house.json`; the style file's schema enumerates it from that table.
- Work Sans Regular and Bold join the house font supply with their OFL licence.
- A plate in `swiss` is set as the prototype sets it: the top rule and column ticks, the title block and counts, the
  numbered statements, the colour-block key and the rule-line foot; its parts are flat fields filled by kind and its
  emphasised relations are drawn in the accent at the heavier weight.
- The reference documents, the spec and the changelog state the style and what it draws.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `architecture-model`: the house's page styles include `swiss`.
- `edition-delivery`: the page and the figure of the `swiss` style.
- `overview-page`: the grid poster page, its counts, key and foot.

## Impact

- `src/house.json`, `src/poster/*`, `src/plates/*`, `src/overview/house.typ`, `renderers/house/supply/*`,
  `src/model/style.schema.json` (generated), `docs/reference/*`, `CHANGELOG.md`, tests.
- No published work changes: no work names `swiss`, and the default style stays `register`.
