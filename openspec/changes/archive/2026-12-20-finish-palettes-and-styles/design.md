## Context

`palettes-and-styles` has three parts, each built and landed by a Change of its own:

- **The palettes.** `2026-12-13-take-in-the-research-palettes` took four of the twelve palettes the research of
  2026-11-13 drew into `src/house.json`: 紫根 `gromwell`, 薰衣 `lavender`, 栗壳 `chestnut` and 刈安 `kariyasu`,
  beside the four the house held. Seven were left out on the house's own measures (`src/model/palette.mjs`'s rules,
  and a distance no nearer than indigo is to soot) and one, bronze, is the built-in `patina`. The house now holds
  eight, and the schema, the model reference and the agent Skill read that list.
- **The style file.** `2026-12-14-move-style-beside-the-model` raised the model format to version 5 and moved a
  work's look — its page style, its palette and its kinds' icons and letters — into a `style.json` beside the model,
  one per work that both languages share; `archpub migrate` brings a version 4 model to it. The publications moved
  in their own Change, `2026-12-15-migrate-to-model-version-5`, and their input checks admit the file.
- **The styles.** `2026-12-19-signature-style-layer` added `drawing` (图样), `monograph` (书志) and `signature`
  (本色) to the house's `register` (考工). `signature` is the owner's own, taking its base from the page design of the
  owner's book (see [the figure prototypes](../../../../docs/research/figure-prototypes.md)): one ink, the palette's
  accent for what the work does not vouch for, tables ruled across only. The research the item rests on is
  [the figure language](../../../../docs/research/figure-language.md).

The contract accepts an item "on the published works as the product builds them, with what its own gates record of
every plate". The gate records of a build are in its manifest: `plates.pages[]`, each plate's composition, its
measures and the balance gates it misses (`src/poster/compose/gates.mjs`; `GATES` in that file: the largest blank
rectangle at most 0.12 of the live area, no blank band 96 pt or taller, holes at most 0.4, the centre of gravity at
most 0.12 off centre across and down). A missed gate is recorded, not refused.

## Goals / Non-Goals

**Goals:**

- Each of the three clauses read on the twelve published works as the product builds them, with what the gates
  record of every plate.
- The contract states the item finished, with the evidence a reader can check.

**Non-Goals:**

- Any change to the publisher or to the works; all three parts are in place.
- A spec delta: `skip_specs: true`.
- A reader's judgement of a style or a palette: the owner's, not a census's.

## Decisions

**The item is ticked on a census of the twelve published works, not on the Changes' own tests alone.** The item
takes in four palettes, a style file per work and three page styles the works' `style.json` files may name; their
tests hold the mechanism on fixtures, not what the published works are set in.

**What shows each clause met, read on 2026-12-20.** The twelve works built from the publications' `dev` with the
publisher's `dev` (`5dbf115f5d1c`) under one host ticket; each build's manifest names the style and palette its
work is set in and records the gates of every plate. The census is in
[the research page](../../../../docs/research/palettes-and-styles.md).

**The item is marked finished here.** The queue marks an item finished in the Change that finishes it. The last
step landed in another Change, so this Change marks it.

## Risks / Trade-offs

- A later work whose `style.json` names a palette the house does not hold, or a style it does not hold → the model's
  reading refuses it at the build, so the item cannot regress unseen.
- A gate a plate misses is recorded, not refused, so the census reports misses as they stand; it does not read them
  as a failure of the item, which names no gate.

## Migration Plan

None. Rollback is the revert of this Change's commit.
