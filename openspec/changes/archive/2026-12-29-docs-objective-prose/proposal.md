## Why

Documentation under `docs/` quoted the owner's messages verbatim in corner brackets and attributed decisions to
what the owner said, asked, chose or preferred. The quotations are stale with the conversation and the attributions
describe how a decision was reached instead of what the work requires; the owner asked on 2026-12-29 for the root
cause to be fixed and the writing made objective (信、达、雅).

## What Changes

- Every page under `docs/` states its findings and decisions objectively: no quotation of conversation, no
  attribution of a decision to what a person said. Dates, facts and decisions stay.
- The research index states the rule for a research page.
- A regression test refuses a quoted conversation or an attribution to what the owner said in `docs/`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

`product-identity`: documentation pages state findings and decisions objectively, and a check holds them to it.

## Impact

`docs/` pages, `tests/docs-objective-prose.test.mjs`, and the `product-identity` specification.

Queue: `maintenance`.
