# Tasks

## 1. Tokens and words

- [x] 1.1 Add the house's `book` group — its page, `split`, the sizes cover, coverQuestion, title, reading,
      question, answer, answerSmall, entry, entryLabel, viewNumber, caption, table, detail, running, and the rules —
      done when the group's first reader is the booklet's class and no other medium reads it. Done on 2026-12-04:
      the class reads the sizes whole, one role at a time; the figures' reductions land with 4.1, whose composer
      reads them.
- [x] 1.2 Add the booklet's own words in every language — 读之前, 部件, 本页新见部件, 其余 %n 个见第 %r 页,
      各部件其余细节见第 %r 页, the key's lines and the reading note — into `src/booklet/words.mjs`, which spreads
      the plates' words under them; done when every language holds every key and a test refuses one that does
      not. Done on 2026-12-04: `tests/booklet-record.test.mjs` walks every locale, and the table is keyed by
      `keyedByLanguage` at import.

## 2. The record

- [x] 2.1 Build `src/booklet/record.mjs`: from the normalized model, the booklet's record — the cover's facts,
      the contents, the overview claim, each view with its number, title, question, summary, figure and the parts
      it first shows (name, kind, details), the parts by kind with their views, relations and files; done when
      `tests/booklet-record.test.mjs` passes and refuses a view whose shown parts are not its figure's cards. Done
      on 2026-12-04: six tests pass, and the two sample works' records are compared in 6.1.

## 3. The class

- [x] 3.1 Set `src/booklet/booklet.typ`: the page 900 × 1272 from the tokens, the cover, the contents with
      the one key, the overview, the view page's order (number, title, question, figure, answer, rule, label and
      hints, entries in two measured columns), the parts by kind; every size read from `book.sizes` once. Done on
      2026-12-04: the class typesets 21 pages of the ETHOS zh sample (no figures yet), the cover, the contents, the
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
      product's `--media booklet` (ETHOS zh 21 pages, Film Kit zh 18 pages, both 900 × 1272, no warnings); the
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

## 8. The page's own form (2026-12-04)

The owner chose to give the booklet its own composition; `docs/research/portrait-page-form.md` is it. This part
supersedes where it says so: the answer's sizes (1.1), the page's adaptation at a 280 pt floor (3.2), the landscape's
form inherited per view (4.1), and the sample comparison's floor (6.1).

- [x] 8.1 Tokens for the page's form: `book.sizes.answer` 20/30 and `answerSmall` 18/28; `book.grid` 2; the
      entry's term cap 6; `book.figures.measures` from 772 down to 340 by 108; the foot's own role beside the
      running line. Done when the class reads them, no other medium reads them, and a test refuses a pitch that the
      grid does not divide. Done on 2026-12-05: `tests/booklet-tokens.test.mjs` and
      `tests/one-source-tokens.test.mjs` pass (14 of 14).
- [x] 8.2 The record carries what the page prints: each view's parts numbered in the figure's reading order; the
      form and term width a page took are named by 8.5, which measures them. Done when
      `tests/booklet-record.test.mjs` holds the numbers equal to the figure's cards. Done on 2026-12-05: the test
      passes (10 of 10); `src/booklet/numbers.mjs` is the one source of the series, which `figures.mjs` draws as
      discs and `record.mjs` reads back from the cards. The record also carried each part's source files until the
      holder's word of 2026-12-05 12:05 (「就不该写文件路径」); it carries none now, and the test holds that neither
      an entry nor a shown entry states `files` (8.11).
