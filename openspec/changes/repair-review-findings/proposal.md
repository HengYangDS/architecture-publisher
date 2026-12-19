## Why

A review of the publisher on 2026-12-19 found defects outside the drawing and reference documents that no longer
describe the product:

- `publishDelivery` joins the manifest's `model.id` to the publication root without checking it, so a manifest that
  names `../x` writes outside the root.
- The LikeC4 importer makes a fresh id maker for each view, so two views whose sanitized ids collide receive the same
  id.
- `scopeAt` marks only the first declared include or exclusion that holds a file, so overlapping declarations such as
  `src/` and `src/model/` are reported as matching no file.
- `docs/how-to.md` names `--media edition`, which the command refuses, and the reference documents still state the
  retired 100/80/65 percent figure widths, the old card-details rule and a version tool that derives internal pins.
- `tests/module-boundaries.test.mjs` says repository tools stay independent of the product source, while
  `tools/docs/references/text.mjs` imports product modules for values the reference documents derive.
- The `poster-composition` requirement on card details states that details cost no type step, while the plates
  follow the holder's instruction of 2026-12-08 (组件说明不能在图上和右侧都没有) and let type give way before a part's
  description.

## What Changes

- A publication refuses with `delivery_manifest_invalid` a manifest whose model id is no id a directory can hold,
  checked against the model schema's id pattern and unportable-name rule.
- The LikeC4 importer keeps one id maker for its views, so their ids stay unique within the model's length.
- A declared include or exclusion that holds any file of the revision is no longer reported as matching no file.
- The how-to and reference documents state the commands and rules the product holds: `--media plates`, the fixed
  75:25 figure-to-reading ratio, the details a plate sets on its cards, and the two files the version tool writes.
- The module-boundary test states the contract it checks: repository tools import no product source statically, and
  reach product values only through the one reader that says why.
- The `poster-composition` requirement on card details follows the holder's instruction of 2026-12-08, with a test
  that a plate without notes sets details at a smaller type step.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `poster-composition`: the details requirement follows the holder's instruction of 2026-12-08.

## Impact

Changed: `src/delivery.mjs`, `src/importers/likec4.mjs`, `src/sources/scope.mjs`, `docs/how-to.md`,
`docs/tutorial.md`, `docs/reference/operations.md`, `docs/reference/model.md`, `docs/reference/compositions.md`,
`docs/reference/configuration.md`, `tests/delivery.test.mjs`, `tests/likec4-import.test.mjs`,
`tests/sources-errors.test.mjs`, `tests/plate-details.test.mjs`, `tests/module-boundaries.test.mjs`,
`CHANGELOG.md`. Valid models and deliveries build, publish and scope as before.

Queue: `maintenance`.
