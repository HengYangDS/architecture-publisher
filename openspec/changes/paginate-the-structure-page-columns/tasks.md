# Tasks

## 1. The page

- [ ] 1.1 `src/overview/house.typ` (`_whereabouts-page`): split the part columns into pages of as many as fit at
      the least column width; repeat the head, the rows and the legend on each page; keep the refusal when one
      column cannot hold the least width.
- [ ] 1.2 `openspec/changes/paginate-the-structure-page-columns/specs/edition-delivery/spec.md`: the structure
      page is one or more pages, its columns continue, and the fit refusal names one column.

## 2. The record of the change

- [ ] 2.1 `docs/reference/design.md`, `docs/reference/operations.md`, `src/refusal.json` (meaning if reworded)
      and `CHANGELOG.md` describe the paginated page and the refusal.

## 3. Checks

- [ ] 3.1 `tests/plates-whereabouts.test.mjs` and `tests/plates-whereabouts-fit.test.mjs`: many parts continue on
      further pages under the same head with the rows and the legend; a single column without the least width is
      refused; existing page counts where the columns fit one page stay.
- [ ] 3.2 `npm run check:static` passes in the lane, and the focused tests pass. The full suite is run by the
      proof.

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the head lands, `dev` is published to the
  `github` remote, and the lane is retired.