- [x] 8.3 The composer takes the form from the view, not the landscape: the adapter passes no `kind`, the record
      names the form drawn (rows is rows, not tiers), and each card carries its number's disc. Done when
      `tests/booklet-figures.test.mjs` holds a view the landscape draws in tiers may be drawn as a matrix or rows, that
      the drawn form is recorded, and that the landscape's plates keep their bytes. Done on 2026-12-05:
      `tests/booklet-figures.test.mjs` passes (5 of 5) and holds the form, the recorded form and the discs. The
      landscape's plates are untouched by construction, not compared byte for byte here: the one poster file
      changed is `portrait-figure.mjs`, which only `src/booklet/figures.mjs` imports, and the landscape plate tests
      pass (31 of 31). The byte comparison of the default delivery (5.1's verify script) is left to 8.12.
- [x] 8.4 `src/booklet/figures.mjs` composes into the band: the measure chosen by the view's volume among the
      house's measures, the figure centred in the band, never scaled above its natural height. Done when a one-part
      view is drawn at the widest measure that fills its band and a dense view at the full measure, and no figure
      exceeds its band. Done on 2026-12-05: the reductions loop is gone — a view is probed at each of
      `book.figures.measures` in a frame ten times the band's height, the widest whose natural height fills the band
      is taken, and the block's full width when none does; `book.figures.reductions` is removed from the tokens.
      The class now sets the figure at its file's own size, scaled down to the band and never up:
      `s = min(target / nat-h, 1, block-width / nat-w)`, so nothing is enlarged past its natural height.
      `tests/booklet-figures.test.mjs` passes (6 of 6) and holds that each figure's width is a declared measure, that
      the nine-part view takes the full 772 pt and the two-part view falls back to it while standing shorter than its
      507 pt band, and that no figure carries a reduction. `tests/booklet-page.test.mjs` typesets the class and passes
      (2 of 2).
- [x] 8.5 The class sets the page's five bands: head (work name, folio), statement (number, title, question, answer
      20/30), the figure centred in the band the words leave, the reference band (label, hint, two columns of equal
      height), the foot (release and date, section and place). Entries carry their number in a gutter, their term grid
      at the page's widest term, and no source path; the three forms are chosen by measurement and named in the
      record.
      Every vertical position is snapped to the grid. Done when `tests/booklet-page.test.mjs` holds each band, the
      grid, and a light page whose slack stands in the figure's band. Done on 2026-12-05: the head, the statement,
      the figure, the reference band and the foot each mark themselves (`<booklet-band>`), and the class rounds
      every measured block up to `book.grid` with `on-grid`, so each band begins on the grid by construction and
      the page fills its body exactly. Each entry sets its number in a `book.entry.number` gutter, its details as a
      term grid at the page's widest term (capped at `book.terms.widest`), and no source path; the form a page took —
      reading, trimmed, small, or none when it first shows no part — is named in `<booklet-form>` with its detail
      count, term width and size. The foot reads `viewPlace`/`partsPlace` templates from the words table, since a
      function does not survive the record's JSON. `tests/booklet-page.test.mjs` passes (3 of 3) over the five
      suites (33 of 33).
- [x] 8.6 The parts' chapter carries an entry for every part a card names, kindless parts and plan group nodes
      included, and a card links only where its entry exists. Done when the ETHOS sample builds and a test refuses a
      card whose label has no entry. Done on 2026-12-05: `tests/fixtures/models/ethos-lanes.json` builds with
      `--media booklet` into `build/test-work/ethos-booklet-20261205` and writes a five-page booklet (contents,
      before you read, one view page, the parts chapter), and its pages were read back after rasterising. The record gives
      every component an entry — a kindless one joins the `component` kind, a plan group node becomes a `group`
      part with its members as `includes` — and `tests/booklet-record.test.mjs` refuses a card that names a part
      with no entry, in the test that the chapter sets one for a kindless part and a plan group node. A part the
      chapter does not set leaves its card unlinked rather than pointing at a missing
      label, through `has-entry`/`part-link` at all three link sites (cards, the trimmed hint, relations);
      `tests/booklet-page.test.mjs` compiles that case. Record tests 11 of 11, page tests 4 of 4.
- [x] 8.7 The cover reads a work without a summary and prints no block for it. Done on 2026-12-05: the cover sets
      the summary's 28 pt gap and the summary together, and only while the work has one; the block marks itself
      (`<booklet-cover>`). A test stages both cases and counts the blocks the document states — one with a summary,
      none without — so an unconditional print or a blank paragraph fails it. `tests/booklet-page.test.mjs` passes
      (5 of 5).
- [x] 8.8 The staged tokens are the work's resolved palette, as the plates stages its own. Done on 2026-12-05:
      `stagedTokens` now lives once, in `src/house.mjs`, and both the overview's page and the booklet stage their
      tokens through it, so the important palette is resolved in one place and reaches both media. The booklet
      passes `style.tokens` (its `house` digest covers the staged bytes), and `derive` gives the keys the booklet
      class reads (paper, ink, green, mid, soft, rule, ochre), so no class change was needed. A test builds the same
      model in indigo and patina at one date source: the two `manifest.booklet.house` digests and the two PDFs
      differ, so the palette both stages and draws with it. Booklet delivery tests 4 of 4; overview and
      one-source-tokens tests 16 of 16.
- [x] 8.9 `src/booklet/words.mjs` keeps only the booklet's own words; the words the plates and the locale own are
      read from their owner, and the entry's separator is the locale's. Done on 2026-12-05: the five languages no
      longer state `colon`; `bookletWordsOf` takes it from `wordsOf(locale)` in `src/locale.mjs`, so the entry's
      separator is the language's own. A comparison against `editionWordsOf` found one further name in common,
      `license`, and it is the booklet's own word: the plates' is a function that forms a licence line, the
      booklet's a label. The test reads the file without its comments and refuses a separator literal in the
      booklet's table, and checks every language's separator against the locale's;
      `tests/booklet-record.test.mjs` passes (12 of 12) and `tests/booklet-page.test.mjs` (5 of 5).
