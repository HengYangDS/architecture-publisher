## 1. Fit the structure tree

- [x] 1.1 In `src/overview/house.typ` (`_whereabouts-page`) lay a box's children out per the draft: the largest
      child with boxes under it in the main area beside a column of its siblings, else up to three equal columns;
      chips at normal line height.
- [x] 1.2 Draw the tree to the deepest level that fits the body's height and refuse only when the root and its
      children do not fit; record each box's name as `<archpub-tree-box>` metadata.
- [x] 1.3 Cover the depth cut in `tests/plates-whereabouts-fit.test.mjs`, update the specification's two
      requirements, and run `npm run check` and a rebuild of the six published works' models.
