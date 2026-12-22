## Context

The queue item `carriers` (see [the product contract](../../../../docs/product-contract.md)) asks for figures of the
edition's own for what a work covers beyond its structure, drawn from what the model states and none from
positions its author gives; first, from what the product already reads: the structure of its repository, an
important part opened, its history in time and the change between two pins. The structure page landed on
2026-12-22 (`draw-the-repository-structure`). The Part Plate prototype of 2026-11-15 (round 3, `local-expansion`,
in [prototypes of the edition's figures](../../../../docs/research/figure-prototypes.md)) was kept to build first:
the whole with a part marked, and the part opened on its own plate, its files by name and the file that carries
each relation; the round 4 system keeps it among the compositions, and the contract's end state names "a plate of
its own that lists its files and the file that carries each relation" as the part's third size.

What the product reads today (`src/facts/plates.mjs`, `src/model/schema.json`): at the pin, every component's owned
files in path order, each with its bytes and age band; each relation's ends (`from`, `to`), its label and the files
it cites (`files`); each component's kind and details. Without a checkout no part has files or bytes.

## Goals / Non-Goals

**Goals:**

- One page after the plates and the repository's structure page, before the index, that opens one part: its name
  and kind with its counts, the details its author wrote, a row for each file it owns at the pin with its bytes
  and age band, and a column for each relation that starts or ends at the part with a dot in each file row the
  relation cites.
- The part is chosen by a rule from what the model states; no author position sets it.
- Every mark the page draws is stated once in its legend, in the model's language.
- A page that cannot fit is refused with `plates_opened_part_too_long`.

**Non-Goals:**

- No change to the model: the page needs no statement its author writes.
- No change to a plate's figure, to the key, to the overview, to the reading page, to the structure page, to the
  contents or to the index.
- No locator map of the overview and no guide citations: the prototype's two other regions draw what this carrier
  does not read (the plates' positions are the engine's, and sources are the page's).
- No other carrier of the item: the chronicle, the change between two pins and the carriers that need what the
  model newly states are later Changes of the item.

## Decisions

### D1. A page of its own after the plates and the structure page, before the index

- Rests on: the contract's end state, which lists the pages as "the title, the contents, how to read the figures,
  the overview, the structure, the repository's structure, the mechanisms, the history, the change between two
  pins, the plans, an important part opened, and an index"; the Part Plate prototype; the queue item's "an
  important part opened" among the figures drawn from what the product already reads.
- Considered: the Detail prototype, an opened part as an inset on a plate where a plate has the room (the round 3
  table keeps it second, and it depends on room); a section of the index (the index is a lookup by name).
- Chosen because: the plate of its own is the part's third size, independent of any plate's room; the contents
  lists plates alone, so the page is no row of the contents and its heading is a bookmark, as the reading and
  structure pages' are.
- Applies to: `src/overview/house.typ` (`plates`), the spec.

### D2. The part: chosen by rule

- Rests on: `src/facts/plates.mjs` (`facts.part(component)`, each component's owned files), `model.components`
  and `model.relations`.
- Candidates: the model's components (not its groups) that own at least one file at the pin. Without a checkout,
  or with no such component, there is no page, as the structure page has none.
- Order: candidates by the relations that touch them (a relation touches a part when it starts or ends at it);
  ties: the most of those relations that cite at least one of the part's files; then the largest bytes; then the
  first in the model's order.
- Choice: the first candidate in that order whose page fits the body (D5). A crowded part therefore gives way to
  the next instead of refusing the work; the page refuses only when no candidate fits.
- Considered: the largest part by bytes (the prototype's countable measure); the part whose files the most
  relations cite, whether or not they start or end at it (a relation between two other parts would open it).
- Chosen because: the page lists the part's relations and the file that carries each, so the part the most
  relations touch is the one whose page holds the most; ties favour the part whose files carry them. Walking the
  order until one fits keeps a work with one very crowded part from being refused while another part would open
  cleanly, at the cost that a work whose first part is too crowded opens a later one.
- Applies to: `src/plates/opened.mjs` (new).

### D3. The part's own block

- Rests on: the model's `components` (`label`, `kind`, `details`) and `model.kinds`; `facts.part`.
- Title: the part's name and the word that it is opened ("Editor, opened"); a title wider than the body is refused.
- Lead: one sentence that names the rule (the part the most relations touch that fits on one page).
- Counts line: the kind's label (where the part has a kind), the number of its files, their bytes in KB of 1000
  bytes (this edition's pages' rule: one decimal below 10 KB and whole from 10 KB, rounded in whole tenths), and
  the number of relations that touch it.
- Details: each detail the author states, its name as written beside its values joined by the plates' list words;
  a part that states none has none.
- Applies to: `src/plates/opened.mjs`, `src/plates/sizes.mjs` (new: the KB text both pages share).

### D4. The files and the relations

- Rests on: `facts.part(component).files` (path, bytes, band) and `model.relations` (`from`, `to`, `label`,
  `files`).
- Files: one row per file the part owns, in the facts' path order: the path as the model states it, a bar of its
  bytes on one scale for the page (160 points for the largest file; each other proportional to its bytes), the
  number in KB beside it, and its age band in the edition's own band words ("≤ 7 d" and the like, from the model's
  language).
- Relations: one column for each relation that starts or ends at the part, in the model's relation order: the
  other part's name (at most two lines), and under it the relation's label with an arrow, → when the relation
  starts at the part and ← when it ends at it. A dot stands in a file's row in the relation's column when the
  relation cites that file of the part; a relation that cites none of the part's files has no dot.
- A relation between two other parts that cites a file of the opened part is not a relation of the part and has no
  column: the page lists the part's relations, not every relation its files are cited by.
- The legend under the rows states each mark the page draws in the page's words: the bar and its number, the age
  band, an arrow → only when some relation leaves the part and ← only when some relation arrives at it, and the
  dot only when some relation cites a file of the part.
- Applies to: `src/plates/opened.mjs`, `src/overview/house.typ`.

### D5. The record, the words and the house class

- `platesRecord` gains `opened`: the candidate pages in the rule's order, or null without a checkout or with no
  component owning a file. Each candidate holds title, lead, counts, details (`label`, `text`), the file and age
  headings (`fileHeading`, `ageHeading`), rows (`path`, `bytes`, `kb`, `age`), relations (`other`, `arrow`, `cited`
  as its row indexes), `scale` (the largest file's bytes) and the legend (each entry's mark and words, with the
  sample text the class draws for the band). The page's words are held
  in `src/plates/opened-words.mjs` in en, zh-CN, zh-TW, es and ko, as the structure page's are in
  `whereabouts-words.mjs`.
- `house.typ` sets the page (`_opened-page(r.opened)`, which draws the first candidate that fits) after the last
  plate (after the structure page where it stands) and before the index, with its heading bookmarked `<archpub-opened>` and the foot as the other pages have
  it (none on a sheet style).
- A candidate's page fits when its title, counts line and legend pass the body's width; its files fit the body at
  their least pitch; its file column and bands leave at least the least width for a relation column; a relation's
  other part name takes at most two lines; its relation line, and every piece of a name, a path or a detail the
  class does not break, fits its column (a detail's label may pass its term column by half a point, as the title and
  counts line pass the body); its file paths, numbers or band words fit their columns; and its legend's sentences
  start past its widest sample. The class opens the first candidate whose page fits; when none fits,
  the build refuses with `plates_opened_part_too_long`.
- Applies to: `src/plates/record.mjs`, `src/plates/opened-words.mjs` (new), `src/overview/house.typ`,
  `src/refusal.json`.

### D6. The words in the five languages

`src/plates/opened-words.mjs` holds the title, the lead, the counts, the file and age headings, the count words
(`files`, `relations`), the arrow lines (`leaves`, `arrives`) and the legend's five sentences in en, zh-CN, zh-TW,
es and ko. The zh-TW, es and ko words are written without a native reader, as the plates' other words were; a
native reader's correction is a maintenance Change.

## Risks / Trade-offs

- [Every delivery built with a checkout whose parts own files gains a page, so it differs from a pinned one] →
  pinned deliveries keep the bytes they were delivered with; the next release rebuilds the works, and the manifest
  records the page count.
- [A work whose parts all have long names, many files or many relations is refused] → the refusal names
  `plates_opened_part_too_long`, and the page keeps one figure on one page as every plate does.
- [The page's files are the part's own, and a relation citing a file from another part has no dot] → the legend
  says a column without a dot cites no file of the part; the relation still stands with its other part and label.
- [The page needs a checkout] → without one it is absent, as the structure page is.

## Migration Plan

None; the page is added by the next breaking release of the edition, as every delivery built with a checkout
whose parts own files gains a page.