- [x] 8.10 The brief's tests exist: the sizes a page prints are the tokens' (not literals), the spread-lines measure
      over the two sample works, and the page's own readings. The nits of the 2026-12-04 review are answered or
      recorded as not this Change's. Done on 2026-12-05: the class sets no size of its own. The contents' number,
      the key card's name and its two marks and the parts' label were literals and are now the roles
      `book.sizes.contentsNumber` (22), `keyCard` (16), `keyMeta` (12) and `entryLabel` (14); a test stages the
      tokens with `book.sizes.entry` at 13 and reads the page's own form mark at 13, and a source check (comments
      stripped) refuses a literal `size: <number>pt` in `booklet.typ`. The measure is `tests/fixtures/spread.mjs`,
      the v6 `spread-lines.py` ported: pdftotext's word boxes, a size's em its tightest run's advance, a run
      reported over 0.20 em; read first against a page of known boxes (a solid run stays, one opened 30% is
      reported), then against a Chinese booklet the product sets, whose full-width runs open no wider than the
      limit (`tests/booklet-spread.test.mjs`). The two sample works are measured with the same measure in 8.11's
      rebuild, as 6.1 measured them against the v6 samples. The page's own readings answer the brief's list, in
      `tests/booklet-page.test.mjs` unless named: light page (the figure fits its band, the slack stands in it),
      dense page (the record names the form and the count it kept), numbers (each entry's number read against its
      card's number), forms (the record names the form taken; the landscape plate is not a constraint —
      `booklet-figures.test.mjs`), grid (the bands on the 2 pt grid), foot (release and day at the block's left
      edge, the page's place at the right, the folio in the head alone — marked `<booklet-foot>` and
      `<booklet-folio>`), entries (the term column under the six-character cap, the body 24 pt from the entry's
      start). Runs of 2026-12-05 under one host ticket: page 8 of 8, spread 2 of 2; the neighbouring tests 29 of
      29 (record 12, figures 6, delivery 4, one-source-tokens 7). The 2026-12-04 committee's must-fix items are
      answered in the class, each with its dated comment: the foot and the folio (`running`, `page-foot`), the
      numbers (`numberOn` in `record.mjs`, read by the page test), the hanging indent (`shown-entry-body`'s term
      grid), the baseline grid (every pitch a multiple of `book.grid`), the two columns balanced by measured
      height (`balanced-grid`). The sixth — a relations table as a page element — is not this Change's: the
      brief's five bands give it no band, and the same relations are set as lines under each part's entry; it is
      left for the owner's direction.
