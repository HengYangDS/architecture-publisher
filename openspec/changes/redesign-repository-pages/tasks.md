## 1. Model fields for what the author states

- [x] 1.1 Add the optional top-level `history` and `changes` lists to `src/model/schema.json`, their checks to
      `src/model/load.mjs` and their normalised forms to `src/model/normalize.mjs`; done when a model that states
      neither loads as before, and one with a bad item is refused with its own code.
- [x] 1.2 Write the model reference's fields table from the schema (`node tools/docs/references.mjs --write`);
      done when `check:generated` passes.

## 2. The four records

- [x] 2.1 Rebuild `whereaboutsOf` as the directory tree of the parts' files: a node a directory, its subtree's part
      labels as chips, single-child nodes with no chips compressed into the child's label, siblings by label.
- [x] 2.2 Rebuild `openedOf` as the opened part's files grouped by directory (name alone) and the relations that cite
      them, ordered by the mean position of the files they cite.
- [x] 2.3 Rebuild `historyOf` as the author's key nodes: name, date from its release tag, change; nodes split into
      three reaches (two at six nodes or fewer); a release not reachable from the pin refuses the build.
- [x] 2.4 Rebuild `changeOf` as the author's cards in the stated order with their parts' labels; the previous
      release read as before.

## 3. The four pages in the house class

- [x] 3.1 Draw the structure page as nested directory boxes with part chips and its legend, in every style, with
      `plates_structure_page_too_long` for what does not fit the body.
- [x] 3.2 Draw the opened part page as the file groups, the relation boxes and their curves, in every style, with
      `plates_opened_part_too_long` when no candidate fits.
- [x] 3.3 Draw the history page as the serpentine river: three level reaches, two symmetric semicircles, equal
      node spacing, date ranges in the margin, direction chevrons, the legend; none at all without key nodes.
- [x] 3.4 Draw the change page as two columns of cards (name, title, why, what, parts), none at all without changes.
- [x] 3.5 Refresh the words in the five languages (`whereabouts-words`, `opened-words`, `history-words`,
      `change-words`) and retire the thresholds the four pages no longer use from `carrier-rules.mjs`.

## 4. Specification and verification

- [x] 4.1 Rewrite the `edition-delivery` requirements for the four pages and their fits; done when
      `openspec validate redesign-repository-pages --strict` passes.
- [x] 4.2 Update the carrier tests and add the new ones; done when `mise run check` passes.

Workflow follow-up, not tasks: archive, one full proof of the archive head (`ethos prove --full --execute`), landing on
`dev`, closeout, the Lane's retirement, and the rebuild and visual check of the twelve published deliveries with the
landed head.
