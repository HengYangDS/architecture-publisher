## Why

The style layer's design of 2026-12-09 (`build/review/20261209-style-layer/DESIGN.md`) planned seven page styles:
`register`, `drawing`, `monograph`, `swiss`, `notebook`, `terminal` and `signature`. The house holds five of them
after `swiss` landed on 2026-12-22; `notebook` (札记) and `terminal` (终端) were never built. The owner asked on
2026-12-23 to build `notebook` next.

The prototype `build/runtime/work/style-prototypes/ethos/notebook.typ` and its rendered pages (`notebook-en.png`,
`notebook-zh.png`) and the design's plan (step 7) state what the style draws: dot-grid paper; hand-drawn strokes
with a fixed seed; hatched fields for one category, a double outline for the store and a heavy outline for the
surface; a title marked with a highlighter stroke; the view's summary on a sticky note; a hand-written key in the
right margin; and a line of facts in the foot. The face is 霞鹜文楷 (LXGW WenKai) Regular for Latin and Chinese
alike.

## What Changes

- The house gains the page style `notebook` (札记): its palette, its faces (LXGW WenKai), its page and its figure,
  declared in `src/house.json`; the style file's schema enumerates it from that table.
- LXGW WenKai Regular joins the house font supply with its SIL Open Font License.
- A plate in `notebook` is set as the prototype sets it: the dot grid, the highlighter-swash title and its
  question, the plate line, the summary on a sticky note, the key in the right margin and the foot line.
- Its figures are drawn by hand with a deterministic wobble: paper fields in a hand-drawn outline, the category
  the house marks with the accent hatched in orange, the database category in a double outline, the outside
  category in a heavier outline, names and labels in LXGW WenKai, ink wires and the accent's heavier blue for
  emphasised relations, with hand-drawn arrowheads.
- The reference documents, the spec and the changelog state the style and what it draws.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `architecture-model`: the house's page styles include `notebook`.
- `edition-delivery`: the page and the figure of the `notebook` style.

## Impact

- `src/house.json`, `src/model/style.schema.json` (generated), `src/poster/*`, `src/plates/*`,
  `src/overview/house.typ`, `renderers/house/supply/*`, `docs/reference/*`, `CHANGELOG.md`, tests.
- No published work changes: no work names `notebook`, and the default style stays `register`.

Queue: `palettes-and-styles`.
