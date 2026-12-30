## Why

The publisher's own work was re-pinned at v0.32.0 on 2026-12-30, which changed the model's claims. The README's
Plate 01 was built before that re-pin, so it no longer matches a build of the current model, although its caption
already names 0.32.0.

## What Changes

- `docs/architecture/architecture-publisher-plate-01.png` becomes the plate a build of the re-pinned model writes.
- The caption keeps naming 0.32.0 and the model it links; both now describe the same build.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The picture is regenerated from the model, so `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `docs/architecture/architecture-publisher-plate-01.png`. No text, source or test.

Queue: `maintenance`.
