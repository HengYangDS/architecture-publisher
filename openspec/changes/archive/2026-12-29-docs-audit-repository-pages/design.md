## Context

The Changes `redesign-repository-pages` and `fit-structure-tree` redrew the repository section's four pages and
updated `model.md` and the `edition-delivery` specification, but `design.md` and `operations.md` kept the earlier
descriptions. The contract's Outputs paragraph and the glossary predate the reading page and the repository section.

## Goals / Non-Goals

**Goals:**

- Each reference page states the four repository pages as `src/plates/whereabouts.mjs`, `opened.mjs`, `history.mjs`
  and `change.mjs` and the `edition-delivery` specification state them.
- The print edition's pages are listed in one place: the contract's Outputs, with the glossary's row and
  `operations.md` agreeing.

**Non-Goals:**

- No change to product behaviour, source or generated tables.

## Decisions

### 1. The spec and the modules are the source

Each page's description follows the current requirements of `edition-delivery` and the headers of the four
modules; the refused codes and the page positions come from the same requirements.

## Risks / Trade-offs

None.
