## Why

Three comments in the drawing source still say the plates' index states each part's source paths as links to the
source at the pin, and that the drawing sheet's schedule leaves the files to the index. No page of the plates states
a source path since 2026-12-05: the index record of `src/plates/record.mjs` lists no path (`No entry lists a source
path`), the index in `src/overview/house.typ` renders no path row, and `tests/plates-class.test.mjs` holds that no
link on the plates reaches a file at the pin.

- `src/overview/house.typ`, the comment over the card-name link: "A part's name leads to its paragraph in the index,
  whose paths lead to the source."
- `src/overview/house.typ`, the doc comment of `_index`: it lists "the paths it claims, each a link to the source at
  the pin, broken inside only where it is wider than the column, after a slash".
- `src/plates/record.mjs`, the comment over a sheet's schedule of parts: "The drawing sheet's schedule prints no file
  (the index keeps them)".

## What Changes

- The three comments state what the code does: a part's name leads to its paragraph in the index; the index sets each
  detail and the parts it reaches and those that reach it; a sheet's schedule prints each part's count of files and no
  file. No code line changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

Comments in `src/overview/house.typ` and `src/plates/record.mjs` only. No behaviour change.

Queue: `carriers`.
