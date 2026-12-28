## Context

The four repository pages were drawn in `redesign-repository-pages` (landed `4fb66989`, `8a4b57a1`). Rebuilding
the published works refused on the structure page: boxes in equal columns over many siblings were narrower than
their names (`plates_structure_page_too_long: a directory name passes its column`), and a tree drawn in full ran
past the body (one work's 69 boxes at six levels measured 2582 pt against 648 pt). The owner's accepted draft `build/design-drafts/p1-structure.png`
drew root's children as a narrow column at the left (`.ethos/`, `system/`) beside the main box (`src/ethos/`),
whose nine children filled three equal columns. The structure page's composition rests on the committee's research
page `docs/research/carriers-committee-2026-12-27.md`.

## Goals / Non-Goals

**Goals:**

- The structure page draws a large repository's tree like the accepted draft: small directories in a side column,
  the largest child in the main area, its children in rows of at most three equal columns.
- The page fits real repositories: it draws the boxes to the deepest level the body's height holds.

**Non-Goals:**

- No change to the tree record `src/plates/whereabouts.mjs`, the page's words, its chips' aggregation or its
  legend.
- No change to the other three repository pages.

## Decisions

### 1. Depth by fit

The page tries the tree from the whole depth down to the root and its children, and draws the first that fits the
body's height. A box at the cut keeps its subtree's chips (the page's aggregation rule is unchanged), so no chip
is lost; only boxes deeper than the cut are not drawn. A tree whose root and children still do not fit is refused
with `plates_structure_page_too_long`. This replaced the unconditional refusal, which made every large repository
undrawable.

### 2. Side column and main area

A box whose children include one that has boxes under it (within the depth drawn) gives the child with the most
boxes under it the remaining width and stacks the others in a column at the left, as wide as the widest
requirement among them. A tie goes to the earlier label. The split is taken only while the main child's
requirement fits the remaining width; otherwise the box falls back to equal columns. Children laid in equal
columns stand at most three to a row (the draft's three-column grid), and each row's columns are equal.

### 3. Chip line height

A chip's text uses normal top and bottom edges; baseline edges collapsed wrapped rows onto one another in the
Typst flow layout.

### 4. Box name record

Each box's name carries an `<archpub-tree-box>` metadata value, so a test can read which boxes the page drew at a
given depth.

## Risks / Trade-offs

- A repository whose root has a very wide sibling requirement can still refuse; this is the documented refusal.
- On the depth cut, hidden boxes are not marked in the drawing; their parts still appear as chips of the box that
  remains, which is the page's stated meaning of a chip.

## Impact

`src/overview/house.typ` (`_whereabouts-page`), `tests/plates-whereabouts-fit.test.mjs`, `CHANGELOG.md`, and the
`edition-delivery` specification.

Queue: `carriers`.
