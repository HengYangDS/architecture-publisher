## Why

`tests/booklet-spread.test.mjs` reads the built booklet's PDF through Poppler's `pdftotext`. It entered `dev` on
7 December 2026 with 410e2529, and no runner installs Poppler: the review jobs on GitHub's hosted Linux and macOS
runners and on the Linux guest failed on the missing program alone, which holds every proposal back, the supply move
of 8 December among them.

## What Changes

- mise installs Poppler on every runner: `.config/mise/config.toml` declares `conda:poppler` 26.12.0, its latest
  stable release, and `mise.lock` pins its conda packages for each declared platform.
- The test that reads a PDF through `pdftotext` is skipped with the reason named when the program is not found,
  instead of failing with a spawn error; the fixture looks for it once, on the same search path it runs it from.
- knip's dead-code check lists `pdftotext` among the binaries mise supplies, beside `cue`, `mise` and `taplo`.
- `CHANGELOG.md` records the change.

Out of scope: the booklet's own layout and the portrait booklet's Change; any other supply move, which stays with
the supply Change of 8 December.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The booklet's behavior is unchanged; this supplies a test tool and names a missing one.

## Impact

- mise installs one more tool (Poppler from conda-forge) where it installs the repository's tools.
- The booklet spread test runs on every runner that installs from the lock, and states why when it cannot.

Queue: `maintenance`.
