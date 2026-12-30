## Why

The Change `redesign-repository-pages` redrew the repository section's four pages and added the requirements that
state them, but the baseline `edition-delivery` specification still holds twelve requirements of the retired forms
(registers, release list, byte rows), and the refusal registry still describes those retired forms under
`plates_reading_too_long`, which the four `plates_*_page_too_long` codes share.

## What Changes

- Remove the twelve superseded requirements of the repository section from the `edition-delivery` specification.
- State the refusal conditions of the four repository pages in `src/refusal.json` as the redrawn pages refuse, and
  write `docs/reference/refusals.md` from the registry.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

`edition-delivery`: the repository section's requirements stand once, in the redrawn forms.

## Impact

`openspec/specs/edition-delivery/spec.md`, `src/refusal.json`, `docs/reference/refusals.md`, and the
`edition-delivery` specification.

Queue: `maintenance`.
