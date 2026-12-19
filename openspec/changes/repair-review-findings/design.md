## Context

See [proposal.md](proposal.md). The review of 2026-12-19 read the source, the tests and the reference documents
against the product. Every defect is outside the drawing: no layout, plate, page, overview or edition source
changes. `src/model/vocabulary.mjs` already reads the model schema's id pattern (`ID`) and its unportable-name
pattern (`UNPORTABLE_ID`), so the publication's check uses the one statement the model is held to.

## Goals / Non-Goals

**Goals:**

- A publication writes only below the root it is given, and refuses a manifest whose model id is not a directory
  name the model accepts.
- Ids the importer makes stay unique, the coverage report names only declarations that hold no file, and the
  documents state what the product does.

**Non-Goals:**

- The step-id collision of `src/map/explainer.mjs` and `src/map/archify.mjs`, and the plan's comment on card details
  in `src/poster/compose/plates/plan.mjs`: both lie in drawing source that only a queued Change may change, so they
  are reported to the holder and left to the queue item that owns them.

## Decisions

- **One id rule.** `publishDelivery` tests `manifest.model.id` against `ID` and refuses a value `UNPORTABLE_ID`
  matches, with `delivery_manifest_invalid`, before it joins the target path. The model schema already states both
  patterns for every model id; the delivery manifest is the same model's id, so no second pattern is written.
- **One id maker for views.** The importer's `componentId`, `kindId` and `groupId` each share one maker across the
  items they name; the view maker moves beside them and is shared across views.
- **Mark every declaration that holds a file.** An include or exclusion that holds a file is not unmatched, even
  when another declared path also holds it; the first exclusion still counts the files and bytes it leaves out.
- **Documents from the product.** The how-to names `--media plates`. The operations reference states the house's
  fixed 75:25 figure-to-reading ratio and the summary's fallbacks (above the full-width figure, or in the head)
  as `widthOf` and `standfirstOf` hold them; the details sentences in operations, model and compositions follow the
  holder's instruction of 2026-12-08; the configuration reference states the two files
  `tools/release/version.mjs` writes; the tutorial sample shows 75%.
- **The boundary test states what it checks.** Repository tools import no product source by a static specifier;
  the one dynamic import, `exported` in `tools/docs/references/text.mjs`, reads a value the reference documents
  derive from a module the caller names. The test checks that every static specifier of `tools/` names no `src`
  path and that no other tool imports dynamically.
- **The spec follows the holder.** The `poster-composition` requirement is rewritten to the behaviour the plates
  have held since the holder's instruction of 2026-12-08: a plate that sets no notes sets its parts' details on its
  cards, giving up type and wiring for them, except a sheet page; a plate whose notes stand sets no detail on its
  cards. A new test pins details set at a smaller type step than the compact figure's.

## Risks / Trade-offs

- A delivery manifest written by an older publisher whose model id matches the schema's id pattern still publishes;
  a manifest with an id the schema refuses is now refused at publication instead of written outside the root.
- The operations reference describes the width rule in the house's terms (75:25) rather than the old list; if a
  style states its own box or the page is a sheet, the figure takes the box it states, as the reference already
  says.
