## Why

The queue item `page` asks for the page in a browser for a reader who questions and checks: it shares the work's
question and claim, its terms, its pin and the plates' numbers with the editions; gives each view and part a stable
address; is checked against the model; opens with an overview drawn from the model's statement and is titled with
the model's question; is measured against what Archify offers; and carries each cited file once with its weight
measured on the published works. The spine that gives a page all of this landed on 2026-12-20 in the Change
`give-the-page-the-models-spine`, and its tests hold the mechanism on fixtures. No Change has read the twelve
published works as the product builds them since, nor marked the item finished.

## What Changes

- The twelve published works are rebuilt from the publications' `dev` with the publisher's `dev` (the spine landed)
  under one host ticket, and each delivered page is read back: its size, its overview, its index, the address of
  every view and part, and its plate links.
- The two research pages record that census: `docs/research/page-weight.md` the size of each page and what makes
  it up, `docs/research/archify-page-offers.md` what the spine draws on each page and the block types of each
  page; the research index's rows say so.
- The contract ticks `page`, and its note says when the spine landed and what was read to show the item met; the
  changelog says so.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The item's behaviour was specified and built by `give-the-page-the-models-spine`; this one records that the
item is met on the published works, so `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `docs/research/page-weight.md`, `docs/research/archify-page-offers.md`, `docs/research/README.md`,
`docs/product-contract.md` and `CHANGELOG.md`; added: `openspec/changes/finish-page/`. No source, test or delivered
byte.

Queue: `page`.
