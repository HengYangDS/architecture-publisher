# Tasks

## 1. Tokens and words

- [x] 1.1 Add the house's `book` group — its page, `split`, the sizes cover, coverQuestion, title, reading,
      question, answer, answerSmall, entry, entryLabel, viewNumber, caption, table, detail, running, and the rules —
      done when the group's first reader is the booklet's class and no other medium reads it. Done on 2026-12-04:
      the class reads the sizes whole, one role at a time; the figures' reductions land with 4.1, whose composer
      reads them.
- [x] 1.2 Add the booklet's own words in every language — 读之前, 部件, 本页新见部件, 其余 %n 个见第 %r 页,
      各部件其余细节见第 %r 页, the key's lines and the reading note — into `src/booklet/words.mjs`, which spreads
      the edition's words under them; done when every language holds every key and a test refuses one that does
      not. Done on 2026-12-04: `tests/booklet-record.test.mjs` walks every locale, and the table is keyed by
      `keyedByLanguage` at import.

## 2. The record

- [x] 2.1 Build `src/booklet/record.mjs`: from the normalized model, the booklet's record — the cover's facts,
      the contents, the overview claim, each view with its number, title, question, summary, figure and the parts
      it first shows (name, kind, details), the parts by kind with their views, relations and files; done when
      `tests/booklet-record.test.mjs` passes and refuses a view whose shown parts are not its figure's cards. Done
      on 2026-12-04: six tests pass, and the two sample works' records are compared in 6.1.

## 3. The class

- [x] 3.1 Set `src/booklet/booklet.typ`: the page 900 × 1273 from the tokens, the cover, the contents with
      the one key, the overview, the view page's order (number, title, question, figure, answer, rule, label and
      hints, entries in two measured columns), the parts by kind; every size read from `book.sizes` once. Done on
      2026-12-04: the class typesets 21 pages of the ethos-zh sample (no figures yet), the cover, the contents, the
      key, the overview, the view pages and the parts chapter as the accepted design sets them.
- [x] 3.2 The page's adaptation as designed: measure the head, the answer and each entry; take the first way that
      leaves the figure at least 280 pt; the trimmed page's hint carries the parts' chapter's page range; no
      continuation page exists; done when a test refuses a view whose content lands on two pages and the trimmed
      hint's range equals the located pages. Done on 2026-12-04: the class refuses a view the last way still
      overflows (`booklet_view_overflow`, registered in `src/refusal.json`); `tests/booklet-page.test.mjs` typesets a
      two-view work, reads the views' and parts' pages from the document, and holds that each view stands on one page,
      that every part it first shows stands on that page, and that the trimmed hint's range is the pages its parts
      stand on.
- [x] 3.3 Links and outline: contents rows, running line, cards, hint ranges, parts' names; done when a test
      walks each link's target page in the built PDF and the outline lists the same pages. Done on 2026-12-04:
      `tests/booklet-links.test.mjs` reads the built PDF's own structure — its page tree, name tree, link
      annotations and outline — beside the pages the document's labels stand on, and holds that every named
      destination lands on its label's page, every link resolves inside the book, each contents row links to the
      page its view stands on, each card for a part a view only names and each trimmed page's hint lead to the
      page that part stands on, the parts chapter names each view on its page, and the outline's item pages equal
      the bookmarked headings' pages in order. `readPdfStructure` joins `tests/fixtures/pdf.mjs`, and the work's
      staging moved to `tests/fixtures/booklet-work.mjs` for both page tests.

## 4. The figures

- [x] 4.1 The tall-frame composer joins the engine as `src/poster/compose/portrait-figure.mjs` with
      `matrix-narrow.mjs` and the layout and poster changes they need; `src/booklet/figures.mjs` reads the frame the
      page leaves, calls it, and writes each view's file with its cards; done when the composition of the two
      sample works draws every view, the landscape's plates keep their bytes, and a test refuses a view drawn as
      the matrix whose landscape plate is in tiers. Done on 2026-12-04: `portrait-figure.mjs`, `matrix-narrow.mjs`,
      `src/layout/corridors.mjs` and the layout and poster files they need (`options.mjs`, `solution.mjs`,
      `channels.mjs`, `grid.mjs`, `rows.mjs`, `matrix-draw.mjs`, `matrix.mjs`, `plates.mjs`, `figure.mjs`,
      `plate.mjs`) are ported from the prototype tree (deaf78e9) into the product; `src/booklet/figures.mjs`
      reads the frame from `book.split.space` and `book.figures.reductions`, calls the composer, and writes each
      view's SVG with its cards; a view the landscape draws in tiers is composed in rows here; `src/house.json`
      gains `book.split.space` (36), `book.figures.reductions` ([1, 1.15, 1.3, 1.5, 1.7]); every layout test
      (37/37), every figure test (36/36) and the module-boundaries gate (8/8) pass.

## 5. The delivery

- [ ] 5.1 `--media booklet` in the command line, the build's dispatch, the staged output and the manifest
      records; done when `--media booklet` writes `<model id>-booklet.pdf` alone, the default writes neither it
      nor changes any other file's digest, and the refusal codes keep their names.
- [ ] 5.2 Determinism: two builds of one model in one checkout equal byte for byte; done when a test compares
      their digests and the booklet's compile reads no environment or clock.

## 6. The samples

- [ ] 6.1 Build ETHOS zh and Film Kit zh as booklets from the census input and compare the pages with the
      accepted sample pages; each view one page, the trimmed pages' hints, the figure at its floor on dense pages;
      done when the delivered pages equal the sample's measuring columns, spread-lines and page ends within the
      samples' own limits.
- [ ] 6.2 `npm run check` green on the lane's head; done when the output reads 0 failures and the coverage floor
      holds in every dimension.

## 7. The documents

- [ ] 7.1 The product contract's Outputs section and the references (`data.md`, `command-line.md`, `compositions.md`,
      `operations.md`) name the booklet, its file and its medium; done when `node tools/docs/references.mjs
--check` and the Markdown check pass.