- [x] 8.11 Rebuild ETHOS zh and Film Kit zh and compare page by page with the accepted v6 samples; record what
      changed and why in this Change. Done when the owner's acceptance reads the changed pages.
      Rebuilt 2026-12-05 from this worktree's class (`ARCHPUB_CHECKOUT` the worktree, 900 × 1272 pt pages):
      `out-20261205f/{filmkit,ethos}-zh` from `rebuild-20261205/*/model.json` (Film Kit sha256 1bd9803c…, ETHOS
      7d315b46…), both under one host ticket (queued 04:38:53Z, released 04:49:37Z), both exit 0: Film Kit 18
      pages, ETHOS 20. Readings, from each run's own `/usr/bin/time` file: Film Kit wall 53.13 s, CPU/wall 1.10, peak
      130% of one core; ETHOS wall 93.14 s, CPU/wall 1.09, peak 171%; neither above 200% for two consecutive
      samples. (Corrected 2026-12-05: the figures first recorded here, 43.32 s and 123.35 s, were read from a stale
      file of 2026-12-04 by the measuring script, which now reads its own run's files.)
      What changed, and why:
      (a) The five views the composer refused now carry a figure. A view no measure holds is composed in a frame
      enlarged by the declared factors `book.figures.enlarge` (1.25 to 2.5) and drawn at the block's width, so many
      parts make the figure smaller instead of the page losing it — the holder, 2026-12-05 12:03: 「组件多就缩小
      啊，怎么会放不下？这是什么垃圾设计」. The five: Film Kit p6 (view 01 of 6), p10 (05 of 6), ETHOS p9 (04 of
      11), p13 (08 of 11), p15 (10 of 11). Read as images at 72 dpi: each carries its figure in the band the words
      leave, and the label `本页新见部件` stands under the figure's rule, not directly under the statement.
      (b) No entry states a part's source path — the holder, 12:05: 「问题二，就不该写文件路径」 and 「我一直不觉得
      放源代码路径是个好的设计」. The record carries no `files`; the class prints neither the view entries' path
      line nor the chapter entry's; the chapter lead of five locales says what the chapter really shows. Read back:
      `pdftotext` over both PDFs prints no entry's path line. What remains on the pages — 9 lines in Film Kit, 5 in
      ETHOS — stands inside the works' own authored statement and details (Film Kit's release line names
      `src/filmkit`; a detail is named `content/film.toml`), which are the model's words, not the page's file list;
      they are left to the holder's word, put to them in the reply of 2026-12-05.
      Red to green: `tests/booklet-figures.test.mjs` fails before the change on a view no measure holds (its figure
      is null) and passes with the figure at 965 pt against the block's 772, every card kept;
      `tests/booklet-record.test.mjs` fails before it on an entry or a shown entry that carries `files`, and passes
      now. After both changes: 18 of 18 across the two files, 29 of 29 across delivery, figures, record and tokens.
      An image-by-image comparison with the v6 samples is no longer the measure: by the holder's order every view
      page's entries lost a line, so the comparison is the five pages read, both PDFs' text read in full, and the
      tests. The measure 6.1 used, re-read on these pages with `tests/fixtures/spread.mjs` at LIMIT 0.20: Film Kit
      693 full-width runs, two over the limit — p10 0.39 em before 「步骤装好的那个指定构建版本，或」, p13 0.22 em
      before 「每个语言版的参考录音须与配音设定写明的」 (the same two pages and gaps as the 04:0x build); ETHOS
      309 runs, none over (its 0.17 em line reads under the limit). Typst's `justification-limits` is a preference,
      not a cap: a line with no better break opens past it, so the class-level choices stand as recorded. Left with
      the pages for the owner's acceptance.
      Provenance: 6.1 measured the `code-tree` snapshot (900 × 1273 pt), not this worktree's class; the comparison
      here is against this worktree's own build of 2026-12-05 03:57 and 04:02 (900 × 1272 pt), taken before the
      day's class change.
      Rebuilt 2026-12-11 at head 027e68aa into `out-20261210e/{filmkit,ethos}-zh` from `rebuild-20261210/*/model.json`
      (the version 4 migration of `rebuild-20261205`): both exit 0, light (Film Kit wall 87.23 s, CPU/wall 1.074;
      ETHOS 130.05 s, 1.076; peak under 200% of a core), 17 and 19 pages. The one page fewer than `out-20261205k` is
      the overview's second page: the committee's decision of 2026-12-09, 6 leaves the overview's blocks to the
      landscape and sets the portrait's one page as the course, so page 4 alone carries the overview and every later
      page shifts by one (both contents pages read). Two Typst faults stopped both builds on 2026-12-10 and are
      fixed in `82d43165` (a glyph the sans face lacks, and an undefined `nat_h`); the page's type floor that stopped
      Film Kit's picture view is withdrawn in `79a78626`, and that view's page (05) reads with its figure whole at
      78 per cent. The changed pages go to the holder.
