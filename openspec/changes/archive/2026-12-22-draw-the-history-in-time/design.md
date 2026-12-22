## Context

The queue item `carriers` (see [the product contract](../../../../docs/product-contract.md)) asks, among the figures
drawn from what the product already reads, for "its history in time" and "the change between two pins". This
Change builds the first: the releases of the work in time. The Whereabouts and Part Plate prototypes landed
before it; the Chronicle prototype ([prototypes of the edition's figures](../../../../docs/research/figure-prototypes.md),
round 3, `flow-and-time`) drew the releases of one work on a time axis with a bar for what each brought. The
committee of 2026-11-15 kept until then "a table of releases dated from tags" on a statement page.

What the product reads today (`src/build.mjs`, `src/facts/plates.mjs`, `src/sources/git.mjs`): at the pin, its
commit's date and time, the release tag pointing at it, and each owned file's bytes and last-change time. It reads
no other tag and no commit between tags.

## Goals / Non-Goals

**Goals:**

- One page after the opened part page and before the index that lists the releases reachable from the pin, oldest
  first, each with its date and what it brought: the commits since the release before, as a bar on one scale for
  the page with its number, and the files those commits changed.
- The rows are a list that takes the pages it needs, as the index's do; every mark is named by its row's words in
  the model's language.
- A row that cannot fit its half is refused with `plates_history_page_too_long`.

**Non-Goals:**

- No change to the model: the releases and their dates come from Git, not from a statement the author writes.
- No reading of the CHANGELOG or of a guide's timeline: the product reads the checkout alone.
- No change to a plate's figure, to the key, to the contents or to the index.
- No other carrier of the item: the change between two pins and the carriers that need what the model newly
  states are later Changes of the item.

## Decisions

### D1. A page of its own after the opened part page, before the index

- Rests on: the contract's end state, which lists "the overview, the structure, the repository's structure, the
  mechanisms, the history, the change between two pins, the plans, an important part opened, and an index"; the
  queue item's "its history in time" among the figures drawn from what the product already reads.
- Considered: a row in the contents (the contents lists plates alone; this page is a bookmark like the structure
  and opened pages); a plate of a view (the history is the repository's, not a view's).
- Chosen because: the page answers what the repository did before the pin, which no plate answers; it stands
  after the opened part page and before the index, as a bookmark `<archpub-history>`, no row of the contents.
- Applies to: `src/overview/house.typ` (`plates`), the spec.

### D2. The releases the page lists

- Rests on: `src/sources/git.mjs` (`readGit`), the model's `repository.revision` at a checkout.
- Releases: the tags reachable from the pin's commit (`git tag --merged <pin>`). A commit with several tags is
  one release, named by the highest version among them, as the pin's own release is
  (`git tag --points-at <commit> --sort=-version:refname`). Releases are ordered by their commit time, oldest
  first, then by name.
- For each release: its date is its commit's committer date (`YYYY-MM-DD`); the commits it brings are the commits
  from the release before (exclusive) to it (inclusive), `git rev-list --count`; a release on another line counts
  from the common ancestor it shares with the release before, and the first release or one with no common ancestor
  counts every commit reachable from it. The files it changed are the paths Git reports changed between those two
  commits with rename detection off (`git diff-tree -r --no-renames --name-only -z`), each path once; the first
  release's or one with no common ancestor's files are the files in its tree (`git ls-tree -r --name-only -z`).
- Without a checkout, or with no tag reachable from the pin, there is no page.
- Applies to: `src/sources/history.mjs` (new), `src/build.mjs`.

### D3. The row and the bar

- Rests on: the Chronicle prototype's bar for what a release brought, and `src/plates/sizes.mjs` (no KB here).
- One row per release: its name (semibold), its date (soft, small), a bar of the commits it brings on one scale
  for the page (the largest fills 160 points; a release that brings no commit draws no bar), the commits' number
  beside the bar in the page's words ("14 commits"), and the files changed in the page's words ("23 files").
- The rows stand in two halves of the body on each page, as the index's do, with the rule over each row; the
  list takes as many pages as the rows need. The first page carries the title and the lead under the bookmark.
- The lead names the rule: the releases reachable from the pin, oldest first, a bar for the commits since the
  release before on one scale for the page, with the files changed; the first release counts from the repository's
  first commit.
- Applies to: `src/plates/history.mjs` (new), `src/overview/house.typ` (`_history-page`).

### D4. The record, the words, the house class and the refusal

- `platesRecord` gains `history`: null without a checkout or with no release; otherwise `title`, `lead`, and
  `rows` (`name`, `date`, `commitsText`, `filesText`, `ratio`, the commits over the page's largest count), the
  page's words held in `src/plates/history-words.mjs` in en, zh-CN, zh-TW, es and ko, keyed by language.
- `house.typ` sets the page (`_history-page(r.history)`) after the opened part page and before the index, with
  the heading bookmarked `<archpub-history>`; its rows pass through `_list` and `_halves`, as the index's do,
  and each continued page carries the foot.
- `plates_history_page_too_long` (with `plates_reading_too_long`): the title wider than the body, or a row whose
  release name, date, commits words or files words leave the half.
- Applies to: `src/plates/record.mjs`, `src/plates/words.mjs`, `src/plates/history-words.mjs` (new),
  `src/overview/house.typ`, `src/refusal.json`.

### D5. The tests

- `tests/facts-history.test.mjs` (new) with a Git fixture of several commits and tags: releases reachable from
  the pin only, one per commit by highest version, oldest first, commits and files changed, first release from the
  repository's start, no tags gives none.
- `tests/plates-history.test.mjs` and `tests/plates-history-fit.test.mjs` (new): the record, the five languages,
  the page's place after the opened part page and before the index, pagination past one page, the refusal, and
  no change to page counts where a checkout holds no tag.
- Applies to: `tests/fixtures/history.mjs` (new) and the test files above.

## Risks / Trade-offs

- [Every delivery built at a checkout with a release tag gains a page or more, so it differs from a pinned one] →
  pinned deliveries keep their bytes; the next release rebuilds the works, and the manifest records the page
  count.
- [A repository with many tags makes a long list] → the list takes pages as the index does; a row that cannot
  fit its half is refused with `plates_history_page_too_long`.
- [The first release's counts are larger than the others: they count from the repository's first commit] → the
  lead says so, and the row shows the same measures as the others.
- [The page needs a checkout and a tag] → without either it is absent, as the structure page is without files.
