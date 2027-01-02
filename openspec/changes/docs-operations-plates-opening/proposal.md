## Why

`docs/reference/operations.md` opens "`archpub` turns one Architecture Model into a delivery: a print plates with
one plate per view ...". The change that named the landscape medium the plates (`1ac0c02c`) replaced "edition" in
"a print edition" and left "a print plates", a broken sentence.

## What Changes

- `docs/reference/operations.md`: the opening sentence reads "the plates with one plate per view and one interactive
  page that answers its question view by view."

No requirement changes; `.openspec.yaml` sets `skip_specs: true`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

Changed: `docs/reference/operations.md`. No source or test.

Queue: `maintenance`.