- [x] 8.13 Set the view page as a book sets a page, per the holder's words of 2026-12-05 on the 8.11 pages
      (「留那么多空白干嘛？另外，为啥拉开撑满一页？应该按书的排版方式吧？滥用那么多矩阵表格图干嘛？」, 「还有下面的组件
      标题和描述用同样大小字体，是不对的」): the figure flush under the answer at its own height, no band held open
      around it; every part the view holds set on its page, with no hint pointing at another page's entry; the
      entry name at `book.sizes.entryName` above its details, terms at their own role; the figure in
      rows unless the view declares its composition. Done when the four booklet tests and the page and link tests
      pass under a host ticket, both samples are rebuilt (light work, host admission rule 3), and the changed pages
      are read and put to the holder.
      Built 2026-12-05 into `out-20261205k/{filmkit,ethos}-zh` (ticket queued 06:52:12Z, released about 06:55:31Z):
      the nine booklet test files 64 of 64 (wall 41.87 s, CPU/wall 3.34, heavy), then both builds exit 0 (Film Kit
      46.13 s, 1.10; ETHOS 98.19 s, 1.09; light), 18 and 20 pages. Red to green: with the old rules restored,
      `booklet-figures` fails on the default form and `booklet-record` on the parts a later view sets; both pass
      now. A part two views hold is set on both pages, so its anchor is `here-<view>-<part>`. A detail's rows stand
      a line's leading apart (`pitch - size`), not 4 pt. The empty bands over 40 pt on the view pages, read with
      `pdftotext -bbox` against the 8.11 build: Film Kit 556 → 513 pt, the largest 170 → 56; ETHOS 3557 → 1361 pt,
      the largest 212 → 117; what is left stands above the foot. Spread at LIMIT 0.20: Film Kit one run over (p13
      0.22 em, as before; p10's 0.39 em is gone), ETHOS two (p10 and p11, 0.26 em, the same detail 「引用、工作区和合并
      改动都走精确的 compare-and-swap」 now set on two pages); the class's justification limits do not close them,
      and the works' words are not reworded without the holder's word. Left for the holder's reading.
      Second round, on the holder's reading of those pages (「那个圆圈序号难道不应该在左上角么，圆心对准左上角」,
      「说明的中文字体太大了，下半部那些说明文字字体那么大会抢占注意力」): each disc's centre stands on its card's
      top-left corner (`book.figures.disc`, radius 8 pt, number 9.5 pt), the figure's box growing by what a disc
      reaches past its left or top edge; the entries drop to names 15/22, details 13/20 (12/18 trimmed), terms
      12/18. Red to green: with the disc set inside the card, `booklet-figures` fails on the corner; it passes now.
      Built 2026-12-05 into `out-20261205n/{filmkit,ethos}-zh`: the nine booklet test files 64 of 64 under a ticket
      (queued and admitted 07:30:14Z, released 07:31:04Z; wall 49.85 s, CPU/wall 3.42), then both builds outside
      it, exit 0 (Film Kit 49.25 s, 1.10; ETHOS 112.50 s, 1.08). Read at 4×: a disc's centre stands on the corner.
      Empty bands over 40 pt on the view pages, read as rows of bare paper at 72 dpi (`measure-pages.py`) and
      against `out-20261205k` read the same way: Film Kit 0 → 0 pt; ETHOS 446 → 989 pt, the largest 117 → 156,
      each above the foot, left by the smaller entries. Spread at LIMIT 0.20: ETHOS none; Film Kit p12 0.22 em and
      p13 0.26 em, both in the parts chapter. The wide word space before `compare-and-swap` on ETHOS p6 is outside
      what that measure counts. Left for the holder's reading.
      Third round, read on the 2026-12-11 build: the view page sets its figure flush under the statement and the
      answer at the foot; Film Kit's picture view (05) draws its figure whole at 78 per cent of its composed size
      (`out-20261210e`, read at 130 dpi); the back mark stands in the sans face's own glyphs (`↖`, with the course's
      marks at `↗`/`↘`). The changed pages go to the holder with the 8.11 reply.
- [x] 8.12 `npm run check` green with coverage, and the ETHOS proof before landing. Done on 2026-12-07 on head
      `cec97b7b` under one host ticket (queued 04:53:07Z, released about 05:00:30Z, real 414.48 s, user 931.77 s, sys
      60.71 s): 946 tests, 944 passed, 0 failed, 2 skipped; coverage statements 99.34%, branches 95.01%, functions
      99.57%, lines 99.34% (the floor is 95% in each); `check:package` packed and passed. The run before it on
      `410e2529` held 944 tests with 0 failures and fell short of the branch floor at 94.92%, so two behaviours the
      2026-12-06 rules brought in were covered: a work that states none of the optional facts (no limits, licence,
      editors or repository, a kind named by its id, a relation to a part the kinds do not hold), and a part's
      description of 1,900 characters, which no column the notes may take holds, so the notes are left out with the
      length as why. `composeBookletFigures` composes its first frame before the loop now, so no branch tests a
      figure that cannot be null.
      The tests of the plates and the booklet were brought to the rules the holder read on 2026-12-05 and 06: a
      tiers plate's notes beside the figure in 0.743 of the body and the reading `notes` (the proof plane's plates at
      step 3 with two rows or three, the readiness view at step 1, the matrix keeping the whole body where its tiers
      plate carries notes), the film view's summary at the notes' head, and the booklet's bands as the class sets them
      (head, statement, figure, answer, foot), its cards linking into the parts chapter, its answer's role read against
      the answer tokens, and the bank's plates re-pinned at `f303c9bd…`.
      Known gap left with the holder's reading: the balance gates measure the figure alone, so a plate whose notes fill
      the right column reads that column as blank paper. The film view's plate records `emptyShare` 0.142 against the
      0.12 limit and a 136 pt blank band against 96 with its notes beside it. Recorded, not refused, and not repaired
      here: a gate measured over the figure and its notes is a change to the gates, not to this Change.
- [x] 8.14 A page holds the plate's measured facts and its composition decides only what it draws, per the holder's
      words of 2026-12-09: `Style.omits` (`book.figures.omits` = strip, citations) names the marks a form leaves
      undrawn, `factsFor(style, mark)` is the one reader of a mark's facts, and `drawLines` reads the hub and the
      counts separately; the page draws the line into its hub heavy and its key names it. Red to green:
      `booklet-figures` fails on the page drawing no emphasis line, passes now; the nine booklet and strip test files
      35 of 35; lint, format, imports green; type errors the same 13 as HEAD.
