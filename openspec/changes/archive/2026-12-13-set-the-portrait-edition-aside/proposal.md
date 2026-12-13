# Set the portrait edition aside

## Why

On 2026-12-13 the owner set the portrait edition aside: a portrait PDF that shows the same things in another form
does not repay what it costs, the landscape edition still lacks many styles and designs, and building a portrait
edition of its own value beside it is more than the work can carry and slows it. The queue item `portrait-edition`
says of itself that the booklet holds nothing another carrier could not hold, which is the owner's condition.

The booklet shipped in 0.26.0 as a medium a build names (`--media booklet`). It stays in the source, the house and
the suite: a change to the plates' layout, the house's tokens or the overview's typesetting has to keep it working,
so it taxes the styles that come next.

## What Changes

- The contract's queue: `portrait-edition` leaves it; `landscape-and-page`, which this Change serves, joins as the
  first open item and says that the product's media are the landscape edition and the page; `palettes-and-styles`
  moves forward to follow `page-figures`. The end state names two carriers.
- **BREAKING**: `--media` takes `plates` and `page`; `booklet` is refused with `build_media_invalid`, as any other
  unknown medium. A delivery holds no booklet and its manifest records none.
- The booklet leaves the product: its source (`src/booklet/`), the narrow frame its figures are drawn in, its
  refusal codes, its tests and its fixture. Every plate, image, figure and page a build delivers keeps its bytes.
- The reference documents and the changelog say so. A delivery built with a booklet is verified with the release
  that built it, 0.26.0 to 0.27.0.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `edition-delivery`: the media are the plates and the page.
- `portrait-booklet`: removed.

## Impact

Changed: `docs/product-contract.md`, `src/build.mjs`, `src/manifest.mjs`, `src/delivery.json`, `src/refusal.json`,
the plate's layout (`src/poster/`), the overview's typesetting and house (`src/overview/`), the command line
(`src/cli/`), the reader (`src/pinned/reader.mjs`), the house's tokens, the tests that name the booklet, the
reference documents under `docs/reference/`, `CHANGELOG.md` and the specs `edition-delivery` and `portrait-booklet`.
Removed: `src/booklet/`, `src/poster/compose/portrait-figure.mjs`, the booklet's tests and its fixture. No model's
format changes; the works build their plates and pages as before.

Queue: `landscape-and-page`.
