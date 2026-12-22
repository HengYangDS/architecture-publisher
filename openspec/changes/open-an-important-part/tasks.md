# Tasks

## 1. The data and the words

- [x] 1.1 `src/plates/sizes.mjs` (new): the KB text (1000 bytes, one decimal below 10 KB and whole from 10 KB,
      rounded in whole tenths) moved out of `whereabouts.mjs`, which imports it.
      Met 2026-12-22: `kbText` stands in `sizes.mjs`, `whereabouts.mjs` and `opened.mjs` import it; the structure
      page tests pass unchanged.
- [x] 1.2 `src/plates/opened.mjs` (new): from `facts.part(component)`, the model's components, kinds and
      relations, choose the part by rule and build the title, lead, counts, details, rows, relations, scale and
      legend, or null without a checkout or files.
      Met 2026-12-22: `openedOf` ranks the parts by touching relations, then carried relations, then bytes, then
      the model's order; `tests/plates-opened-part.test.mjs` checks the rule, its ties, the counts, rows,
      relations and legend.
- [x] 1.3 `src/plates/opened-words.mjs` (new): the page's words in en, zh-CN, zh-TW, es and ko, keyed by language
      as `whereabouts-words.mjs` is.
      Met 2026-12-22: the five languages are keyed by `keyedByLanguage` and read in `src/plates/words.mjs`.
- [x] 1.4 `platesRecord` gains `opened`, and `src/plates/words.mjs` reads the words for the five languages.
      Met 2026-12-22: `platesRecord` adds `opened` from `openedOf(model, facts, words.opened)`.

## 2. The page

- [x] 2.1 `house.typ`: `_opened-page(o)` sets the head, the counts and details, the file rows with their bars,
      numbers and age bands, the relation columns with their headings and dots, and the legend; `plates()` sets
      the page after the plates (after the structure page where it stands) and before the index, bookmarked
      `<archpub-opened>`, with the foot where the style has one.
      Met 2026-12-22: the page is set there with its foot; the page test reads its heading, place and boxes, and a
      part with no relations sets the file rows and the bar and band legend alone.
- [x] 2.2 `plates_opened_part_too_long` in `src/refusal.json` (with `plates_reading_too_long`) and its meaning;
      the page refuses a title, counts, detail names, rows, columns, names, relation lines, paths or legend that do
      not fit.
      Met 2026-12-22: the refusal is declared and its meaning joined to `plates_reading_too_long`; the fit test
      covers each refusal and the accepted boundaries (ten relations, a two-line name).

## 3. The record of the change

- [x] 3.1 `docs/reference/design.md`, `docs/reference/refusals.md` (regenerated), `docs/reference/operations.md`
      (within its length limit) and `CHANGELOG.md` describe the page and the refusal.
      Met 2026-12-22: the design bullet follows the structure page's, `refusals.md` is regenerated, the operations
      bullet stands at 500 non-blank lines, and the changelog bullet stands under `[Unreleased]`.

## 4. Checks

- [x] 4.1 `tests/plates-opened-part.test.mjs` and `tests/plates-opened-part-fit.test.mjs` (new, with
      `tests/fixtures/opened-part.mjs`): the rule and its ties, null without a checkout or files, counts and
      details, rows in path order with KB and bands, relations and their dots, the legend's conditional entries,
      the five languages, the page's place after the plates and the structure page and before the index, the
      thirteen pages with an overview and six views, the refusals and the accepted boundaries, and no overlap of
      the marks with the text.
      Met 2026-12-22: the 18 new tests pass; the structure page's tests expect 7 and 13 pages and set the opened
      page aside where their long names would refuse its own title.
- [x] 4.2 `npm run check:static` passes in the lane, and the focused tests pass. The full suite is run by the
      proof.
      Met 2026-12-22: `check:static` exits 0, 14 of 14 checks passed; the focused tests (31) and the related
      plate, facts, delivery and terms tests (133) pass.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the head lands, `dev` is published to the
  `github` remote, and the lane is retired.
