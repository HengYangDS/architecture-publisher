## Context

A committee record kept the owner's messages verbatim in a working file, and research pages and the product contract
copied those messages with glosses. The global rule keeps verbatim conversation in conversation and local evidence;
no specification or test required the quotations.

## Goals / Non-Goals

**Goals:**

- Every page under `docs/` states what was found and decided as statements about the work, with dates and facts
  kept, and no quotation of conversation or attribution to what a person said.
- The research index states the rule, and a test refuses a page that breaks it.

**Non-Goals:**

- No change to product behaviour, plate, page, overview or edition source.
- No change to legitimate uses of ownership: a layer's owner, an owner of a rule or a fact, the owner's decision
  authority where the record states who decides.

## Decisions

### 1. State the decision and the reason, not the speech

A sentence that said the owner asked or directed something states what was required and from what date. A quotation
in corner brackets becomes an objective sentence that keeps its substance.

### 2. The check holds documentation

`tests/docs-objective-prose.test.mjs` refuses corner-bracket quotation and owner-attribution phrasing in every
`docs/**/*.md` page.

## Risks / Trade-offs

A rewording could drop a condition the original quotation carried. Each quoted passage was rewritten for its
substance, and the facts, numbers and dates were kept.