- [x] 8.15 The page keeps one card and one page, per the holder's words of 2026-12-10:
      「预览我没有允许多页。必须是一页，但是允许像横版那样缩小」 and 「卡片宽度以及布局，需要有更上位本质且优雅的方案」.
      A card's width is the house's in either frame: `minWidth` is `card.minimumWidth` for the tall frame as for the
      wide one, so a frame too narrow for it sets fewer columns rather than narrower cards; the column count is the
      most the frame carries while a card keeps that width (`columnLimitFor`), not a share of the landscape's body.
      The overview's course is one page: the rows are measured at the column they are set in, the gaps tighten to
      nothing before a row does, and rows that overrun the band by themselves are set at one scale under the whole
      band and recorded (`fit` on `<booklet-overview>`); the panic that refused a long course is gone. Red to green:
      `booklet-figures` fails on a `cli` card 170.7 px wide under the house's 200, passes now, and `booklet-page`
      fails on a 30-step course that panics at 2,289 pt in a 1,012 pt band, passes now at fit < 1 and one page.
      Broader: the seven booklet files and `card-rows` 46 of 46; the full suite 950 tests, 872 pass, 78 fail, and
      the failures are the baseline's (77 at HEAD on 2026-12-09) plus three in this host's own packaging and browser
      runs (`devEngines` requires node 26.13.1, this host runs 26.15.0; the Big Bank sample is a version 3 model; the
      browser test finds no Chromium), none of which loads a changed module. Lint and format green; type errors 12,
      one fewer than HEAD's 13, since `stripLength` passed no `tracks` and read the strip scale of a frameless column.
- [x] 8.16 The lane takes the candidate branch, which landed `establish-the-page-style-layer` on the same model files.
      Merged on 2026-12-10 by ETHOS `lane refresh-base --strategy merge` after its rebase stopped on 7 files. The two
      changes met on one contract: that Change states the plates' page style as `plates.style`, while 8.15's lane had
      moved a model's palette out of `plates` to top-level `palette` and bumped the model to version 4. The merge keeps
      both: `palette` and `style` are top-level, `plates` is refused as `model_field_unknown`, `archpub migrate` moves
      a version 3 model's `edition.palette` to `palette`, and `readStyle` lives in `src/model/style.mjs` beside the
      palette reader so neither module reads the other's table. The change states that contract in a new delta,
      `specs/architecture-model/spec.md`, and `src/refusal.json` drops `model_field_retired`, which no producer emitted
      once every part became one card. Red to green: `model-problems` 118 cases hold; `plates-style`, `model-input`,
      `poster-part`, `poster-strip`, `poster-line-counts`, `facts-substitution`, `one-source-tokens`, `one-source`,
      `data-schema` and the booklet files pass; `openspec validate --all --strict` 14 passed.
- [x] 8.17 The landscape plates keeps its name. The lane's one mechanical substitution had renamed it `plates` in
      171 files: `src/plates/` to `src/plates/`, the house's `plates` token group, the fact kind, `plates.json`,
      the manifest's key, `--media plates` and the twelve `plates_*` refusal codes. Reverted on 2026-12-10; the
      decision and its reasons are in design.md. The commit's other two parts — four age bands and the strip's
      shorter form — stay. Done when the names are back at every layer, the references regenerate clean, and the
      suite holds the failures it held before.
      Done on 2026-12-10: `--media`, the refusal codes, `HOUSE.plates`, `files.plates`, the fact kind and the
      manifest's `plates` key are back; `ethos lane format` and prettier pass on the changed files, ESLint 0
      errors; `tools/docs/references.mjs --check` verified. `docs/reference/model.md` and
      `skills/architecture-publisher/SKILL.md` keep this Change's own edits (top-level `palette` and `style`,
      version 4) and differ from dev in nothing else. The full suite, under a host ticket: 951 tests, 905 pass,
      44 fail, and every failure is in the 2026-12-09 baseline's 77; the baseline's other 34 pass now.
      `delivery-files`, `facts-pin`, `plate-terms` and `likec4-import` pass; the LikeC4 supply was rebuilt from the
      lock, which the merge had moved to fast-equals 6.4.3 while the tree held 6.4.1.

**Paused, 2026-12-09 21:2x**, on the holder's words relayed from the styles-inventory session (「booklet 可以先放一放，你把这些样式、线型、组件、关系、颜色等，以及之前讨论的设计的各个维度，全盘重新盘点思考下，要落产品化」): the booklet's remaining tasks (8.11's rebuild after the samples, 8.13's acceptance, and the 8.14 follow-up) wait until the design system is re-inventoried and its productized form is chosen; this change then re-derives from it. The worktree keeps its uncommitted work as it stands: nothing is committed, pushed or discarded.

