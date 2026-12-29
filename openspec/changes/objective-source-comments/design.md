## Context

The Change `docs-objective-prose` rewrote every `docs/` page away from quoted conversation. Two comments in the
drawing source still quoted the holder; the maintenance class of Change may not change the drawing source, so they
are stated here.

## Goals / Non-Goals

**Goals:**

- State the two comments objectively: the rule and its date, with no quotation and no attribution.

**Non-Goals:**

- No change to product behaviour, plate, page, overview or edition output.

## Decisions

### 1. Comment-only change riding the open queue item

The queue test admits a change to `src/poster/strip.mjs` or `src/overview/house.typ` only under a product queue item;
this Change changes comments alone and names the open item `carriers`.

## Risks / Trade-offs

None: the diff touches comments only.

Rests on: `docs/research/figure-language.md`.
