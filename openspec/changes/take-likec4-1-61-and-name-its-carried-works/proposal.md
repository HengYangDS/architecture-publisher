## Why

The owner asked that ETHOS and the repositories it governs move their supply to its latest stable releases (relayed by
the ETHOS fleet session, 2026-11-29). Two pins still trail: LikeC4's language services, held at 1.60.0 since
2026-11-15 because the supply guard refused 1.61, and `jdx/mise-action`, whose v5.4.0 was less than a day old when
the last supply move landed. The guard refused 1.61 because its one admitted external, `pnpapi`, is gone; and the
notices the supply writes name one licence per npm package from the package's own files, which leaves out works
that 1.61's packages carry inside their files and packages that publish no licence text.

## What Changes

- `@likec4/language-services` 1.61.1 replaces 1.60.0, and the lock moves with it. The parser bundle grows from
  5,267,085 to 8,195,984 bytes, the package tarball by 1.5 %; LikeC4's shop example imports to the same model.
- The supply's guard admits a bundle that imports Node's builtins alone, and the supply's manifest lists the builtins
  it imports in place of `blockedExternalPackages`, which nothing read.
- The notices name every licensed work the parser ships that its published bytes establish. What the bundled files
  leave out is declared once in `tools/supply/licenses/declared.json`, each kept text bound to its digest and printed
  under the line that says where it was read: the licence texts of four packages that publish none (brotli, dfa,
  fontkit, remeda), the licence of one whose manifest names none (khroma), and 70 works that packages carry inside
  their own files, 62 of them, some at earlier versions, already in the 1.60.0 parser archpub ships today: the packages LikeC4's build inlines into `@likec4/core` and `@likec4/log`,
  Graphviz 16.1.0 (EPL-2.0) and the libraries compiled with it into `@hpcc-js/wasm-graphviz`, the packages jiti
  built into its own file, Google's Apache-2.0 decoder files in brotli and metrics of IBM Plex Sans (OFL-1.1). Works
  the bytes cannot settle are named in the design as open. Each carried work is declared under its carrier's name
  and version, so a move of the carrier refuses it until it is read again. The two version-bound special cases leave
  `tools/supply/notices.mjs`, and a test covers the tool's refusals.
- `jdx/mise-action` v5.4.0 (3277a0f2) replaces v5.3.0 in the CI declaration, and the workflows are projected from it.
- `docs/reference/development.md` says how the notices are kept; `CHANGELOG.md` records the move.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The models the importer accepts are LikeC4 1.61.1's.

## Impact

The published package's LikeC4 supply (`supplies/likec4/`), its notice tools under `tools/supply/` and their test, the
lock, the CI declaration and its projected workflows, one reference document.

Queue: `maintenance`.
