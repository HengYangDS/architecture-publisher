## Why

The portrait edition (queue item `portrait-edition`) sets its pages 1200 points wide, as the committee of 2026-12-02
derived and the holder decided. A prototype that changed only the house's page size could not typeset until three
builds had moved positions by hand, because several positions are written for the 1600 by 900 point page instead of
following from it: the body's bottom, the key's line, the rule over the foot and the foot's line as absolute tokens;
the lowest line of the overview's check; and the cover's bands and byline as fixed points. Each restates a fact the
page's size already states. The holder decided on 2026-12-02 that the first Change of the item makes the page a
parameter, every position on a page derived from its size, and that the landscape edition does not change.

## What Changes

- The house tokens state the page's foot by distances above the page's bottom edge, `edition.fromBottom`: where the
  body ends, and where the key's baseline, the rule over the foot and the foot's baseline stand. The absolute tokens
  `edition.bodyBottom`, `edition.key`, `edition.rule` and `edition.foot` leave the tokens.
- The unit `house` derives a page's frame from the page and the edition (`frameOf`): the body's box, the key's
  baseline, the rule and the foot's baseline. The class derives the same lines once where it reads the tokens, and
  the edition's pages, the plate's key and title block, the colophon page and the overview's lowest block read them
  there.
- The cover's positions are measured from the page's right and bottom edges: the summary's band stands against the
  right margin at its measure, the title's band takes the rest of the body, and the byline's rule stands at a fixed
  distance above the page's bottom edge, the bands ending a gap above it. The cover's own distances stay in the
  class; the cover is not composed for another page here.
- The area the overview's text is checked in follows from the page's size: its bottom stands as far above the
  page's bottom edge as it stood on the 900 point page.
- No page, image, figure or plate changes. A delivery's manifest records the digest of the class's inputs, which
  covers the edited class and tokens, so its `edition.house` and `overview.house` change.
- The product contract's queue moves `portrait-edition` before `page-figures`, which still waits for a release of
  Archify, by the rule the contract already states.
- The requirement "Text placement" states the bound the check has always kept: 8 points from the bottom, not 16.
- Out of scope: a second page size, the portrait edition, any switch between pages, and the cover's arrangement for
  a narrow page; they are the item's next Change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `edition-delivery`: every position on a page follows from its size. The requirement stands here because this
  capability owns the edition's page frame, its key and its title page ("Edition page frame", "Plate head and key").
- `overview-page`: the live area's bound at the bottom is stated as the check keeps it, in "Text placement"; this
  capability owns the house's page and its checks.

## Impact

The house tokens (`src/house.json`) and their one reader (`src/house.mjs`); the class (`src/overview/house.typ`), the
drawing of the overview (`src/overview/drawn.typ`) and the colophon page (`src/edition/colophon.typ`); the overview's
check (`src/overview/checks.mjs`) and the part notes' band (`src/poster/compose/notes.mjs`); the tests that read the
foot's tokens, and a new light test of the frame; the development reference, which documents the tokens; the
product contract's queue. Every page image of the twelve published editions and every plate are unchanged; the
manifest's two digests of the class's inputs change.

Queue: `portrait-edition`.
