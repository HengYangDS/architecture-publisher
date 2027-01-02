## Why

The previous Change `docs-howto-migrate-style-claim` corrected `docs/guide/how-to.md` to say `archpub migrate`
writes the style file only when the model stated a look of its own. Two other pages still say migrate moves the look
into `style.json` and the written model names it, without that condition:

- `docs/reference/model.md` says "`archpub migrate` moves them into `style.json` beside the written model and drops
  `edition`".
- `skills/architecture-publisher/SKILL.md` says "`archpub migrate` moves all of them into `style.json` beside the
  written model, which names it".

`tests/model-migrate.test.mjs` ("a version 4 model with no look of its own is written without a style file") and
`splitLook` in `src/importers/model.mjs` hold the rule: when the model stated no look, migrate writes no style file
and the model names none.

## What Changes

- `docs/reference/model.md` adds that migrate writes no style file when the model stated no look.
- `skills/architecture-publisher/SKILL.md` states the condition and that a model stating no look is written without
  a style file.

No requirement changes; `.openspec.yaml` sets `skip_specs: true`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

Changed: `docs/reference/model.md` and `skills/architecture-publisher/SKILL.md`. No source or test.

Queue: `maintenance`.
