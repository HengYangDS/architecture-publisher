---
subject: architecture-publisher:research-palettes-and-styles
role: research
state: canonical
relations:
  governed_by: ../reference/product-contract.md
---

# Palettes and styles: how the item ended

A research page. It records the census of the twelve published works at the end of the queue item
`palettes-and-styles`, and which Change and test hold each of its clauses. It decides nothing; the decisions are in
the designs of the item's Changes: `take-in-the-research-palettes`, `move-style-beside-the-model` and
`signature-style-layer`.

## Question

Does each clause of `palettes-and-styles` hold on the published works as the product builds them, and what holds it
for a work not yet written?

## Short answer

Yes, on all twelve editions. Each work is built in the page style and the palette its `style.json` names: `register`
on all twelve, with a palette of the house on eight editions (patina, persimmon, soot and indigo) and a palette of
the work's own on four. At the census the house held eight palettes and four page styles, `signature` among
them. The plates'
balance gates record misses on 55 of the 82 plates (76 misses: 51 of empty area, 16 of blank band, 8 of holes, 1 of
centre of gravity); a missed gate is recorded, not refused, and the item names none.

## What was measured

The twelve published works built from the publications' `dev` (`872b14dfd0a5`) with the publisher's `dev`
(`5dbf115f5d1c`) under one host ticket, media `plates,page`, page images 1600 px wide, two builds at a time
(`build/runtime/work/lane-kit/works-build.zsh build`). Each build wrote its manifest; `plates.pages[]` of the twelve
manifests was summed by `census.py` in the checkout's ignored
`build/runtime/work/palettes-and-styles-acceptance/`. All twelve builds exited 0 and none was refused.

The gates are `GATES` in `src/poster/compose/gates.mjs`: the largest blank rectangle at most 0.12 of the live area
(`emptyShare`), no blank band 96 pt or taller (`blankBand`), holes at most 0.4 of the live area (`holes`), the centre
of gravity at most 0.12 off centre across and down (`centroidX`, `centroidY`). A plate that misses one records each
miss with its measured value and its limit.

| Edition                     | Page style | Palette        | Plates | Plates missing a gate | Gate misses, count and worst value                                            |
| --------------------------- | ---------- | -------------- | ------ | --------------------- | ----------------------------------------------------------------------------- |
| `aigw-client-en`            | register   | patina         | 6      | 3                     | emptyShare 3, 0.179; blankBand 1, 192 pt; holes 1, 0.555                      |
| `aigw-client-zh`            | register   | patina         | 6      | 4                     | emptyShare 4, 0.189; holes 2, 0.545                                           |
| `architecture-publisher-en` | register   | persimmon      | 6      | 2                     | emptyShare 2, 0.178; blankBand 1, 104 pt                                      |
| `architecture-publisher-zh` | register   | persimmon      | 6      | 2                     | emptyShare 2, 0.170                                                           |
| `ddwg-en`                   | register   | soot           | 6      | 5                     | emptyShare 5, 0.157; blankBand 1, 168 pt                                      |
| `ddwg-zh`                   | register   | soot           | 6      | 4                     | emptyShare 3, 0.159; blankBand 3, 136 pt                                      |
| `ethos-en`                  | register   | indigo         | 11     | 7                     | emptyShare 7, 0.192                                                           |
| `ethos-zh`                  | register   | indigo         | 11     | 7                     | emptyShare 6, 0.191; blankBand 1, 128 pt; holes 1, 0.439                      |
| `filmkit-en`                | register   | own            | 6      | 6                     | emptyShare 5, 0.256; blankBand 2, 184 pt; holes 1, 0.419; centroidY 1, -0.137 |
| `filmkit-zh`                | register   | own            | 6      | 4                     | emptyShare 3, 0.168; blankBand 2, 128 pt                                      |
| `openai-responses-proxy-en` | register   | own            | 6      | 5                     | emptyShare 5, 0.209; blankBand 3, 224 pt; holes 2, 0.468                      |
| `openai-responses-proxy-zh` | register   | own            | 6      | 6                     | emptyShare 6, 0.206; blankBand 2, 192 pt; holes 1, 0.466                      |
| All twelve                  | register   | 4 house, 2 own | 82     | 55                    | emptyShare 51; blankBand 16; holes 8; centroidY 1                             |

