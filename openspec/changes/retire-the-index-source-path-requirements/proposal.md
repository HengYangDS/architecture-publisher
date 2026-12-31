## Why

The edition's plates stopped stating source paths on 2026-12-05, and `410e2529` on 2026-12-07 removed the
`indexPaths` limit from `src/house.json` with the index's path listing. Three requirements of the
`edition-delivery` specification still require that listing:

- `Links to cited files` requires each path in an index paragraph to link to the model's browse template at the
  pinned revision, across two scenarios that name those links.
- `Index` requires the paths the component claims to stand under a part's paragraph, and its "A part's paragraph"
  scenario holds both paths.
- `Index pages` requires a component's paths past the house's `indexPaths` to be counted, not listed.

The code and the checks hold the later rule: `tests/plates-class.test.mjs` asserts that no link on the plates
reaches a file or folder at the pin, and `src/plates/record.mjs` builds no index entry with a path.

## What Changes

- Rename `Links to cited files` to `Card titles link to the index` and state what stands: each card title links to
  its component's paragraph, and no page states a source path or links to one at the pinned revision. Its two
  scenarios keep their names and state the current behaviour.
- `Index`: the paragraph holds the details and relations, and no entry states a source path; the paragraph's
  scenario holds no path.
- `Index pages`: drop the `indexPaths` sentence.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

`edition-delivery`: the three requirements above state the no-source-path rule the plates hold.

## Impact

`openspec/specs/edition-delivery/spec.md`. No source or test.

Queue: `maintenance`.
