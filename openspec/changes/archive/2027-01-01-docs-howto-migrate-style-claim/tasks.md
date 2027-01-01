## 1. The how-to guide

- [x] 1.1 State in `docs/guide/how-to.md` that `archpub migrate` writes the style file beside the written model
      when the model stated a look of its own. Done when the sentence names that condition.
      Met 2027-01-01: the sentence now names the condition.
- [x] 1.2 Run `npm run check:docs` and `npm run check:static` in the lane. Done when both exit 0.
      Met 2027-01-01: markdownlint reports 0 issues in 87 files, the path check verifies 68 documents and 22
      declared records, and `npm run check:static` reports 14 passed, 0 failed.
