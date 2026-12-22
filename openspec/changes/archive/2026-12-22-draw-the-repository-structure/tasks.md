# Tasks

## 1. The data and the words

- [x] 1.1 `src/plates/whereabouts.mjs` (new): from `facts.part(component)` alone, build the rows (directories with
      files, forking ancestors, labels, depths), the parts in their order, the cells with their KB numbers and
      dark marks, the shared counts, the scale and the legend, or null without a checkout or files.
      Met 2026-12-22: `whereaboutsOf` builds the record from `facts.part` alone and returns null without a
      checkout or files; `tests/plates-whereabouts.test.mjs` checks the rows, parts, cells, scale and legend.
- [x] 1.2 `src/plates/whereabouts-words.mjs` (new): the page's words in en, zh-CN, zh-TW, es and ko, keyed by
      language as `guide-words.mjs` is.
      Met 2026-12-22: the five languages are keyed by `keyedByLanguage` and read in `src/plates/words.mjs`.
- [x] 1.3 `platesRecord` gains `whereabouts`, and `build.mjs` passes it through the plates record.
      Met 2026-12-22: `platesRecord` adds `whereabouts` from `whereaboutsOf(model, facts, words.whereabouts)`;
      `build.mjs` already passes `facts: prepared.facts` to it.

## 2. The page

- [x] 2.1 `house.typ`: `_whereabouts-page(w)` sets the head, the directory rows, the part columns with their
      bars, numbers, lines and shared counts, and the legend; `plates()` sets the page after the last plate and
      before the index, bookmarked `<archpub-whereabouts>`, with the foot where the style has one.
      Met 2026-12-22: the page is set there with its foot, and the page test reads its heading, place and text.
- [x] 2.2 `plates_structure_page_too_long` in `src/refusal.json` (with `plates_reading_too_long`) and its meaning;
      the page refuses rows that do not fit at their least pitch and columns too narrow for a bar and its number.
      Met 2026-12-22: the refusal is declared and its meaning names the rows, the columns and a part's name over
      two lines; the refusal test covers all three.

## 3. The record of the change

- [x] 3.1 `docs/reference/design.md`, `docs/reference/refusals.md` (regenerated), `docs/reference/operations.md`
      and `CHANGELOG.md` describe the page and the refusal.
      Met 2026-12-22: the design bullet stands before the HTML bullet, `refusals.md` is regenerated, the
      operations reference lists the reading and structure pages, and the changelog bullet stands under
      `[Unreleased]`.

## 4. Checks

- [x] 4.1 `tests/plates-whereabouts.test.mjs` and `tests/plates-whereabouts-fit.test.mjs` (new, with
      `tests/fixtures/whereabouts.mjs`): rows, columns and their order, cells and dark marks, shared counts, the
      legend, no page without a checkout or files, the page's place between the plates and the index, the five
      languages, the twelve pages with an overview and six views, zero-byte files, root-only parts, a holding
      directory that is an ancestor, a single-branch ancestor, ordering ties, KB boundaries, a two-line name, the
      refusals and the names the class does not break, and no overlap of the shared count. No existing
      page-count pin changes.
      Met 2026-12-22: the tests pass; the existing plates, facts, delivery and line tests pass unchanged, the
      checkout deliveries among them included, since none pins a page count and the page fits.
- [x] 4.2 `npm run check:static` passes in the lane, and the focused tests pass. The full suite is run by the
      proof.
      Met 2026-12-22: `check:static` exits 0, 14 of 14 spec checks passed, and the focused tests pass.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the head lands, `dev` is published to the
  `github` remote, and the lane is retired.