## Findings

- **Style beside the model.** All twelve models of the publications' `dev` are version 5 and name a `style.json`
  in their own directory; each work's two style files are byte-identical (one SHA-256 for the `en` and the `zh`
  file of every work). None of the twelve names a `house`, so each takes the house's first page style. Every
  edition's manifest records that style as `style.style: register` and the palette its style file names. The
  publications made the move in `2026-12-15-migrate-to-model-version-5`.
- **The palettes.** The house holds eight: indigo, persimmon, soot, patina, gromwell, lavender, chestnut and
  kariyasu. The twelve style files name four of them — patina (`aigw-client`), persimmon
  (`architecture-publisher`), soot (`ddwg`) and indigo (`ethos`) — and two works name a palette of their own in
  their style file (`filmkit`, `openai-responses-proxy`), which the manifest records as `custom` with its roles.
- **The styles.** At the census the house held four page styles: `register`, `drawing`, `monograph` and
  `signature`. The published works were all set in `register`; the other three were held by the publisher's
  tests and the house's record. After the census the house added `swiss` (2026-12-22), `notebook`
  (2026-12-23) and `terminal` (2026-12-24), and retired `signature` on 2026-12-26
  (`name-each-style-and-fold-signature`).

## The clauses and what holds each

| Clause                                                                                 | Held by                                                                                         | Test                                                                                                                                                                                                       |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Style moves beside the model                                                           | `move-style-beside-the-model` (model version 5); the publications' `migrate-to-model-version-5` | `tests/style-file.test.mjs` (read with the model, one file for a work's languages, path refused); `tests/model-migrate.test.mjs` (version 4 to 5)                                                          |
| The built-in palettes take in those the research of 2026-11-13 held to the print rules | `take-in-the-research-palettes`                                                                 | `tests/plates-style.test.mjs` (the house's palettes in its order; every built-in passes the custom-palette rules; the eleven research palettes' measures in that Change's design)                          |
| The house gains further styles, one of them `signature`                                | `signature-style-layer`                                                                         | `tests/style.test.mjs` (one-ink style; title weight); `tests/plates-one-ink.test.mjs`; `tests/drawing-card-size.test.mjs`; `tests/plates-style.test.mjs` (a page style the house does not hold is refused) |
| A style file names its palette and page style; a near-missed name is refused           | `move-style-beside-the-model`; `signature-style-layer`                                          | `tests/style-file.test.mjs`; `tests/plates-style.test.mjs`                                                                                                                                                 |

## Not established

- The census reads manifests, not pages: whether a reader finds the four styles or the palettes well drawn is a
  reader's judgement, not a census's.
- The gates record misses on most plates (55 of 82) and the item names no gate; whether a missed gate is a defect
  of a plate or a bound tuned for another composition is not read here. The gates were calibrated on pages a reader
  judged, and a missed gate is recorded, not refused (`src/poster/compose/gates.mjs`).
- At the census three page styles other than `register` were not set on any published work; their tests held
  them on fixtures.
- How many of the misses come from the figure band's move to 75% (part of `signature-style-layer`, which changed
  every delivery's plates) was not compared against an earlier build.

## Record

2026-12-20, the holder of the lane `work/20261220-finish-palettes-and-styles`. The build's outputs and census lie in
the checkout's ignored `build/runtime/work/palettes-and-styles-acceptance/out2/` and `census.json`.

Reconciled 2026-12-31: the clause table's tests changed after the census. `tests/drawing-card-size.test.mjs`
was removed on 2026-12-23 with the per-style engines, when every page style came to be drawn on one grid
(`c8b6de5e`), and the one-ink test left `tests/style.test.mjs` on 2026-12-26 (`f35a342c`), where
`tests/plates-one-ink.test.mjs` holds a one-ink style named `counted`.
