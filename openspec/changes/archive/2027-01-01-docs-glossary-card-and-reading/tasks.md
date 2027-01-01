## 1. The glossary

- [x] 1.1 State in `Part` that a card holds the name, the strip and its kind, and that the details stand in a note
      beside the figure. Done when the entry names no count or details on the card.
      Met 2027-01-01: the entry names the card's name, strip and kind and the note beside the figure.
- [x] 1.2 State in `Reading` the column beside the figure with the summary at the head of the notes. Done when the
      entry names no placement above the figure and its link resolves.
      Met 2027-01-01: the entry names the column beside the figure and links the compositions reference's section
      on the words beside the figure; the anchor check found no broken link in docs.

## 2. Checks

- [x] 2.1 `npm run check:docs` and `npm run check:static` pass in the lane. Done when both exit 0.
      Met 2027-01-01: markdownlint reports 0 issues in 87 files, the path check verifies 68 documents and 22
      declared records, and `npm run check:static` reports 14 passed, 0 failed.
