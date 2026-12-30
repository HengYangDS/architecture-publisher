## Why

A read-only audit of the reference and research pages against the checkout found statements that no longer hold:

- `docs/reference/configuration.md` names `sax` beside OpenType as a direct development lock, but `sax` left the
  lockfile on 2026-11-07 when the raster journey retired; only `opentype.js` remains, and Knip's
  `ignoreDependencies` lists it beside `@likec4/language-services` and `bundle-require`.
- `docs/reference/guide.md` links Archify's explainer-authoring reference at tag `v3.2.0`, while the bundled
  Archify is 3.3.5 and that tag is the one the supply records.
- `docs/research/page-weight.md` and `docs/research/page-figures.md` call the Archify version each was measured
  under "the version the publisher bundles"; the publisher bundles 3.3.5, so the clause reads as a present fact.

## What Changes

- The configuration page names OpenType alone as the direct development lock and states Knip's
  `ignoreDependencies` list as it is.
- The guide reference links `explainer-authoring.md` at `v3.3.5`.
- The two research pages state the Archify version as the one bundled then.

No requirement changes; the pages describe the same product with current names.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. This corrects reference and research prose, so `.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `docs/reference/configuration.md`, `docs/reference/guide.md`, `docs/research/page-weight.md` and
`docs/research/page-figures.md`. No source or test.

Queue: `maintenance`.
