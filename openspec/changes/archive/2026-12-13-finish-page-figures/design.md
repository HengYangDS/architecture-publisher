## Context

`page-figures` has two parts. The publisher's part, finished on 2026-11-25 by five Changes, is in
`src/map/guide-figures.mjs`: `refuseStatedPlaces` refuses a guide whose diagram files state a field the publisher sets
(`page_diagram_publisher_field`, each field a problem), and `drawnEntries` lays out each kind (architecture by the
chooser, entity-relationship and class on the grid, workflow, dataflow and sequence by the publisher's own layouts, the
other kinds by Archify as written). The table `PUBLISHERS` in that file names the fields by kind; `tests/guide*.test.mjs`
cover them. The works' part, the published guides losing the fields they held, waited for an Archify release that
takes a guide's files without them, and landed in the publications on 2026-12-11 (`2d2ad75`). The research the item
rests on is `docs/research/page-figures.md`.

## Goals / Non-Goals

**Goals:**

- The contract states the item finished, with the evidence a reader can check.

**Non-Goals:**

- Any change to the publisher or to the works; both parts are in place.
- A spec delta: `skip_specs: true`.

## Decisions

**What the works' files still hold is the author's.** Three keys remain in the 78 guide files that a reader might
take for placing. Six trees state `layout.direction`: `PUBLISHERS` leaves a tree's direction to the author, as it
leaves a line's weight and every word, and sets only a tree's gaps, node widths and view box. Three timelines state an empty
`layout`, which states nothing; a timeline's `layout.width` is the publisher's and none states it. Twenty-two files
group items by `lane`, which names a group, not a place. None of these is a field the item takes from the author.

**What shows the item met, read on 0.28.0.** On 2026-12-14, 0.28.0's `refuseStatedPlaces` over every guide file of
the publications' `dev` (`c2de9ae1`, 78 files of eight kinds: 22 architecture, 12 lifecycle, 12 timeline, 10
workflow, 10 tree, 6 entity-relationship, 4 class, 2 waterfall) refused none, and the same check over one of them with
a component's `pos` and a `meta.repository` added refused it with those two fields. The twelve works built from that
revision with the source 0.28.0 carries (the comparison of `set-the-portrait-edition-aside`, task 4.2, run at
`5a2f8159`, whose `src/`, `renderers/` and `supplies/` equal 0.28.0's) all exited 0.

**The item is marked finished here.** The queue marks an item finished in the Change that finishes it. The last step
landed in another repository, whose Change cannot edit this contract, so this Change marks it.

## Risks / Trade-offs

- A later work whose guide places something → the publisher refuses it at build, so the item cannot regress unseen.

## Migration Plan

None. Rollback is the revert of this Change's commit.
