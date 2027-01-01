## Why

A read-only audit of the reference pages against the checkout found three statements the code does not hold:

- `docs/reference/configuration.md` lists the modules the reference writer imports and names
  `src/poster/strip.mjs` for the strip's lengths. Since `c8b6de5e` (2026-12-23) the strip's drawn length is
  `plates.grid.strip` of `src/house.json`, which the writer reads as a declared file, and the writer imports
  `src/poster/compose/gates.mjs` and `src/poster/balance.mjs` (since `7f161a34`, 2026-11-28) for the balance gates
  and the hole's side, neither named there (`tools/docs/references/measures.mjs`).
- `docs/reference/compositions.md` names the styles whose page keys its figure or schedules its parts itself as
  `swiss`, `notebook` and `drawing`. `terminal` also has a side column (`styles.terminal.page.regions.side`) and so
  sets its own words and no notes (`src/poster/compose/plates.mjs`, `ownColumns`).
- `docs/research/one-source.md` records the writer importing `src/poster/strip.mjs` for the strip's lengths and
  the model reference's strip-length block coming from it; the block is now written from `src/house.json`.

## What Changes

- `docs/reference/configuration.md` names the modules the writer imports as it does: `src/names.mjs`,
  `src/facts/ages.mjs`, `tests/fixtures/line-tables.mjs`, `src/poster/compose/gates.mjs` and
  `src/poster/balance.mjs`; the strip's length is no longer named as imported.
- `docs/reference/compositions.md` adds `terminal` to the styles whose page sets its own words.
- `docs/research/one-source.md` gains a `Reconciled 2027-01-01:` note that the strip's length moved into the house's
  grid and that the writer imports the gates and the hole's side.

No requirement changes; `.openspec.yaml` sets `skip_specs: true`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

Changed: `docs/reference/configuration.md`, `docs/reference/compositions.md` and `docs/research/one-source.md`.
No source or test.

Queue: `maintenance`.
