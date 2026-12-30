## Why

The README's plate 01 says it was built by 0.31.1. The publisher released 0.32.0 on 2026-12-30, so the caption
names a version that is no longer the newest; CONTRIBUTING says the plate is built by the released version.

## What Changes

- The README's caption names 0.32.0 as the builder. The image itself is the 0.32.0 build's plate 01, and its bytes
  are identical to the 0.31.1 build the repository already holds, so the file stays as it is.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. A caption names the version that built the image; `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `README.md`. No image, source or test.

Queue: `maintenance`.
