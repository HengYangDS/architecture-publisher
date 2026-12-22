# Tasks

## 1. The page

- [x] 1.1 `src/overview/house.typ` (`_whereabouts-page`): size each part column to the narrowest width, at least
      the least column width, that holds every part's name in two lines and its totals, directory count and
      numbers; split the rows and the columns into pages that fit; repeat the head, the band's rows, the band's
      columns and the legend on each page; keep the refusals when the body holds no row or column, a name, totals
      or numbers pass the body, or the legend passes the body. (Met: `src/overview/house.typ`; both real works
      build.)
- [x] 1.2 `openspec/changes/paginate-the-structure-page-columns/specs/edition-delivery/spec.md`: the structure
      page is one or more pages, its rows and columns continue, the column width follows the content, and the fit
      refusal names the body's room. (Met: `openspec validate --strict`.)

## 2. The record of the change

- [x] 2.1 `docs/reference/design.md`, `docs/reference/operations.md`, `src/refusal.json` (meaning reworded),
      `docs/reference/refusals.md` and `CHANGELOG.md` describe the paginated page and the refusal. (Met:
      `node tools/docs/references.mjs --write`; `check:docs`.)

## 3. Checks

- [x] 3.1 `tests/plates-whereabouts.test.mjs` and `tests/plates-whereabouts-fit.test.mjs`: many parts and many
      directories continue on further pages under the same head, each page carrying its band, the legend and the
      foot; a band pair with no cell takes no page; the refusals that remain are kept, one column without the
      least width among them; existing page counts where the page fits one page stay. (Met: both files run,
      20 pass.)
- [x] 3.2 `npm run check:static` passes in the lane, and the focused tests pass. The full suite is run by the
      proof. (Met: `check:static` 14 items passed; focused tests 20 pass.)

## Workflow follow-up

- The full ETHOS proof runs on the archived head under one host ticket; the head lands, `dev` is published to the
  `github` remote, and the lane is retired.
