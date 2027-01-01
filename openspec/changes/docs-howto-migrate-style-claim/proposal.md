## Why

A read-only audit of the guides and references against the checkout found one statement the code does not hold:

- `docs/guide/how-to.md` says `archpub migrate` writes the style file beside the written model. It writes
  `style.json` only when the model stated a look of its own; a model with no look is written without one
  (`src/importers/model.mjs`, `splitLook`; `tests/model-migrate.test.mjs`, "a version 4 model with no look of its
  own is written without a style file").

## What Changes

- The how-to guide says `archpub migrate` writes the style file when the model stated a look of its own, and
  refuses an existing one.

No requirement changes; `.openspec.yaml` sets `skip_specs: true`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

Changed: `docs/guide/how-to.md`. No source or test.

Queue: `maintenance`.
