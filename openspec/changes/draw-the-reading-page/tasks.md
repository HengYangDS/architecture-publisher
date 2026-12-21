# Tasks

## 1. The specimen and the regions of a part

- [x] 1.1 In `src/poster/part.mjs`, `drawCard` returns the bar's box and `drawPart` returns the box of each region
      it drew (`bar`, `name`, `strip`, `kind`, `count`, `details`) beside the card's box, its existing callers
      unchanged. Done when a drawn card returns each region's box and the existing part tests pass.
- [x] 1.2 Add `src/poster/specimen.mjs`: the part chosen by the rule, drawn alone at the largest type step in an
      SVG of its own with its regions' boxes and runs, and the kinds the plates show. Done when a model with a
      checkout yields a specimen with a strip and runs, and a model without one yields the first component.
- [x] 1.3 In `src/build.mjs`, compute the reading figures from the model, the typefaces, the icons, the style and
      the composed plates, and pass them to `platesRecord` and `typesetPlates`. Done when a build with the plates
      carries the specimen and the kinds to both.

## 2. The record, the words, the staged specimen and the page

- [x] 2.1 Add the reading page's words in `src/plates/guide-words.mjs` (new) in en, zh-CN, zh-TW, es and ko, which
      `src/plates/words.mjs` hands to the record as `guide`. Done when
      `platesWordsOf(locale)` holds every word for the five locales and `tests/locale.test.mjs` passes.
- [x] 2.2 Add `reading` to `platesRecord` in `src/plates/record.mjs`: the title, the lead, the specimen, the
      labels, the groups built from the edition's legend, the kinds' heading and the kinds. Done when the record
      holds a row for each mark the plates draw and none for a mark they do not.
- [x] 2.3 In `src/plates/typeset.mjs`, stage the specimen's SVG as `plates/specimen.svg` beside the plate SVGs.
      Done when the house class reads the specimen at the record's file.
- [x] 2.4 In `src/overview/house.typ`, set `_reading-page(r)` after the contents and before the overview: the
      specimen with its regions named, the kinds, the three groups of rows; refuse with
      `plates_reading_page_too_long` when a sentence takes more than two lines. Done when a built edition has the
      page between the contents and the overview.
- [x] 2.5 Register `plates_reading_page_too_long` in `src/refusal.json` and regenerate the refusals reference.
      Done when `node tools/docs/references.mjs --check` passes.

## 3. Spec, tests and documents

- [x] 3.1 Add the delta `specs/edition-delivery/spec.md` with the requirement "The reading page". Done when
      `npm run check:spec` passes.
- [x] 3.2 Add `tests/plates-reading-page.test.mjs` covering the page's place, the specimen's regions, the kinds,
      the rows against the legend and the refusal; update the tests that pin the pages and the words. Done when
      the new and the affected tests pass.
- [x] 3.3 Update `docs/reference/design.md` and `CHANGELOG.md` under `## [Unreleased]`. Done when
      `npm run check:docs` passes.
- [x] 3.4 Run `npm run check:static` and the focused tests on the changed files. Done when both exit 0.
