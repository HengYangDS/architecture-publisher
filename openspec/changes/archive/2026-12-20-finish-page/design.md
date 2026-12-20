## Context

The queue item `page` (see [the product contract](../../../../docs/product-contract.md)) asks one page for a reader
who questions and checks. The Change `give-the-page-the-models-spine` (archived 2026-12-20) built it: every delivered
page, generated or the work's guide, takes a spine from the model — the model's question as its title, its summary
as the conclusion, an overview drawn from the model's statement, an index of the views and parts with an address for
each, and each plate number as a link to its view's address — and the publisher reads the delivered HTML back
against the model, refusing a page that fails with `page_model_mismatch` (`src/map/page-spine.mjs`,
`checkPageModel`). The same Change measured the pages' weight under Archify 3.3.5 and the block types the published
pages then used; its design leaves the rebuild of the twelve published works to this Change, because the pages are
built by the product from a `dev` that carries the spine.

The contract accepts an item "on the published works as the product builds them". The spine landed on the
publisher's `dev` at `a199b818` (`0.30.0`); the publications' `dev` is `872b14dfd0a5`. Every published work states an
overview, views, components and plate numbers in its model and manifest.

## Goals / Non-Goals

**Goals:**

- Each of the twelve published works built from the publications' `dev` with the publisher's `dev` that carries
  the spine, under one host ticket; all twelve exit 0.
- Each delivered page read back by a census of its own: its size and what makes it up, the overview panel titled
  with the model's claim, the index of views and parts, the address of every view and part, and the plate links.
- The two research pages and the contract's note state what was found; the item is ticked.

**Non-Goals:**

- Any change to the publisher or to the works: the spine and the weight are in place.
- A spec delta: `skip_specs: true`.
- Loading time in a browser, or a reader's judgement of the page: not measured.

## Decisions

**The item is ticked on a census of the rebuilt pages, not on the Change's tests alone.** The tests of
`give-the-page-the-models-spine` hold the spine on fixtures; the item is accepted on the published works as the
product builds them.

**The census reads the delivered bytes and the prepared bundle, outside the publisher's own check.** The pages are
built by `build/runtime/work/lane-kit/works-build.zsh build` (media `plates,page`, page images 1600 px wide, two
builds at a time) with a tree of `a199b818`, and `build/runtime/work/page-spine-census/census.py` reads each
delivery: the page's bytes and the dependencies of its prepared bundle for its weight; the panels and blocks of the
prepared bundle for the overview and the index; and the HTML for every view's and part's element id and every plate
link. A page that fails the publisher's check is refused at the build and never delivered, so a delivered page that
the census finds without the spine would be a defect of the check; the census states each count per edition so a
gap is visible.

**The records are the two research pages the item names.** `docs/research/page-weight.md` takes the size of each
rebuilt page and what makes it up; `docs/research/archify-page-offers.md` takes the spine's panels, addresses and
plate links and the block types of each page, beside the counts of 2026-12-20. The contract's dated note names the
spine Change, this Change and the measurement.

## Risks / Trade-offs

- The census is taken on the publisher's `dev` at `a199b818` and the publications' `dev` at `872b14dfd0a5`; a later
  Change to either changes the pages, and the census is a reading of that day, not a standing check. The publisher's
  `page_model_mismatch` check stays the standing guard on every build.
- The build uses the lane kit's stated-places skip for the published works' guides; it changes none of the page's
  spine, and the delivered pages are read as delivered.

## Migration Plan

None. Rollback is the revert of this Change's commit.

## Rests on

`docs/research/page-weight.md`, `docs/research/archify-page-offers.md`.
