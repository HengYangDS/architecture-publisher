# Design

## Context

See proposal.md — Why. The product typesets the print edition from `src/edition/` with the house class under
`renderers/house/`, composes plates from the shared composition rules, and stages everything through
`src/build.mjs` into a delivery with a manifest. The house's tokens (`src/house.json`) own every measure the
class prints; `src/locales.json` and `src/locale.mjs` own every word the publisher sets itself. A prototype of
the booklet (record builder, Typst class, tall-frame figure composition) stands in
`build/runtime/work/portrait-design-20261202/v6/` and its samples were accepted by the owner on 2026-12-04. On
2026-12-04 the owner chose to give the booklet its own composition rather than inherit the landscape edition's
(「横版、纵版、HTML 各自服务的场景不同……肯定不是同一套思路」, then 「选择 2」); `docs/research/portrait-page-form.md`
is that composition, and the accepted pages are superseded where it says so.

## Goals / Non-Goals

**Goals:** one more carrier with its own reader, page and words, delivered from the same model and the same
engine; every size in one token group; every printed word in the words table; the existing media byte for byte
unchanged.

**Non-Goals:** the landscape edition's or the page's look; publication of the booklet; a second progress or
acceptance path — the delivery's existing manifest and checks own those.

## Decisions

- **A sibling module, `src/booklet/`, not a mode of `src/edition/`.** The carriers differ in reader, page form
  and words; one module would carry two page systems and two word sets behind a switch. The booklet reuses the
  model normalizer, the composition rules and the delivery writer through their existing interfaces.
- **Every size in the house's `book` group.** The prototype's accepted sizes were values in the class; they move
  to `src/house.json` `book.sizes` (title 34/44, question 17/26, answer 24/34, answerSmall 22/32, entry 15/24,
  entryLabel 14/20, viewNumber 12/16, beside the cover, reading, caption, table, detail and running sizes its pages
  read). The whole `book` group is new, so no other medium reads it and none of their bytes move. The class reads
  the table whole; no page sets a number by hand. Alternative — a booklet-only token file — rejected: the house
  owns the portrait page frame (`book.page`) beside the landscape's, and two token owners would drift.
- **The page is a budget of bands, and it is set as a book sets a page.** A view page is the head, the statement
  (number, title, question, answer), the figure, the reference band and the foot. The statement and the reference band
  are set and measured first; the room they leave is the figure's limit, and the figure stands flush under the answer
  at its natural height and is never scaled up. The page is not stretched to fill a page (the holder, 2026-12-05): no
  band is held open around the drawing, and the paper a light page does not use stands above the foot. A page whose
  figure cannot stand in its room at its natural height gives up material in the brief's declared order, and the
  record names what it gave up. No 280/400/560 floor or ceiling: measured on 2026-12-04, a one-card view is 120 pt at
  every frame width and no step of type makes it taller, so a floor could only ever be met with paper.
  Alternative — keep the floor and enlarge the drawing — refused: it would print one card at a size the drawing
  rules do not know.
- **The form is the view's declaration, and rows by default.** The adapter asks `composePortraitFigure` for the
  composition the view declares, and for rows where it declares none, so the matrix is drawn where the model asks for
  it rather than wherever the shape rule would (the holder, 2026-12-05: the matrix is overused); the record names the
  form drawn (rows is rows). Alternative — inherit the landscape's kind per view — was ASKS 143 and 146, and the
  shape rule's own choice for the tall frame was ASKS 146 again on 2026-12-05.
- **A page holds the plate's measured facts and decides only what it draws.** The page and the landscape plate are
  two faces of one figure; their composition decides which of its marks are drawn where, never whether the facts
  exist (the holder, 2026-12-09: 「横版和纵版本质上是一个东西的一体两面，只是因为构图排版，为了美观，才决定哪些画还是
  不画，以及摆在哪里吧」, 「纵版只是不画，不画是因为排不下，为什么不算呢」). The style's `omits`
  (`book.figures.omits`) names the marks a form leaves undrawn — the card's strip and a relation's count of cited
  files, both of which stand as specks at a page's scale (2026-12-08: 线旁的数字和文件条是噪声) — and each reader of
  those facts asks `factsFor` for its own mark, so the line into the view's hub is drawn heavy on the page as on the
  plate, and the key names it. Alternative — pass no facts to the page — refused: it erased the hub, a mark that takes
  no room, under the name of the two that do.
