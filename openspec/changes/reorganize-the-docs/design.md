## Context

`docs/` held its index and four root documents (tutorial, how-to, glossary, product contract, roadmap) beside
`reference/`, `research/` and `architecture/`. The owner asked for one structure by what a document answers, no
dates in document names, and a settled page design methodology.

## Goals / Non-Goals

**Goals:**

- Four sections: `guide/` for tasks, `reference/` for what holds now, `research/` for what decisions rest on,
  `architecture/` for the product's own pictures.
- No document name carries a date.
- The design methodology lives in `docs/reference/design-methodology.md`, in five layers: 道, 法, 术, 用, 流程.

**Non-Goals:**

- No rewrite of the documents' content in this Change; stale and redundant passages are audited separately.

## Decisions

### 1. Where each document belongs

A document that tells the reader how to do a task is a guide; a document that states what is true now is a
reference; a document that records what was read or measured for a decision is research; a picture of the product
is architecture.

### 2. Dates move from names into the file

A dated record keeps its date in its heading; its name states its subject.

## Risks / Trade-offs

- Archived Changes name dated research files; those records are history and are left as they were.