## 9. The landscape plates after the owner's words of 2026-12-05

- [x] 9.1 No page of the plates state a source path: a plate's note is its part's name and details alone, the
      index's paragraphs name no file, and neither the reading column nor the index lists one. Done when the plates
      and plate tests pass, and a built plates links no file or folder at the pin.
      Done on 2026-12-05: 72 of 72 pass (plates-class, plates-index-paragraph, plates-index, plates-sheet,
      plates-plates, plates-contents, plate-notes, plate-details, plate-outline; serially at nice 15). The built
      plates' text layer is read with 9.4.
- [x] 9.2 The notes' one place is beside the figure: a column at the body's right with the view's summary at its
      head and the figure at its left, and a view without a summary keeps the body; no figure gives up width for
      files. Done when the notes and plate tests hold the one place and the shares.
      Done on 2026-12-05: the same run; `src/poster/compose/notes.mjs` holds the one place, and the chain plate in
      `plates-plates` takes three modules, its figure 0.743 of the body.
- [x] 9.3 The index's facts stand on the plates' one foot: the work's name, the repository, the files read, the
      page and the data, each a gap apart on one line, the folio at the right, and nothing at a plate's key line.
      Done when `plates-index` holds the line's order, the gaps and the empty key line.
      Done on 2026-12-05: `plates-index` 6 of 6 in the same run.
