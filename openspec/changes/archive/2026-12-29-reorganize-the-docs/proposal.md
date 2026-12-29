## Why

The owner asked on 2026-12-29 that `docs/` be organized by a strong logic, that no document name carry a date, and
that the page design methodology be settled in the repository. The root of `docs/` mixed guides, the product
contract, the glossary and the roadmap beside the reference and research trees; four research records carried
dates in their names.

## What Changes

- `docs/guide/` holds the tutorial and the how-to guides.
- `docs/reference/` holds the product contract, the glossary, the roadmap and the new
  `design-methodology.md`, beside the existing references.
- `docs/research/` keeps the studies and records; dated research names drop the date, which stays in the file.
- Every link and every code path that named a moved document follows it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

`product-identity`: the documentation's sections.

## Impact

`docs/`, `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `skills/architecture-publisher/SKILL.md`,
`tools/docs/references/operations.mjs`, and the tests that read those paths.

Queue: `maintenance`.
