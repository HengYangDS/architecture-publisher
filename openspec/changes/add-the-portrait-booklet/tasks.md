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
      view's SVG with its cards; a view the landscape draws in tiers is composed in rows here (ASKS 143, 146);
      `src/house.json` gains `book.split.space` (36) and `book.figures.reductions` ([1, 1.15, 1.3, 1.5, 1.7]);
      `tests/booklet-figures.test.mjs` holds that a tiers view is drawn in rows not as a matrix, that a matrix
      view is drawn as one, and that each figure fills the frame at its reduction with a card for every part.

## 5. The delivery

- [x] 5.1 `--media booklet` in the command line, the build's dispatch, the staged output and the manifest
      records; done when `--media booklet` writes `<model id>-booklet.pdf` alone, the default writes neither it
      nor changes any other file's digest, and the refusal codes keep their names. Done on 2026-12-04: the aigw
      smoke build writes `aigw-client-projection-booklet.pdf` alone (7 pages, recorded under `booklet` in the
      manifest with `media: ["booklet"]`); a default build writes no booklet and its 14 other files' digests are
      identical to the pre-change source's build of the same model under one `SOURCE_DATE_EPOCH`
      (`build/runtime/work/booklet-default-bytes/verify.mjs`); `tests/booklet-delivery.test.mjs` holds both
      deliveries, `tests/cli-commands.test.mjs` refuses `--media booklet,video` as `build_media_invalid`, and
      the refusal registry, one-source, module-boundaries, delivery-files, booklet-record, booklet-page,
      booklet-links and booklet-figures gates all pass. The record joins a detail's list of values with the
      locale's separator, the class's figure carries alt text (PDF/UA-1) and the running line's name is text,
      not a link (PDF/UA-1 forbids links in artifacts); the booklet's pages are counted through the shared end
      label the class now sets.
- [x] 5.2 Determinism: two builds of one model in one checkout equal byte for byte; done when a test compares
      their digests and the booklet's compile reads no environment or clock. Done on 2026-12-04: the third test
      in `tests/booklet-delivery.test.mjs` builds the aigw model twice with `--media booklet` under one
      `SOURCE_DATE_EPOCH`, the second in `Pacific/Auckland`, and asserts the PDF bytes and the manifest bytes are
      equal. The class passes `--creation-timestamp` from the build's planned time, reads no wall clock and no
      `TZ`, so both builds are identical.

## 6. The samples

- [x] 6.1 Build ETHOS zh and Film Kit zh as booklets from the census input and compare the pages with the
      accepted sample pages; each view one page, the trimmed pages' hints, the figure at its floor on dense pages;
      done when the delivered pages equal the sample's measuring columns, spread-lines and page ends within the
      samples' own limits. Done on 2026-12-04: both booklets built from the census input's models through the
      product's `--media booklet` (ETHOS zh 21 pages, Film Kit zh 18 pages, both 900 × 1273, no warnings); the
      accepted v6 samples' own measures — page-ends per page, spread-lines at 0.20 em, and the word stream in
      column order — are equal page for page, the only word differences being this Change's own: the key's line
      no longer names the removed running-line link and `↳` is `↘` (Source Sans 3 keeps the glyph). Film Kit zh
      is built from the census input's copy of the model (f9ab7e84, 66948 bytes; the committed publications copy
      still reads a94c1eed and its wording opens one line past the limit), so the sample it answers is the one
      the owner accepted. The end label, first written as a literal `[]` on the last page, is fixed
      (`#[#metadata(none) #label(...)]`).
- [x] 6.2 `npm run check` green on the lane's head; done when the output reads 0 failures and the coverage floor
      holds in every dimension. Done on 2026-12-04: head `30ac20d`, 929 tests with 0 failures; coverage
      statements 99.34%, branches 95.02%, functions 99.57%, lines 99.34%; `check:package` packed and passed.
      The runs before it (`bdaaf116`, `52f278ed`, `b0b7bd09`) stopped on their own failures and the last two
      raised the branch floor with the tests they named (the overview's statement, a station's own label, a
      view no reduction holds, a line naming an unlisted stop); their logs stay in `build/runtime/work/`.

## 7. The documents

- [x] 7.1 The product contract's Outputs section and the references (`data.md`, `command-line.md`, `compositions.md`,
      `operations.md`) name the booklet, its file and its medium; done when `node tools/docs/references.mjs
--check` and the Markdown check pass.
      Done on 2026-12-04: the contract's Outputs names `<model id>-booklet.pdf` and `--media booklet`;
      `operations.md` states the medium in its `--media` entry, the delivery table's generated row and the manifest's
      prose; `command-line.md`'s progress list names typesetting the booklet; `compositions.md` gains "The booklet's
      figures" from the adapter's own rules; `references.mjs --write` regenerates `operations.md` and `refusals.md`
      from the changed `delivery.json` and `refusal.json`; `references.mjs --check` passes, and Prettier and
      markdownlint hold the changed documents.
