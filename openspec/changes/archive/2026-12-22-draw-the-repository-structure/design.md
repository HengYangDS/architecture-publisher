## Context

The queue item `carriers` (see [the product contract](../../../../docs/product-contract.md)) asks for figures of the
edition's own for what a work covers beyond its structure, drawn from what the model states and none from positions
its author gives; first, from what the product already reads: the structure of its repository, an important part
opened, its history in time and the change between two pins. The Whereabouts prototype of 2026-11-15
([prototypes of the edition's figures](../../../../docs/research/figure-prototypes.md), round 3, `mass-and-place`)
ranked first of its territory: rows are directories, columns parts, a bar for the bytes each part holds in each
directory, the parts ordered by the directory where they hold most.

What the product reads today (`src/facts/plates.mjs`, `src/sources/bind.mjs`): at the pin, every part's owned
files in path order, each with its bytes, age band and share of the part; the pin's date and release; the number of
files read. Without a checkout the facts hold no bytes and no part's files.

## Goals / Non-Goals

**Goals:**

- One page after the plates and before the index that draws where each part's files stand in the repository, from
  the files each part owns at the pin alone.
- Every mark the page draws is stated once in its legend, in the model's language.
- A page that cannot fit is refused with `plates_structure_page_too_long`.

**Non-Goals:**

- No change to the model: the page needs no statement its author writes.
- No change to a plate's figure, to the key, to the contents or to the index.
- No other carrier of the item: the part plate, the chronicle, the change between two pins, and the carriers that
  need what the model newly states are later Changes of the item.

## Decisions

### D1. A page of its own after the plates, before the index

- Rests on: the contract's end state, which lists the pages as "the title, the contents, how to read the figures,
  the overview, the structure, the repository's structure, ... and an index"; the Whereabouts prototype; the queue
  item's "the structure of its repository" among the figures drawn from what the product already reads.
- Considered: a plate per view showing its parts' directories (a directory holds parts of several views, so no view
  answers it); a column of the index (the index is a lookup by name, not a figure).
- Chosen because: it is a figure of the repository read from the pin, which no plate answers; the contents lists
  plates alone, so the page is no row of the contents and its heading is a bookmark, as the reading page's is.
- Applies to: `src/overview/house.typ` (`plates`), the spec.

### D2. The rows and the columns

- Rests on: `src/facts/plates.mjs` (`facts.part(component)`, each part's owned files with their bytes).
- Rows: every directory that directly holds a file a part owns at the pin, and every ancestor of such a directory
  that forks (two or more branches lead to such a directory); a row that holds no file of its own is a group row,
  set soft with its trailing slash; every row is labelled by the path from its nearest shown ancestor, and
  indented by the number of shown ancestors above it. A leaf directory whose only shown ancestor is several levels
  up keeps the path through its unshown ancestors ("supplies/likec4"). The repository's root is a row only when
  a part places a file there directly; it is labelled `/`. Rows are ordered by their path.
- Columns: every part (component) that owns at least one file, ordered by the row of its largest directory, then by
  the bytes it holds directly there, then by the model's order. A part that owns no file, and a group, is no
  column: a group would count its members' files twice.
- Without a checkout, or with no part owning a file, there is no page.
- Applies to: `src/plates/whereabouts.mjs` (new).

### D3. What a bar states

- Rests on: the Whereabouts prototype and its legend; `src/facts/plates.mjs` (bytes at the pin).
- One bar per part and directory: the bytes of the files the part places directly in that directory, not its
  subdirectories. Its length is on one scale for the page: the largest bar fills the room a column leaves left of
  its number. The number beside it is the bytes in KB of 1000 bytes, by this page's own rule: one decimal below
  10 KB and whole from 10 KB (a plate's caption rounds to whole KB; this page keeps the decimal so a small
  directory is not shown as 0), rounded in whole tenths. The bar of the part's largest directory (the row that
  orders the part) is ink; the others are mid. A cell of zero bytes draws no bar, and its number stands.
- A thin vertical line joins, in each column, the topmost and the bottommost directory the part places files in. A
  row in which more than one part places files says at its right how many parts do.
- The column head names the part; under it stand its total bytes and number of files, and the number of
  directories it stands in.
- The legend under the rows states each mark the page draws in the page's words: the bar and its number, the dark
  bar only when some bar is drawn, the line only when a part stands in two or more directories, and the count of
  parts only when a row is shared.
- Applies to: `src/plates/whereabouts.mjs`, `src/overview/house.typ`.

### D4. The record, the words and the house class

- `platesRecord` gains `whereabouts`: title, lead, the directory heading, rows (`label`, `depth`, `group`, and the
  shared count's words or null), parts (`id`, `label`, totals, directories' words), cells (`row`, `part`, `bytes`,
  `kb`, `dark`), `scale` (the largest cell's bytes) and the legend (mark and words). It is null without a checkout
  or with no part owning a file. The page's words are held in `src/plates/whereabouts-words.mjs` in en, zh-CN,
  zh-TW, es and ko, as the reading page's are in `guide-words.mjs`.
- `house.typ` sets the page (`_whereabouts-page(r.whereabouts)`) after the last plate and before the index, with
  its heading bookmarked `<archpub-whereabouts>` and the foot as the other pages have it (none on a sheet style).
- A page whose rows do not fit the body at their least pitch, whose columns leave less than the least width for a
  bar and its number, whose part name takes more than two lines or a piece of it that the class does not break is
  wider than its column, whose part totals, number of directories or numbers beside the bars do not fit their
  column, or whose legend passes the body's width, is refused with `plates_structure_page_too_long`.
- Applies to: `src/plates/record.mjs`, `src/plates/whereabouts-words.mjs` (new), `src/overview/house.typ`,
  `src/refusal.json`.

### D5. The words in the five languages

`src/plates/whereabouts-words.mjs` holds the title, the lead, the count words (`files`, `directories`, `parts`),
the directory heading and the legend's four sentences in en, zh-CN, zh-TW, es and ko. The zh-TW, es and
ko words are written without a native reader, as the plates' other words were; a native reader's correction is a
maintenance Change.

## Risks / Trade-offs

- [Every delivery built with a checkout whose parts own files gains a page, so it differs from a pinned one] → pinned deliveries
  keep the bytes they were delivered with; the next release rebuilds the works, and the manifest records the page
  count.
- [A work with many directories or many parts is refused] → the refusal names `plates_structure_page_too_long`, and
  the page keeps one figure on one page as every plate does.
- [Directory names come from file paths, not the model] → a directory name is not checked against the faces, as
  the model's own text is; a name in a script the faces lack would show missing glyphs.
- [The page needs a checkout] → without one it is absent, as the strips' facts are.

## Migration Plan

None; the page is added by the next breaking release of the edition, as every delivery built with a checkout
whose parts own files gains a page.
