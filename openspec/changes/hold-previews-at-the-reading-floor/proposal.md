## Why

The desktop reading floor requires primary component labels in a page's previews to render at no less than 13.25 CSS
px at 1440 × 900 (`openspec/specs/interactive-map/spec.md`, "Desktop reading floor"). Archify's reader sets a preview's
scale so that its smallest text reaches 10.875 px, and the product's model took that smallest text to be a 9-unit
sublabel. Archify 3.3.5 sizes a sublabel up to 10.5 units when its card has room, so the smallest text of the Big
Bank tiered view's chosen diagram is 9.2 units and its 11-unit labels render at 13.22 px. The browser test failed on
the 0.31.0 tag and every protected CI job with it, holding the npm publish back.

## What Changes

- The diagram's smallest text is what Archify's verdict reports as the smallest node text, not an assumed 9 units; a
  boundary label still counts as 9 units, the size Archify prefers.
- The choice predicts the size at which a preview draws its 11-unit labels at 1440 × 900, following the reader's
  figure width: the readable width of the smallest text, an even share of the panel's spare width, and the reader's
  1.25× cap. A candidate below the 13.25 px floor ranks after every candidate that meets it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The interactive-map reading floor stands as written; this Change makes the choice meet it.

## Impact

`src/map/choice.mjs` (the smallest-text model, the predicted preview label size, the ranking) and
`tests/map-choice.test.mjs`. A view chooses a floor-meeting diagram where one exists; the delivered pages follow
Archify's reader as before. `CHANGELOG.md` records the fix under `[0.31.0]`, whose release was not published before the fix landed.
