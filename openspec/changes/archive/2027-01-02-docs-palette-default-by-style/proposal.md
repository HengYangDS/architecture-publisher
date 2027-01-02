## Why

A read-only audit of the reference and guide pages against the checkout found two statements that make `indigo` the
palette of every style file that names none:

- `docs/guide/how-to.md` says "A file that names no palette draws the plates in `indigo`".
- `docs/reference/model.md` says "A style file that names no palette leaves the plates in `indigo`".

`paletteStyle` in `src/style.mjs` resolves `model.palette ?? declared.palette ?? null`: a model naming no palette
takes its page style's own, and only then the schema's default, `indigo`. `drawing`, `monograph`, `swiss`,
`notebook` and `terminal` each declare a palette in `src/house.json`; `register` declares none. `tests/style.test.mjs`
checks a `swiss` model that names no palette draws in the swiss palette.

## What Changes

- `docs/guide/how-to.md` states that a file naming no palette takes its page style's palette, and that the house's
  first style `register`, which a file naming no page style takes, draws in `indigo`.
- `docs/reference/model.md` states the same, keeping its sentence on the overview's roles.

No requirement changes; `.openspec.yaml` sets `skip_specs: true`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

Changed: `docs/guide/how-to.md` and `docs/reference/model.md`. No source or test.

Queue: `maintenance`.
