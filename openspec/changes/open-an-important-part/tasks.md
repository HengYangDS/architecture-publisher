# Tasks

## 1. The data and the words

- [ ] 1.1 `src/plates/sizes.mjs` (new): the KB text (1000 bytes, one decimal below 10 KB and whole from 10 KB,
      rounded in whole tenths) moved out of `whereabouts.mjs`, which imports it.
- [ ] 1.2 `src/plates/opened.mjs` (new): from `facts.part(component)`, the model's components, kinds and
      relations, choose the part by rule and build the title, lead, counts, details, rows, relations, scale and
      legend, or null without a checkout or files.
- [ ] 1.3 `src/plates/opened-words.mjs` (new): the page's words in en, zh-CN, zh-TW, es and ko, keyed by language
      as `whereabouts-words.mjs` is.
- [ ] 1.4 `platesRecord` gains `opened`, and `src/plates/words.mjs` reads the words for the five languages.

## 2. The page

- [ ] 2.1 `house.typ`: `_opened-page(o)` sets the head, the counts and details, the file rows with their bars,
      numbers and age bands, the relation columns with their headings and dots, and the legend; `plates()` sets
      the page after the plates (after the structure page where it stands) and before the index, bookmarked
      `<archpub-opened>`, with the foot where the style has one.
- [ ] 2.2 `plates_opened_part_too_long` in `src/refusal.json` (with `plates_reading_too_long`) and its meaning;
      the page refuses a title, rows, columns, names, paths, numbers, bands or legend that do not fit.

## 3. The record of the change

- [ ] 3.1 `docs/reference/design.md`, `docs/reference/refusals.md` (regenerated), `docs/reference/operations.md`
      (within its length limit) and `CHANGELOG.md` describe the page and the refusal.

## 4. Checks

- [ ] 4.1 `tests/plates-opened-part.test.mjs` and `tests/plates-opened-part-fit.test.mjs` (new, with
      `tests/fixtures/opened-part.mjs`): the rule and its ties, null without a checkout or files, counts and
      details, rows in path order with KB and bands, relations and their dots, the legend's conditional entries,
      the five languages, the page's place after the plates and the structure page and before the index, the
      thirteen pages with an overview and six views, the refusals and the accepted boundaries, and no overlap of
      the marks with the text.
- [ ] 4.2 `npm run check:static` passes in the lane, and the focused tests pass. The full suite is run by the
      proof.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the head lands, `dev` is published to the
  `github` remote, and the lane is retired.
