## Why

`npm pack` copies whatever the install tree holds, and nothing bound that tree to the lock. 0.26.1 was packed
from an install made eleven days before its lock moved: the archive carried `sisteransi` 2.0.0 where the lock
recorded 2.0.1 and a `supplies/likec4/parser.mjs` that differed from the locked build in 411 of its lines. Both
gates that saw it passed, because each compared the pack with the same tree it was cut from: `check:package`
validated the archive's metadata through publint, and `archive.mjs assemble` copied its `node_modules` into every
platform archive. The version reached both Forges, npm and Homebrew before a byte-by-byte comparison with npm's
CI pack exposed it.

## What Changes

- A new check binds a package archive to the checkout and the lock it claims to come from: every packed file must
  exist in the checkout with the same bytes, every directory under `package/node_modules/` must be a lock entry
  marked `inBundle` with that version, and its files must equal the installed copy; and the installed tree's own
  package lock must present the lock's bundled closure.
- `npm run check:package` runs the check on the archive it packs; `tools/release/archive.mjs assemble` runs it on
  `--package` before it assembles any archive.
- The package's file selection, its runtime payload and every published byte stay as they are; the check adds no
  dependency and fetches nothing.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None; this refuses a pack that does not match its lock, and changes no published behavior.

## Impact

`tools/checks/locked-pack.mjs` (new), `tools/checks/package.mjs`, `tools/release/archive.mjs`,
`tests/locked-pack.test.mjs`, `docs/reference/development.md`, `CONTRIBUTING.md` and `CHANGELOG.md`. The lock, the
manifest's `files` and `bundleDependencies`, the supply writers and the product source are unchanged.

Queue: `maintenance`.
