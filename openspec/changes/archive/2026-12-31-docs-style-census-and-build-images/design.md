## Context

- `docs/research/palettes-and-styles.md` records the census of 2026-12-20 (`27c6607c`). On that date the house
  held four page styles, `register`, `drawing`, `monograph` and `signature`; `swiss` landed on 2026-12-22
  (`97f0b3af`), `notebook` on 2026-12-23 (`35db373f`) and `terminal` on 2026-12-24 (`da3aaeef`), and `signature`
  was retired on 2026-12-26 (`name-each-style-and-fold-signature`). `tests/drawing-card-size.test.mjs` was removed
  on 2026-12-23 (`c8b6de5e`), and the one-ink test of `tests/style.test.mjs` left it on 2026-12-26
  (`f35a342c`), where `tests/plates-one-ink.test.mjs` now sets the style `counted`.
- `docs/reference/design-methodology.md` lists the build under its tools and its last process step with "effect
  images at 110 dpi" and "the effect-pages combined strips". `src/plates/typeset.mjs` renders each page's PNG at
  `width × 72 / 1600` ppi, the default width 3840 px giving 172.8 ppi (`src/delivery.json` `defaultWidth`), and
  the delivery records each plate's page image and each plate's figure alone.

## Goals / Non-Goals

Goals: the census page's statements read as the record of its date with the later changes named, and the
methodology's tools name what the build writes. Non-goals: changing any token, renderer, schema or test, or
rewriting the census numbers.

## Decisions

- Put the census-time statements in the past tense and name the later style changes in the findings; the record
  carries one reconciliation line with the dates and commits.
- Replace the build's "effect images at 110 dpi; the effect-pages combined strips" with the page images the build
  writes at the width `--png` names, 3840 px by default, and word the last process step with the built pages.

## Risks / Trade-offs

Both changes are prose; `npm run check:docs` and the docs tests decide the pages.
