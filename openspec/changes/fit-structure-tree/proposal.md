## Why

The repository's structure page refused the first real rebuilds: its boxes were laid out in one row of equal
columns per directory, and every sibling level drew in full, so a repository with many directories overflowed its
columns or the body's height (one work drew 69 boxes at six levels, 2582 pt of a 648 pt body). The accepted design draft
already composed the page differently: the small directories stacked in a narrow column at the left, the largest
child taking the main area with its children in rows of three equal columns, and only the levels the page holds.
The page also set its chip text on baseline edges, so wrapped chips collapsed onto each other.

## What Changes

- The structure page lays a box's children out as the draft does: when one child has boxes under it, that child
  takes the main area and the other children stack in a narrow column at the left; otherwise the children stand in
  equal columns, at most three to a row. A split is taken only while the main child still fits its requirement.
- The page draws the boxes to the deepest level whose tree fits the body's height, never fewer than the root and
  its children; a box at that level keeps its subtree's chips as before. Only a tree whose root and children do
  not fit is refused.
- A box's chips wrap at normal line height, so wrapped rows stand apart.
- Each box's name is recorded as `<archpub-tree-box>` metadata, so the page's depth can be checked.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

`edition-delivery`: the boxes of the structure page and the structure page's boxes fit.

## Impact

`src/overview/house.typ`, `tests/plates-whereabouts-fit.test.mjs`, and the `edition-delivery` specification.

Queue: `carriers`.

Rests on: `docs/research/carriers-committee-2026-12-27.md` and the owner's accepted structure draft
`build/design-drafts/p1-structure.png`.
