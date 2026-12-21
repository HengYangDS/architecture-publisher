## Why

A Change's design that links a repository file was written at the archived depth twice on 2026-12-21:
`design.md` of `delivery-layout` and of `finish-delivery-layout` carried `../../../../docs/…`, copied from the
archived `finish-page/design.md`, whose links the archive tool had already rewritten. `archive-change` refused
both with `archive_reference_target_outside_repository`. A Change's own directory is three levels below the
repository root, so its links use `../../../docs/…`, and the archive rewrites them to the archived depth. The
lesson belongs to the design artifact rule in `openspec/config.yaml`, which says nothing of links.

## What Changes

- `openspec/config.yaml`'s `rules.design` states how a Change's design links a repository file: the path is
  written from the Change's own directory (`../../../docs/…`), three levels below the repository root, and a link
  is not copied from an archived Change, whose links the archive has already rewritten.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The rule governs how a Change's design is written; no requirement of the product changes, so
`.openspec.yaml` sets `skip_specs: true`.

## Impact

Changed: `openspec/config.yaml`; added: `openspec/changes/rule-the-change-link-depth/`. No source, test or
delivered byte changes.

Queue: `maintenance`.
