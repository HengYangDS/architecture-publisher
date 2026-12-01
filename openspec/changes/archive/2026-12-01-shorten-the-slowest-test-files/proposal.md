## Why

The owner directed on 2026-11-18 that performance be optimised to the limit in every repository, and on 2026-11-28
that iteration speed be pushed to the limit. The full suite takes 1,109 to 1,920 s on GitHub's macOS runner and
about 1,120 s on its Linux arm runner, and ten test files take three quarters of its time. Several of them do work
their assertions do not read: five views of a ten-card model where three cards hold the same rule, and plates composed
again or composed for views no assertion reads.

## What Changes

- A fixture model of three cards, the page model's customer and its two front ends, for the tests that need a
  delivery and not a filled plate; the five-view delivery, the acceptance and the deliveries tests, the data tests'
  citing model and the command line's check and end-to-end tests build it in place of the page model.
- The edition plates' tests compose AIGW's plates once for the five tests that read them, and compose only the plates
  of the views an assertion reads.
- The overview's justification tests compose their small work once, and check each overview once for its boxes and
  its loose lines.
- Every test and every assertion stays; no product source changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. No requirement names how a test builds its fixtures.

## Impact

Changed: `tests/fixtures/models.mjs`, `tests/delivery.test.mjs`, `tests/delivery-data.test.mjs`,
`tests/cli-commands.test.mjs`, `tests/edition-plates.test.mjs` and `tests/overview-justified.test.mjs`. No source of
the product, no delivered byte and no requirement.

Queue: `maintenance`.
