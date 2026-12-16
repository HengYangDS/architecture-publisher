## Why

The audit of architecture-publications on 2026-12-16 found that nothing checks a cited line range against its file.
Measured that evening with 0.29.0: a range past the end of its file in a guide diagram's node is refused, by Archify,
only when the page is built; the same range in a `@source` of the guide's draft passes `archpub check --repo`, and
`archpub build --repo` prints "lines 900000 to 900010" into the delivery's reader file and data. A reader then follows
a citation to lines that do not exist.

## What Changes

- With a checkout, a build or a check refuses with `guide_range_missing` a citation of the guide, in its draft or in
  a diagram, whose last line lies past the end of its file at the pin, whichever media it delivers, and names the
  guide, the place of the citation, the path, the range and the file's line count. A build writes nothing.
- The pin reader counts each file's lines as Archify does, so the two agree on a file's last line.
- `docs/reference/refusals.md` and `src/refusal.json` name the new code.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `edition-delivery`: a guide is read for every medium, and a cited range past its file is refused.

## Impact

Changed: `src/projection.mjs`, `src/sources/bind.mjs`, `src/refusal.json`, `docs/reference/refusals.md`,
`tests/delivery-guide-files.test.mjs`, `CHANGELOG.md`. A model whose guide cites only ranges within its files builds
as before.

Queue: maintenance.
