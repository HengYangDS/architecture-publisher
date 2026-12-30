## Why

The owner asked on 2026-12-25 and again on 2026-12-30 that every governed repository's pinned
third-party supply move to its latest stable release (C-48). architecture-publisher pins five npm
packages below their latest stable releases. Three of them feed vendored supplies whose bytes the
source-integrity gate holds to the locked upstream archive.

## What Changes

- `package.json` and `package-lock.json`: move `@fission-ai/openspec` 2.4.2 → 2.5.0,
  `@likec4/language-services` 1.61.1 → 1.62.0, `knip` 6.53.0 → 6.59.0,
  `opentype.js` 2.0.0 → 2.0.2 and `@clack/prompts` 1.9.0 → 1.9.1.
- `supplies/likec4/`: rebuild the generated closure (`THIRD-PARTY-NOTICES.txt`, `supply.json`)
  with `tools/supply/likec4.mjs --write` and follow `declared.json` to the moved versions.
- `renderers/opentype/supply/`: replace `opentype.mjs` and `package.json` with the 2.0.2 archive
  members and record the new version, archive, integrity and source commit in `supply.json`.
- `.config/checks/knip/knip.toml`: declare the fixture that knip 6.59 misreads as an unresolved
  import, so the stricter report keeps its meaning.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

The five pinned devDependencies, their lockfile entries, the generated LikeC4 supply closure, the
vendored opentype supply and one knip setting. No source code change.

Queue: `maintenance`.
