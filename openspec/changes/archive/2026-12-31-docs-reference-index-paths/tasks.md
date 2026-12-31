## 1. The reference pages

- [x] 1.1 State in `docs/reference/operations.md` that the index's paragraphs name the parts' kind, plates, details
      and relations and no source path, and that a card's title links to its paragraph. Done when neither passage
      mentions `indexPaths` or paths linked to the source.
      Met 2026-12-31: `docs/reference/operations.md` names neither `indexPaths` nor a path link.
- [x] 1.2 Reword the finished `parts-index` item in `docs/reference/product-contract.md` without the path links.
      Done when the item states no source path.
      Met 2026-12-31: the item states no source path.

## 2. Checks

- [x] 2.1 `npm run check:docs` and `npm run check:static` pass in the lane. Done when both exit 0.
      Met 2026-12-31: markdownlint reports 0 issues in 87 files, the path check verifies 68 documents and 22
      declared records, and `npm run check:static` reports 14 passed, 0 failed.
