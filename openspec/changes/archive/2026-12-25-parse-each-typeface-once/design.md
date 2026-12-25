# Design

## Context

Rests on: `docs/research/build-and-suite-time.md`, `src/typeface.mjs`, `src/poster/text.mjs`,
`src/overview/glyphs.mjs`, `src/poster/kerning.mjs`, `src/house.json`, `tests/plate-grid.test.mjs`.

`loadTypefaces(faces, titleWeight)` (`src/poster/text.mjs`) keeps the typefaces it built per `faces` and
`titleWeight`. Inside one build it asks `face(supply, family, weight, italic)` for six roles: the sans at 400 and
600, the serif, the display face, the italic and the mono face, each beside the Han face. `face` reads the whole
font file and calls `opentype.parse` on it every time, so a family named for several roles is parsed several
times, and a second style's set parses the same files again. A test file that loads the house faces and the faces
of several styles therefore parses the 24.7 MB 霞鶩文楷 and the 16 MB Noto Sans CJK faces many times over, and the
macOS job of the hosted verification ran out of heap in `tests/plate-grid.test.mjs`.

## Goals / Non-Goals

Goals:

- One font file is read and parsed once in a process, however many roles and styles name it.
- The count of font files read is held by a test, so the cost cannot come back unnoticed.
- Every delivered byte stays what it was.

Non-Goals:

- No change to how text is measured, broken or kerned, and none to any face's glyphs.
- No change to the hosted workflow's heap limit, to the suite's width, or to any test's fixtures.
- The vendored font reader is not modified.

## Decisions

### 1. The parsed face is kept per font file

A new module `src/typeface.mjs` owns the one parse of a font file: `parseFontFile` keys a map by the file's path
and holds the pending parse, not the finished face, so callers that reach an uncached file together await one
read and one parse. `src/poster/text.mjs` and `src/overview/glyphs.mjs` both take their faces from it, so a
process that measures text and checks the overview's glyphs does not parse the same file twice. A role that names
a file already held receives the same parsed face; the pair kerning of a house face is read once from the held
buffer and kept with the face, and the buffer of a face outside the house supply is not kept.

Alternatives: caching per family and weight would still parse one file twice where two weights resolve to the
same file (霞鶩文楷 at 400 and 700 is one file); raising the workflow's heap limit leaves the repeated work in
place and the next large face brings the failure back; parsing lazily by glyph would change the reader's own
behaviour, which is out of scope. A parsed face is read-only in use (glyph lookups, advances, units per em), so
sharing it between roles and styles is safe.

### 2. The test counts font files read, not memory

The new test loads the house faces, three styles' faces, a face set naming one family for both the sans and the
Han face, and the overview's glyph check together under `Promise.all`, counting the font files `fs/promises` reads
(the one way both callers read them), and requires every distinct file to be read once. Loading together counts a
parse two callers start at once. A count is deterministic on every machine, where a memory bound would depend on
the runner. The heap measurements before and after stand in the research page.

### 3. The Change names the queue item `performance`

The work is the removal of a measured cost with every delivered byte unchanged, which is what the item
`performance` describes; the item is marked finished in the contract, and its record
(`docs/research/build-and-suite-time.md`) is where the measurements belong. No queue order changes.

## Risks / Trade-offs

- A parsed face is now shared by every role, style and the glyph check in a process. The reader caches glyphs on
  the face as they are first asked for, which is the same growth one face had before, now paid once instead of per
  role.
- The held buffers keep the house faces' bytes in memory for the life of the process (about 27 MB, of which the
  24.7 MB 霞鶩文楷 is retained by the parsed face whatever the holder does); the fonts supply's CJK faces, about
  33 MB, keep none. The measured peak of `tests/plate-grid.test.mjs` falls from 2.6 GB to 1.2 GB of resident
  memory, so the trade is taken.
- The whole suite under the runner's concurrency was not measured after the change; only the file that failed was.
