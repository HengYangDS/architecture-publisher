## Why

On 2026-12-25 the hosted verification of `dev` at `68bdfdeb` failed three times on its macOS job: `npm run check`
ended in `tests/plate-grid.test.mjs` with `JavaScript heap out of memory` at Node's default heap of about 2 GB,
1159 tests passing and that one file lost. The Linux jobs passed. The fault came in with the terminal page style
(`da3aaeef`): `src/poster/text.mjs` reads and parses a whole font file every time a role asks for a face, and
`loadTypefaces` keeps what it loaded only per set of face names and title weight. One run of that test file parsed
32 faces, among them the 24.7 MB 霞鶩文楷 eight times and the Noto Sans CJK faces six times; a heap profile of the
run attributes 808 MB to `parseCFFIndex` and 306 MB to `parseHmtxTableAll`. The base before the terminal style
reached 2.7 GB of resident memory in the same file and passed, so the cost already stood near the limit.

## What Changes

- A font file is read and parsed once per process, and every role that names it (a weight, the serif, the display
  face, the mono face, another style's set of faces, the overview's glyph check) receives the same parsed face,
  including callers that ask for it together.
- A test counts the font files read while several sets of faces are loaded, and refuses a file read twice.
- The measurements stand in `docs/research/build-and-suite-time.md` and `CHANGELOG.md`.

No delivered byte changes: every layout, plate and digest is what it was.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

`src/poster/text.mjs`, one new test file, `docs/research/build-and-suite-time.md`, `CHANGELOG.md`. No delivered
byte.

Queue: `performance`.
