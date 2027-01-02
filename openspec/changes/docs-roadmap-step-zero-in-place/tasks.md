## 1. The page

- [x] 1.1 In `docs/reference/roadmap.md` rewrite the first Step 0 bullet and remove the `Reconciled 2027-01-01`
      note. Done when the bullet gives the line as ``Queue: `<item>`.`` and names `3d5ef638` and the five source
      directories, and the note is gone.
      Met 2027-01-02: the bullet gives the line, names `3d5ef638` and the five source directories, and the note is
      removed.
- [x] 1.2 Run `npm run check:docs` and `npm run check:static` in the lane. Done when both exit 0.
      Met 2027-01-02: markdownlint reports 0 issues in 87 files, the path check verifies 68 documents and 22
      declared records, and `npm run check:static` reports 14 passed, 0 failed.
