## Why

A read-only audit of the reference and research pages against the checkout found statements that no longer hold:

- `docs/research/palettes-and-styles.md`, the record of the census of 2026-12-20, says in the present tense that
  the house "holds four page styles: `register`, `drawing`, `monograph` and `signature`" and that three styles
  other than `register` are not set on a published work. The house now holds six page styles: `swiss` was added
  on 2026-12-22, `notebook` on 2026-12-23 and `terminal` on 2026-12-24, and `signature` was retired on
  2026-12-26. Its clause table names `tests/drawing-card-size.test.mjs`, which was removed on 2026-12-23 when
  every page style came to be drawn on one grid (`c8b6de5e`), and the one-ink test in `tests/style.test.mjs`,
  which moved to `tests/plates-one-ink.test.mjs` on 2026-12-26 (`f35a342c`).
- `docs/reference/design-methodology.md` names as the build's output "effect images at 110 dpi; the
  effect-pages combined strips". The build renders each page's image at the width `--png` names, 3840 px and so
  172.8 ppi by default, and it produces no "effect images" or combined strips.

## What Changes

- The census page states its style count and untouched styles as they were at the census, and the record names
  what changed since and the date it was reconciled.
- The design methodology names the build's page images and their default width instead of "effect images at
  110 dpi; the effect-pages combined strips", in the tools list and in the closing step of the process.

No requirement changes; the pages describe the same product with the names the source holds.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. This corrects reference and research prose, so `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `docs/research/palettes-and-styles.md` and `docs/reference/design-methodology.md`. No source or test.

Queue: `maintenance`.