- **Card numbers and entry numbers are one series.** Every card carries a disc centred on its top-left corner; its entry
  carries the same number in its gutter, in the figure's reading order. The number indexes the figure to the words.
- **Entries take one of three forms, chosen by measurement.** A term grid with the page's widest term as its column
  (at most six characters), a single line for a one-detail part, a hanging paragraph where the grid does not fit; one
  form and one term width in both columns, named in the record. The parts' chapter already sets the grid, so the page
  reuses one text form rather than inventing another.
- **A page's entries are the parts its own figure draws.** Every part the view holds is set on its page, a part an
  earlier page also set included, so a light view has less paper to itself and no line points back at another page.
  The name stands at its own role (15/22) above the details (13/20), so a part is told from what is said about it, and
  the details stay well below the answer (20/30) so the lower half does not draw the eye (the holder, 2026-12-05).
  Alternative — first-shown parts only, with a hint line naming the others — retired on 2026-12-05: it left light pages
  half empty and made the reader hunt for details of parts standing right there.
- **Head and foot split one job each.** The head says where the reader is (the work's name inward, the folio
  outward); the foot says which book and where in it (release and date at the left, the section and its place at the
  right). No fact is printed twice. Alternative — the landscape's foot repeated — rejected: the head already carries
  the folio, and a booklet read on a screen needs its release on the page, not its licence.
- **Every vertical position on a 2 pt grid.** Every role's pitch is a multiple of 2, so the grid costs nothing and
  lines up the statement, the entries and the foot across pages.
- **The answer at 20/30 (18/28 on a page that drops details).** The accepted 24/34 was the largest body size on the
  page; at 20/30 the chief sentence stays readable at an arm's length and returns 20 to 30 pt to the figure band.
  Alternative — keep 24/34 — rejected by the owner's question of 2026-12-04 (「字号是可以更小的吧」) and by the band.
- **Figures from the same composition rules, composed per page.** The tall-frame composer is the engine's, beside
  the landscape's: `src/poster/compose/portrait-figure.mjs` and `matrix-narrow.mjs`, with the layout and poster
  changes they need. `src/booklet/figures.mjs` is the medium's own small part: it reads the band the page leaves,
  calls the composer at the measure the view's volume asks for, and writes each view's file with its cards and their
  numbers. Alternative — cutting the landscape's plate figure — refused by the owner (ASKS 143, 146).
- **The booklet's own words in `src/booklet/words.mjs`.** One table keyed by language, holding only what the
  booklet alone prints, and spreading the edition's words under it where both carriers say the same thing (the
  contents, the overview, the scope, the page, the data). Alternative — a second copy of the edition's words —
  rejected: one reader would meet two wordings, and the table would drift.
- **The medium stays out of the default.** `--media` accepts `booklet`; the default remains `edition,page`, so an
  existing delivery's bytes, manifest and checks do not move. Alternative — deliver the booklet by default —
  rejected: every existing consumer's manifest would change in one release.
- **One class file, staged.** `src/booklet/booklet.typ` is the class, beside the module that stages it, as the
  edition's colophon page stands in `src/edition/`. The build stages it with the record and the house tokens beside
  the figures. No second template copy.
