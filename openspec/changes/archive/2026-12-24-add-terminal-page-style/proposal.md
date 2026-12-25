## Why

The style layer's design of 2026-12-09 (`build/review/20261209-style-layer/DESIGN.md`) planned seven page styles:
`register`, `drawing`, `monograph`, `swiss`, `notebook`, `terminal` and `signature`. The house holds six of them after
`notebook` landed on 2026-12-23; `terminal` (终端) was never built. The owner asked on 2026-12-24 to build the seventh.

The prototype `build/runtime/work/style-prototypes/ethos/console.typ` and the design's plan (step 8) state what the
style draws: a dark ground with light text in a monospaced face; a double-ruled page frame around a small headed line
of the work's facts and the plate's place; a bold title, its question and the view's summary; a dotted, dashed package
ground around the figure; square cards edged in the colour of their kind's category, a second inner edge for a store;
wires in a muted grey with the view's hub in amber; a side column listing each drawn part's paths at the pin; and an
inverted status bar at the foot carrying the plate's place, the plate's counts and the licence.

## What Changes

- The house gains the page style `terminal` (终端): its dark palette, its faces (IBM Plex Mono), its page and its
  figure, declared in `src/house.json`; the style file's schema enumerates it from that table.
- A plate in `terminal` is set as the prototype sets it: the double frame, the head with the work's facts and the
  plate's place, the title, the question and the summary, the dotted package ground and its dashed edge, the figure,
  the side column of paths headed by the revision, and the status bar of counts at the foot.
- Its figures draw square cards on the ground, filled by the ground and edged in their category's colour: amber for the
  accent's category, teal for the others, the ink for what lies outside and twice for the database; names in capitals
  in the ink, kind labels in the category's colour; wires in the muted line colour with the hub in the heavier amber;
  figures stand on the house's grid, as `swiss` and `notebook` do.
- On every page style, a line that crosses another without joining arches over it in a semicircle instead of
  breaking, and a line that ends on another of the same relations keeps its dot; the key samples and the guide's
  words state the arch in every language.
- The reference documents, the spec and the changelog state the style and what it draws.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `architecture-model`: the house's page styles include `terminal`, declared after `notebook`.
- `edition-delivery`: the page and the figure of the `terminal` style, its paths list and status bar, and its grid.
- `value-table`: a crossing arches over the other wire instead of breaking, and its key sample and words name the
  arch.

## Impact

- `src/house.json`, `src/model/style.schema.json` (generated), `src/poster/*`, `src/plates/*`,
  `src/overview/house.typ`, `src/refusal.json`, `docs/reference/*`, `CHANGELOG.md`, tests.
- No published work changes: no work names `terminal`, and the default style stays `register`.
- No font joins the supply: the style sets its text in IBM Plex Mono, which the drawing style already ships.

Queue: `palettes-and-styles`.
