## Context

The queue item `carriers` (see [the product contract](../../../../docs/product-contract.md)) asks, among the figures
drawn from what the product already reads, for "its history in time" and "the change between two pins". The
history in time page landed on 2026-12-22 and lists the releases reachable from the pin, each with its commits
and files changed. This Change builds the next: what changed between the pin and the release before it.

What the product reads today: `src/sources/history.mjs` lists the releases reachable from the pin, oldest first,
with their commits and files changed; `src/sources/scope.mjs` (`ownershipAt`) resolves each component's claims to
the files it owns at any commit, with the files' bytes; `src/sources/git.mjs` names a commit's release. The
`structure-and-change` prototype drew the change between two releases of one view: files kept, altered, added and
removed, and bytes before and after.

## Goals / Non-Goals

**Goals:**

- One page after the history in time page and before the index that shows the change between the pin and the
  release before it: one row for each part that owns a file at either pin, with its bytes at both pins and the
  counts of its files kept, altered, added and removed.
- The rows are a list that takes the pages it needs, as the index's do; every mark is named by its row's words in
  the model's language.
- A row that cannot fit its half is refused with `plates_change_page_too_long`.

**Non-Goals:**

- No change to the model: both pins and the files come from Git, not from a statement the author writes.
- No relation rows or relation counts: the prototype's relation changes are not drawn.
- No change to a plate's figure, to the key, to the contents or to the index.
- No other carrier of the item: the carriers that need what the model newly states are later Changes of the item.

## Decisions

### D1. A page of its own after the history in time page, before the index

- Rests on: the contract's end state, which lists "the overview, the structure, the repository's structure, the
  mechanisms, the history, the change between two pins, the plans, an important part opened, and an index".
- Considered: a row in the contents (the contents lists plates alone; this page is a bookmark like the history
  page); a row of the history page (the history page lists releases; this page compares two pins).
- Chosen because: the page answers what changed since the last release, which the history page only counts.
- Applies to: `src/overview/house.typ` (`plates`), the spec.

### D2. The two pins

- The later pin is the pin's commit; its name is the release tagged on it (`releaseOf`), or its short revision.
- The earlier pin is the newest release reachable from the pin whose commit is not the pin's commit, as the
  history page orders them (by commit time, so a release dated ahead of its ancestor would be taken). Without a
  checkout, or with no such release, there is no page.
- Applies to: `src/sources/change.mjs` (new), `src/build.mjs`.

### D3. What the page compares

- At each pin, the model's claims resolve through `ownershipAt` to the files each component owns there; a claim
  that owns no file at the earlier pin owns none there, and nothing is refused for it.
- A file of a part is kept when it is at both pins with the same blob (a change of mode alone keeps the blob),
  altered when it is at both with another blob, added when it is only at the pin and removed when it is only at
  the earlier pin. A part's bytes at a pin are the bytes of its owned files there.
- A part appears when it owns a file at either pin; its row is kept in the model's order.
- Applies to: `src/sources/change.mjs` (new), `src/plates/change.mjs` (new).

### D4. The row

- One row per part: its name (semibold), its bytes at the two pins in KB (1000 bytes) with an arrow between them,
  and its counts of files kept, altered, added and removed in the page's words.
- The rows stand in two halves of the body on each page, as the index's do, with the rule over each row; the list
  takes as many pages as the rows need. The first page carries the title and the lead under the bookmark.
- The lead names the two pins and the rule: the files each part owns at the pin and at the release before it,
  kept, altered, added and removed, with the bytes of each pin.
- Applies to: `src/plates/change.mjs` (new), `src/overview/house.typ` (`_change-page`).

### D5. The record, the words, the house class and the refusal

- `platesRecord` gains `change`: null without a checkout or without an earlier release; otherwise `title`, `lead`
  and `rows` (`name`, `bytesText`, `countsText`), the page's words held in `src/plates/change-words.mjs` in en,
  zh-CN, zh-TW, es and ko, keyed by language.
- `house.typ` sets the page (`_change-page(r.change)`) after the history in time page and before the index, with
  the heading bookmarked `<archpub-change>`; its rows pass through `_list` and `_halves`, as the index's do, and
  each continued page carries the foot.
- `plates_change_page_too_long` (with `plates_reading_too_long`): the title or lead wider than the body, or a row
  whose part name, bytes words or counts words leave the half.
- Applies to: `src/plates/record.mjs`, `src/plates/words.mjs`, `src/plates/change-words.mjs` (new),
  `src/overview/house.typ`, `src/refusal.json`.

### D6. The tests

- `tests/facts-change.test.mjs` (new) with a Git fixture of two releases and a pin: the earlier pin is the
  release before the pin's commit, the files kept, altered, added and removed with their bytes, a part that owns
  no file at the earlier pin, and no earlier release gives none.
- `tests/plates-change.test.mjs` and `tests/plates-change-fit.test.mjs` (new): the record, the five languages, the
  page's place after the history page and before the index, pagination past one page, the refusal, and no page
  without a checkout or an earlier release.
- Applies to: `tests/fixtures/change.mjs` (new) and the test files above.

## Risks / Trade-offs

- [Every delivery built at a checkout with two releases gains a page, so it differs from a pinned one] → pinned
  deliveries keep their bytes; the next release rebuilds the works, and the manifest records the page count.
- [A repository with many parts makes a long list] → the list takes pages as the index does; a row that cannot
  fit its half is refused with `plates_change_page_too_long`.
- [The earlier pin is the newest release, not an arbitrary pin the author chooses] → the lead names both pins;
  comparing two named revisions waits for a model statement.
- [The page needs a checkout and an earlier release] → without either it is absent, as the history page is
  without a release.