- **The landscape edition takes the owner's words of 2026-12-05 with the booklet.** No page of the edition states a
  source path (「横版那里，也把具体源代码位置删掉吧」): a plate's notes are its parts' names and details alone, in one
  place, a column at the body's right with the view's summary at its head and the figure at its left (「文字说明放在右上，
  图靠左，统一采用 r-05.png 那种范式吧」), which is also where the owner asked for the components' descriptions (「右侧相
  对比较空的，可以加上对组件的说明」); the index's paragraphs name no file, and its facts — repository, files read,
  the page and the data — stand on the one foot every page sets, after the work's name with the folio at the right
  (「怎么有两行定位上等于页脚的部分？整合一下不好么？我们只需要一个页脚」; 「仓库、依据、网页、数据，而且风格上，和其他页
  的页脚统一一下」), instead of a row of four columns of their own. Alternative — keep a band under the figure, two
  columns beside it and a separate closing row — retired: one paradigm reads the same on every plate, and a figure
  no longer gives up width for a list no page prints. `src/poster/compose/notes.mjs` holds the one place,
  `src/edition/record.mjs` the index and the closing facts, and `edition-foot` in `src/overview/house.typ` the one
  foot. A note runs its part's details on as one paragraph, each after the one before with the language's semicolon
  between, as a step of the explainer reads a part's details (`detailsText`); a plate that carries notes draws its
  cards without their own details, so no page says a description twice. The notes' figure may give up type — any
  step its engine offers — and one crossing or route defect (`wiresWithin`), and its record says what it gave (the
  holder, 2026-12-06: the second of the three ways, 「选 2 可以。文字描述精简些，言简意赅，不就解决了么」, and
  「不是说只取第一句，而是每句描述变短」). With the sample works' descriptions rewritten shorter — Film Kit's mean
  46 characters a detail against 24 — Film Kit's film, sound and acceptance plates set every detail, where they set
  each part's first alone before, and its overview still sets the first alone because the figure left at five modules
  does not wire within one defect; ETHOS's eight plates hold the same content as before; picture refuses for the
  figure's type, narration is a matrix and the proof plane refuses its figure's type
  (`docs/research/part-notes.md`, the builds `out-edition-20261206g` and `…i`).
- **Rests on:** `docs/research/portrait-page-form.md` for this Change's page, its bands, its figure and its foot,
  and `docs/research/text-page-layout.md` and `docs/research/edition-carriers-committee-2026-11-18.md` for the
  carrier's job beside the landscape edition and the page.
- **The landscape edition keeps the name it has in code and at the command line.** The lane had renamed it `plates`
  throughout — `src/edition/` to `src/plates/`, the house's `edition` token group, the fact kind, the staged
  `edition.json`, the manifest's key, the `--media edition` value and the twelve `edition_*` refusal codes — by one
  mechanical substitution across 171 files. The agent reverted that layer on 2026-12-10 (the holder's words
  「按照你认为最佳的方式，并给出决策原因」 delegated the choice) and kept the rest of the same commit: four age bands,
  the strip's shorter form, and the booklet. Reasons: the product contract states 「The media are the print edition
  and the page」 and the command line's own help names `edition`, so the rename contradicted the contract it was
  merged into; a medium's name, its refusal codes and its manifest key are the external surface a build script and a
  reader of `--json` depend on; `Plate` is already the glossary's word for one page of the edition, so naming the
  whole book 「the plates」 made one word stand for a page and for every page; and the substitution wrote 「the plates
  is」, 「the plates draws」 and 「a plate one of whose views」 in 51 places, which no reading pass had caught. What the
  rename touched that is genuinely new — the booklet's own module and tokens — stays. Alternative — fix the prose and
  keep the renamed identifiers — refused: the contract and the glossary would still disagree with the code.
  `src/edition/` therefore stands beside `src/booklet/`, and the two carriers keep their own names.

## Risks / Trade-offs

- A dense page gives up its details → the sample pages are the acceptance; what a page gave up is in its record,
  and a work whose every page drops details is a model with too much to say for one page, not a class defect.
- A light page still looks sparse, because a one-part view has little to say → its page sets every part the view holds
  and keeps its figure at its own height, and the paper it does not use stands above the foot as a margin. If the
  samples show a light page reading as unfinished, the composition, not the paper, is what changes.
- Composition time per work grows by one figure pass and one Typst run → measured in the tests; the booklet is
  opt-in.
- Chinese justification gaps near the limit → the build measures the built pages (`spread-lines`) in a test over
  the two sample works and fails over 0.20 em.
- Two token owners could drift → the class reads `book` once; a test refuses a booklet page whose sizes differ
  from the tokens.

## Migration Plan

The prototype's files are adapted, not copied: the record builder joins `src/booklet/record.mjs`, the class
`src/booklet/booklet.typ`, the words `src/booklet/words.mjs`, the engine's composer
`src/poster/compose/portrait-figure.mjs`, and the medium's adapter `src/booklet/figures.mjs`. The work directory's prototype
stays as captured evidence and is retired through its own item once the product delivers the same pages
(byte comparison of the accepted samples is the acceptance). Rollback: remove the medium from `--media` and the
delivery writer — no other medium's bytes change.

## Open Questions

None that change the specs or the approach. Publication of the booklet and its gallery stay the owner's later
decision.
