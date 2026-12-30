## Why

The module comment of `src/poster/kerning.mjs` says the font reader the engine measures with does not read
extension lookups, and that the engine therefore reads pair kerning itself and measures a Catalan `l·l` wider than
the serif's other feature would. The vendored reader has been opentype.js 2.0.2 since the Change `supply-upgrade`
landed on 2026-12-30, and 2.0.2 reads those lookups, so both sentences now tell a reader something false.

## What Changes

- `src/poster/kerning.mjs`: rewrite the module comment to state what the engine reads itself, what the reader reads
  since 2.0.2 and did not in 2.0.0, and the measured `l·l` widths. No code line changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

The comment of `src/poster/kerning.mjs` only. No behaviour change.

Queue: `carriers`.
