---
subject: architecture-publisher:research-carriers-committee
role: research
state: canonical
relations:
  governed_by: ../reference/product-contract.md
---

# The repository pages: a committee's record

A research page. It records what a committee was asked about the edition's four repository pages (the repository's
structure, an important part opened, the history in time, and the change between two pins), what its three seats
researched and answered in two rounds, and the design their answers converge on. It decides nothing itself: the
rule enters the product through the Change `carriers-repository-pages`, whose design repeats it as Rests on /
Considered / Chosen because / Applies to.

## Question

Pages 17 to 28 of the published ETHOS edition (`ethos.pdf`, pin `4521849`, 2026-12-23) were read, and the
repository structure and history milestone parts were found very poor in `register` and the other styles
(`考工` and the rest). The design was to be re-discussed by an expert committee from first principles with thorough
research: a systemic design question, calling for thinking at the level of essence and for a better design of best
practice.

Which forms should the four repository pages take, drawn from the model, the pin and the checkout alone, for a
reader who has just read the plates and is about to reach the index, so that each page answers its question at a
glance and stands in all six page styles?

## Short answer

The four pages are one named section, «仓库», numbered 1/4 to 4/4, each page printing its question and a one-sentence
answer made only of the record's counts and dates.

1. **The repository's structure** is a sparse weighted bipartite relation (38 parts × 91 directly holding
   directories, 145 non-empty cells, density 4.19 percent; 15 shared directories; 76 private), not a dense table.
   It is drawn as two registers on one axis: a shared-directories register (directory, bytes, each part's bytes)
   and a parts register (part, a stacked bar of its total bytes by directory, total bytes and files, and each
   directory's shortest unique suffix with its bytes), grouped under the part's primary directory's parent. A matrix
   is used only when the whole grid fits one page and density is at least 0.20.
2. **An important part opened** keeps its small matrix (12 files × 8 relations), drops relations that cite no file
   of the part, enlarges the dot and the row pitch, and gains its question and answer.
3. **The history in time** is drawn on one shared linear date axis with a lane per release family (alpha, beta,
   release); each release is a stem at its date whose height is its increment under a declared scale (square root
   or log1p when max / median exceeds 10, else linear, with ticks and the scale's name printed). The first
   release's cumulative count (5,343 commits, 1,751 files from the repository's first commit) is marked and kept
   out of the incremental scale. A precise list with headers sits under the axis; the precise values are all kept.
4. **The change between two pins** puts the changed parts first (4 of 38 on ETHOS), states exact signed byte
   differences (+17 B and +34 B, never rounded away), summarises the 34 unchanged parts once with their names, and
   closes its account: whole tree 53 files = 5 owned by parts + 48 unowned, the unowned grouped by top-level
   directory.

All three seats agreed on these forms after two rounds. Three points were kept for the owner: the contents lists
the section's four rows (chosen); the parts register follows the index's name order inside groups headed by the
primary directory's parent (chosen); and the unchanged parts appear by name in one summary sentence, not as rows
(chosen). On 2026-12-27 the recommended design was approved.

Amended 2027-01-02: the owner rejected the four pages built from this design (`d1189e31`) and had them refigured on
2026-12-28 in the Changes `redesign-repository-pages` and `fit-structure-tree`, released in 0.32.0. The structure
page draws the directories that hold the parts' files as a tree of boxes with the parts as chips, and no bytes or
file counts; the opened part page draws its files grouped under their directory beside boxes for the relations that
cite them, and no matrix or dots; the history page draws the key nodes the model states along one river of three
reaches (two at six or fewer), and no release lanes or scale; the change page draws the model's changes as cards in
the stated order. The model states `history` and `changes`. The registers, the small matrix, the release lanes and
the closed account above stay as the record of the committee's design.

## What was read

- The directions on this work and the product contract's queue item `carriers`
  (`docs/reference/product-contract.md`), the page requirements in `openspec/specs/edition-delivery/spec.md`, the six styles
  in `src/house.json`, and the pages 17 to 28 rendered from the published ETHOS PDF.
- The records and layout: `src/plates/whereabouts.mjs`, `src/plates/history.mjs`, `src/plates/change.mjs`,
  `src/plates/record.mjs`, `src/overview/house.typ`, `src/sources/history.mjs`, `src/sources/change.mjs`, and the
  tests `tests/plates-whereabouts*.test.mjs`, `tests/plates-opened-part.test.mjs`, `tests/plates-history*.test.mjs`,
  `tests/plates-change*.test.mjs`.
- The data recomputed at pin `4521849` from the model's claims and the git tree: 38 parts, 574 owned files, 91
  directly holding directories plus one forking ancestor, 145 non-empty cells, density 4.19 percent, 15 shared
  directories (largest `application/` with 13 parts), 76 private directories, a part in 1 to 14 directories; 45
  releases over 63 days in three families, 28 release days, at most 5 releases on one day, longest gap 8 days;
  owned change 569 kept / 5 altered / 0 added / 0 removed, 4 parts changed, whole tree 53 files changed, 48
  unowned.
- The earlier strategy and prototype pages: `docs/research/figure-prototypes.md` (the chronicle and whereabouts
  forms), `docs/research/contents-and-index.md` (the decisions of 2026-11-19 and 2026-11-20 on sparse grids
  and on list pages that end short), `docs/research/figure-language.md`, `docs/research/layout-and-routing.md`,
  `docs/research/page-weight.md`, and the committee record `docs/research/narrow-notes-committee.md`
  for its form.
- External best practice, cited by the seats: Bertin's graphical semiology (and Ghoniem, Fekete and Castagliola's
  evaluation of matrix reorderings for sparse graphs, <https://hal.science/hal-00821882>); Cleveland and McGill,
  _Graphical Perception_ (1984), on position and length; Tufte on tables and timetables and on data-ink
  (<https://www.edwardtufte.com/notebook/table-and-timetable-design-and-typography/>); _Timelines Revisited_
  (<https://timelinesrevisited.github.io/>) on timelines as position and scale; Wurman's LATCH; WCAG 2.2 SC 1.4.11
  for non-text contrast (<https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html>); and continuation
  table conventions of the Australian Government Style Manual and NCSU graduate school.

## What the seats said

Three seats sat for two rounds: an information design and editorial typography seat, a data visualization seat,
and a product architecture and typesetting engineering seat. Each round's full answers are kept with the session
that ran the committee (journal `wf_b33c6d1a-19a`); the seats' conclusions:

- **All three** described the current pages as chosen by the shape of the stored arrays (a matrix paged in bands, a
  list without an axis, a full change list dominated by zeros), not by the reader's questions and the data's shape;
  noted that none of the four pages prints an answer, and that the section has no place in the book (no contents
  row, nine pages with one repeated head and no continuation identity).
- **Information design seat:** recommended «图版化重答 + 两向清单» — the section named and numbered, each page
  with question, answer and verifiable data, the structure as two linked lists, the history as a date-proportional
  axis with small multiples and a precise list, the change as changed-first rows and a compressed unchanged list.
- **Data visualization seat:** measured the three data shapes and recommended a one-page part address register
  for the structure, a shared-axis-with-lanes timeline over a two-column release ledger for the history, and a
  changed-first summary with a closed account for the change; rejected linear bars where max / median exceeds 10
  and zero rows in change lists.
- **Product architecture seat:** recommended the shared carrier shell and tokens, typed records without layout
  values, continuation on one axis with balanced columns, executable gates (answer present, sparse matrix refused,
  scale declared, minimum mark, no zero rows, balance) recording first and refusing after calibration on the 12
  published works, and noted `drawing`'s carrier foot lacks its sheet block and page number.

Unresolved in the seats' own votes: whether a single page holds the parts register (data visualization seat) or
each register takes the pages it needs (architecture seat, with editorial seat not insisting on one page). The
design settles it by measured capacity: a continuation of complete objects only, never a shrink of type.

## What the committee drew on

- The product contract: «Each page of an edition answers one question with one figure and a few sentences»; a plate
  fills its page; a view is drawn from the model's facts alone; the queue item `carriers` is open.
- Earlier decisions: a sparse cross-grid of components by plates is refused (a component stands on few plates,
  2026-11-19); list pages may end short and take pages as needed (2026-11-20); the contents may take more than one
  page (2026-11-20).
- The six styles share one record and differ only in header, foot, region and palette; no style may depend on a
  second colour to distinguish identity.

## What the committee did not settle

- The contents rows for the section were kept as a decision for the owner; the recommended design was approved.
- Capacity under long names (English, Spanish, Korean, Chinese) and the six styles was not rendered for the
  committee; the design makes it the first implementation check.
- The exact balance thresholds after calibration on the 12 published works are to be confirmed by measurement; the
  gates record before they refuse.
