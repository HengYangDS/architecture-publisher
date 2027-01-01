## 1. The reference pages

- [x] 1.1 State in `docs/reference/model.md` that the data records `repository.browse` under
      `pin.repository.browse` and that no page of the plates links to a source path. Done when the paragraph names
      no card link to a file.
      Met 2027-01-01: the paragraph names `pin.repository.browse` and no card link.
- [x] 1.2 State in `docs/reference/product-contract.md` that the index states no source path and that a card title
      links to its component's paragraph in the index. Done when neither sentence names a first file.
      Met 2027-01-01: the index paragraph states no source path and the card-title sentence names the paragraph in
      the index.

## 2. Checks

- [x] 2.1 `npm run check:docs` and `npm run check:static` pass in the lane. Done when both exit 0.
      Met 2027-01-01: markdownlint reports 0 issues in 87 files, the path check verifies 68 documents and 22
      declared records, and `npm run check:static` reports 14 passed, 0 failed.
