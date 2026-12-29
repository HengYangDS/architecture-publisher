## Context

The content audit checks each index against the files its directory holds. The reference index lacked
`design.md` and `lines.md`; `docs/README.md` listed six of the references.

## Goals / Non-Goals

**Goals:**

- Each section index lists every page in its directory.

**Non-Goals:**

- No change to the pages themselves in this Change.

## Decisions

### 1. Index equals directory

An index page lists each page its directory holds, once; a page not listed is a content-audit defect.

## Risks / Trade-offs

None.
