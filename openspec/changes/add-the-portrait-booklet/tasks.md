# Tasks

## 1. Tokens and words

- [ ] 1.1 Add the booklet's sizes to the house's `book.sizes` — cover, coverQuestion, title, question, answer,
      answerSmall, entry, entryLabel, viewNumber, caption, table, detail, running — and to the `book` unit's
      table; done when the edition and the page build byte for byte as before and the table states each size once.
- [ ] 1.2 Add the booklet's own words to the words table in every locale — 架构图册, 目录, 读之前, 总览, 部件,
      本页新见部件, 其余 %n 个见第 %r 页, 各部件其余细节见第 %r 页, the key's lines and the reading note — done
      when a zh-CN and an en table each hold every key and a test refuses a locale missing one.

## 2. The record

- [ ] 2.1 Build `src/booklet/record.mjs`: from the normalized model, the booklet's record — the cover's facts,
      the contents, the overview claim, each view with its number, title, question, summary, figure and the parts
      it first shows (name, kind, details), the parts by kind with their views, relations and files; done when
      `tests/booklet-record.test.mjs` passes on the two sample works and refuses a view whose shown parts are not
      its figure's cards.

## 3. The class

- [ ] 3.1 Set `renderers/house/booklet.typ`: the page 900 × 1273 from the tokens, the cover, the contents with
      the one key, the overview, the view page's order (number, title, question, figure, answer, rule, label and
      hints, entries in two measured columns), the parts by kind; every size read from `book.sizes` once.
- [ ] 3.2 The page's adaptation as designed: measure the head, the answer and each entry; take the first way that
      leaves the figure at least 280 pt; the trimmed page's hint carries the parts' chapter's page range; no
      continuation page exists; done when a test refuses a view whose content lands on two pages and the trimmed
      hint's range equals the located pages.
- [ ] 3.3 Links and outline: contents rows, running line, cards, hint ranges, parts' names; done when a test
      walks each link's target page in the built PDF and the outline lists the same pages.

## 4. The figures

- [ ] 4.1 `src/booklet/figures.mjs`: compose each view's figure for the frame the page leaves, three cards a row
      at most, lanes at the sides, the landscape's own choice of form, and write its PNG and card boxes; done when
      the composition of the two sample works draws every view, and a test refuses a view drawn as the matrix
      whose landscape plate is in tiers.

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
