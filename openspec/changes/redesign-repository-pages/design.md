## Context

The repository section's four pages (`src/overview/house.typ`, drawn from records the publisher builds in
`src/plates/`) were rebuilt at `d1189e31` as registers: the structure page drew a shared-directories register and a
parts register with bytes and file counts, the opened part a file bar with its age band and relation dots, the
history a date axis of release families over a list of releases, the change rows of changed parts with byte
differences. The owner read the rebuilt editions and rejected the four designs; after the designs were aligned as
sample figures, he asked that the work begin. The designs rest on the committee's research page
`docs/research/carriers-committee-2026-12-27.md`.

## Goals / Non-Goals

**Goals:**

- Each page is one figure that answers one architectural question at a glance: the tree of directories and parts,
  the opened part's files and the relations citing them, the author's key milestones along a river, the author's
  cards on why each change happened and what it changed.
- Both new statements are the model author's and optional: a model that states neither gets neither page.
- One record per page, the same in every page style and language; each style sets the figure in its own paper, ink,
  face and title weight.

**Non-Goals:**

- No byte, file count, age band, scale, tick, family lane or closed account on these pages.
- No change to the other pages of the edition, the guide, the page medium or the published works' models.

## Decisions

### 1. The structure page draws the directory tree of the parts' files

The record builds a tree from the directories that hold the files the parts own at the pin. A directory is a node;
every node is the longest run of path segments it can be reached by. A node's box holds the parts that own a file
anywhere under it (its subtree), by their labels, one chip each, sorted by label; the box of a node with a single
child and no chips of its own is skipped and the child takes its place, its label the joined path (`src/ethos/`).
Children stand side by side under their parent in equal columns. Order: siblings by label. No byte, count, scale.

### 2. The opened part page draws files and relations

Files stand in the left column grouped under their directory path (each group header the directory with its
trailing slash), each file its name alone with a dot at the group's right edge. Relations stand in the right column
as boxes: the other part's label, and beneath it the relation's label after an arrow. Only relations touching the
part and citing at least one of its files stand. The relations are ordered by the mean position of the files they
cite, then model order, so their lines cross least; a cubic curve from each box to each cited file's dot.

### 3. The history page draws the author's key nodes on a serpentine river

The model's `history` list states key nodes in their order: `name` (printed as written), `release` (the tag whose
commit date prints beside the node) and `change` (the core change). The record reads each release's date from the
checkout at the pin; a release not reachable from the pin is refused with `model_history_release_unknown`. Nodes are
split into three reaches (two when there are six or fewer) of as equal a count as the split allows; the first reach
runs left to right, the second right to left, the third left to right; the reaches are joined by two mirror-symmetric
semicircles. Nodes are equally spaced on their reach. Each reach states its first and last date in the left margin
and a direction chevron at the travel end. A model that states no `history` has no history page.

### 4. The change page draws the author's cards

The model's `changes` list states the changes since the previous release: `name` (printed as written),
`title`, `why`, `what`, and optionally `parts`, the component ids it touched. Cards stand in the stated order in two
columns, the first card at the top left. Each states its name, title, why, what, and its parts' labels when it
names them. A `parts` entry that names no component is refused with `model_changes_part_unknown`. A model that
states no `changes` has no change page. The previous release is still read from the checkout and named in the
question's answer.

### 5. The words and the six styles

Each page's words are in the model's language: the page title (with the section label from `carrier-words`), the
question, the answer built from the record's counts and dates, and the legend's sentences. The figure is drawn by
the same Typst function in every style; paper, ink, soft, rule and green follow the style's palette, faces and title
weight the style's faces (`_head`, `plates-foot`).

## Risks / Trade-offs

- Works whose models state neither `history` nor `changes` lose those two pages until their authors add them; the
  published works are updated through their own repository.
- A model's `release` tag that is renamed upstream makes the model refuse until re-pinned or corrected.
- The river lays its nodes out by count, not by date; dates print beside each node and at each reach's margin.
