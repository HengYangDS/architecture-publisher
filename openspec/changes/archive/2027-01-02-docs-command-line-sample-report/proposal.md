## Why

`docs/reference/command-line.md` prints, as the sample of a `check` report, the output of `archpub check
examples/big-bank/model.json`. It shows names at 13.3 pt and one balance miss (`emptyShare 0.169`); the installed
0.32.0 prints 12 pt, `emptyShare 0.183` and `blankBand 112` on the first plate, a second `line_row_untested` warning
for crossing lines, and reduced labels at 10.7 pt. The text after the block repeats the stale `0.169` figure.

## What Changes

- `docs/reference/command-line.md`: the big-bank sample block is replaced with the report `archpub check
examples/big-bank/model.json` prints today, and the sentence after it cites `emptyShare 0.183 (limit 0.12)`.

No requirement changes; `.openspec.yaml` sets `skip_specs: true`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

Changed: `docs/reference/command-line.md`, `tests/references-measures.test.mjs`. No source.

Queue: `maintenance`.