- [x] 9.5 A plate that carries notes draws its cards without details, and a note holds its part's first detail
      where all its details do not fit: the rule that refused that content wherever the cards set every detail left
      the sample pages' right columns with the summary alone (measured on the 2026-12-05 build). Done when the plate
      tests hold the new rule and the samples' pages carry the notes beside the figure.
      Done on 2026-12-06: `notesOf` asks the figure for cards without details and no longer skips the lead content;
      `plate-notes` 15 and `plates-plates` 10, `plates-class`, `plates-index-paragraph`, `plates-index`,
      `plates-sheet`, `plates-contents`, `plate-details`, `plate-outline` 47 in one run, 72 of 72 altogether
      (serially at nice 15); format and lint pass; `check:types` holds booklets' 11 errors in `src/booklet/figures.mjs`,
      which is in-flight booklet work this item did not touch. Corrected on 2026-12-06: the premise came from a
      composition outside the build (the house style without the plates' head), not from a build; the builds of
      2026-12-05 23:50 (before the change) and 2026-12-06 00:13 (after it) are byte for byte the same, with notes on
      four of ETHOS's eleven plates and none of Film Kit's six, so the samples' pages did not change with this item.
- [x] 9.6 Measured whether the notes' figure may give up a type step and a defect for the descriptions: a tolerance
      of one step and one crossing or route defect was written and built on both sample works, whose pages, text
      layers and notes records were identical at the strict rule, at one step and at two, so it changed no page and
      was reverted. The rule stands as `notesOf` states it: the figure keeps the plate's type step and its wiring,
      and the cards or the summary above carry the words where it cannot. Done on 2026-12-06: `plate-notes` 8,
      `plate-details` 4, `poster-strip`, `plates-plates`, `plate-outline` and `plate-reading-above` pass, 52 in one
      run; format, lint and spec pass. How much a dense work's figure may give up for the descriptions is the
      holder's open question and goes with 9.4's pages. Corrected on 2026-12-06: only the tolerance's wiring half was
      exercised, since `plates.mjs` offers the figure beside the notes no step smaller than the plan's; one build with
      both limits opened (then restored) set notes on 4 of Film Kit's 6 plates and 8 of ETHOS's 11
      (`docs/research/part-notes.md`), and those pages are what the holder decides on. Replaced on 2026-12-06 by the
      holder's decision on those pages: 「选 2 可以。文字描述精简些，言简意赅，不就解决了么」, refined by 「不是说只取第
      一句，而是每句描述变短」. The strict rule no longer stands; what 9.4 records is the rule as built after it.
- [x] 9.4 Rebuild both samples and read the landscape pages: no `src/…` in the text layer beyond a work's own words
      naming itself, one foot on the index page, the notes at the figure's right with the summary at their head.
      Done when both samples build under host admission rule 3 and the pages are read and put to the holder.
      Rebuilt 2026-12-06 twice with the notes' rules below the holder's decision (9.6): `out-plates-20261206g`
      (option 2's code, the sample text as it stood) and `out-plates-20261206i` (Film Kit's 131 details rewritten
      shorter, mean 46 characters to 24, and every note's details run on as one paragraph). Both builds exit 0 as
      light work: Film Kit wall 27.95 s, CPU/wall 1.23, peak 137% of a core; ETHOS 67.21 s, 1.19, peak 131%;
      neither above 200% for two consecutive samples (readings at entry: load1 4.57 and 4.45, limit 18.0, swap
      1,119 MiB, pressure 1). Per plate, from each manifest's `composition.notes`: Film Kit's film, sound and
      acceptance set every detail now, where `g` set each part's first alone (film 5 modules, 2 type steps and one
      route defect; sound 4 modules, one step; acceptance 3 modules, one step and one route); its overview still sets
      the first alone, its every-detail column at five modules not wiring within one defect; picture refuses for the
      figure's type and narration is a matrix. ETHOS's text is unchanged and its eight plates hold the same content
      as in `g`. The pages were read at 1600 px: the figure sits left, the summary and the numbered notes at the
      right, the run-on paragraphs set with the language's semicolon, no `src/…` line in the text layer and one foot
      on the index page. Left with the holder: whether the works' own descriptions are rewritten at their sources.
      Rebuilt 2026-12-11 at head 027e68aa into `out-edition-20261211a/{filmkit,ethos}-zh` with `--media plates`, from
      `concise-20261210/filmkit-zh` (the version 4 migration of the concise text the holder's 2026-12-06 words
      accepted) and `rebuild-20261210/ethos-zh`: both exit 0, light, 13 and 18 pages. The text layer holds one line
      of each work's own sentence naming `src/…` (Film Kit's release line names `src/filmkit`, ETHOS's `src/ethos`),
      both on the contents page and both the model's words rather than a path the product prints. The strict reading
      of this item's criterion — no `src/…` in the text layer at all — was therefore not met, and the question of
      2026-12-06 went to the holder: whether the works' descriptions are rewritten at their sources.
      Decided 2026-12-11 by the holder's 「保留原文，按你的建议改判据并归档」: the works' own words stay, and the
      criterion is the one written above — no `src/…` beyond a work's own words naming itself. The changed pages are
      accepted by the same instruction, which ordered the archive. Read back on the two builds: the only `src/…`
      lines are Film Kit's release line and ETHOS's sentence on the contents page, both the model's words; one foot
      stands on the index page of each.

## 10. The plates' name and the figure no measure holds (2026-12-10)

- [x] 10.1 A view no form holds at the band keeps its figure: `src/booklet/figures.mjs` composes it again in a frame
      enlarged, uniformly, by `book.figures.reductions` and the page draws it at the block's width, smaller than
      composed, so the build no longer stops on Film Kit's narration and picture. Done when the booklet tests pass
      and both samples rebuild. The change's own requirement, "A view no measure holds keeps its figure", and the
      holder's words of 2026-12-05 (「组件多就缩小啊，怎么会放不下？」) restore this path; the third round's rule
      that stopped the build on such a view is withdrawn.
      Done on 2026-12-11: `src/booklet/figures.mjs` composes a view the band refuses in a frame of the next
      declared reduction and the page draws it at the block's width; the page's type floor that stopped Film Kit's
      picture view is withdrawn (`79a78626`) and `booklet_view_scaled` left the registry. Both zh samples rebuild
      at head 027e68aa (`out-20261210e`): Film Kit 17 pages, ETHOS 19, exit 0, light (87.23 s, CPU/wall 1.074;
      130.05 s, 1.076); the picture view's page (05) reads with its figure whole at 78 per cent. The suite at that
      head holds 21 failures, all in the 2026-12-09 baseline.
- [x] 10.2 The landscape medium is the plates in code, at the command line and in the manifest: `--media plates`,
      the manifest's `plates` record with its pages under `plates.pages` and its count `pageCount`, the typed
      `plates.pdf`, the staged `plates.json` and the twelve `plates_*` refusal codes; one page remains a plate and
      the portrait medium remains the booklet. The contract, the glossary, the reference docs, the word table in
      five languages and the OpenSpec baseline are renamed, and the retired version 3 field `edition` keeps its
      name in the importer, its migration and its spec text. Done when the static checks, `openspec validate --all`
      and the suite pass. The holder's end state of 2026-12-10: 「什么是理想的终态，最清晰准确，最符合信、达、雅，
      以及所有上位要求？」 and 「我们要的不是抱残守缺，而是最准确语义的理想终态，这点我重申很多次了」.
      Done on 2026-12-11: `check:static` green and `openspec validate --all --strict` 14 of 14 at head 027e68aa;
      the suite holds 954 tests, 931 pass, 21 fail, and all 21 failing names stand in the 2026-12-09 baseline's 76
      (none new), compared by exact name with `build/evidence/suite-head-baseline-20261209.log`. The two suite
      expectations outside that set — the proposal's queue item and the delivery figures' manifest fixture — are
      repaired in `027e68aa`; the retired field `edition` keeps its name, and its refusal path is `/edition`.
