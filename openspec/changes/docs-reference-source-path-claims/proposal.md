## Why

A read-only audit of the reference pages against the checkout found three statements that still say the plates
link to the source at the pin, which the plates stopped doing on 2026-12-05 (`tests/plates-class.test.mjs` holds
that no page states a source path; `src/plates/record.mjs` builds no index entry with a path):

- `docs/reference/model.md` says a `repository.browse` template makes each card title on the plates link to the
  component's first file at the pinned revision. The template is still declared, validated and implied from a
  GitHub or GitLab address, and the data records it under `pin.repository.browse`; no page links to it.
- `docs/reference/product-contract.md` says the index's paragraphs state the files each part claims.
- `docs/reference/product-contract.md` says each card title links to its component's first file when the model
  names a browsable repository.

## What Changes

- The `repository.browse` paragraph states that the data records the template and that no page of the plates links
  to a source path; the rule for the template's declaration and implication stands.
- The contract's index paragraph drops the files it claims, and its card-title sentence links to the component's
  paragraph in the index.

No requirement changes; `.openspec.yaml` sets `skip_specs: true`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

Changed: `docs/reference/model.md` and `docs/reference/product-contract.md`. No source or test.

Queue: `maintenance`.
