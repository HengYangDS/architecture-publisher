## Why

ETHOS's documentation registry (`docs/governance/docs-registry.md` in ETHOS, decision DR-0042) gives each kind of
document a home under `docs/`: governance, architecture, reference, guides, decisions, research and plans. The
publisher's `docs/images/` is not one of them. It holds one file, the publisher's own plate 01, which shows the parts
one build passes through. That plate is a drawing of the publisher's architecture, so its home is `docs/architecture/`.

## What Changes

- `docs/images/architecture-publisher-plate-01.png` moves to `docs/architecture/architecture-publisher-plate-01.png`,
  unchanged, and `docs/images/` is gone.
- The README's image link points at the new path.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. No requirement names the image's path; the move changes where a document lives, not what the product does, so
`.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `README.md` and the image's path. No source or test. `docs/architecture/` holds one generated image and no
page, so it needs no README of its own.

The npm package ships `README.md` but not `docs/`, so the npm page renders the image from the repository. A version
already published keeps its old link, which stops resolving once the default branch no longer has `docs/images/`; the
next release's page uses the new path. Older pages lose only the picture.

Queue: none. The move answers the registry, not a queue item.
