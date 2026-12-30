## Why

The owner asked on 2026-12-25 and again on 2026-12-30 that every governed repository's pinned
third-party supply move to its latest stable release (C-48). architecture-publisher pins five npm
packages below their latest stable releases.

## What Changes

- `package.json` and `package-lock.json`: move `@fission-ai/openspec` 2.4.2 → 2.5.0,
  `@likec4/language-services` 1.61.1 → 1.62.0, `knip` 6.53.0 → 6.59.0,
  `opentype.js` 2.0.0 → 2.0.2 and `@clack/prompts` 1.9.0 → 1.9.1.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

`package.json` and `package-lock.json` only. No source code change.
