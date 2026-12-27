## Why

The archived Change `name-each-style-and-fold-signature` set a register plate's style mark in the page's top right
corner as two right-aligned lines: the plates' word for a style and the house's name on the title's baseline, and the
unverified count beneath it on the lead's baseline. The lead's line is where the plate's question stands, and a
question may run to the margin: a long question that reached the count line was refused as `plates_text_wider`, which
undoes the rule that a plate whose question is long is still built (`tests/plate-link-back.test.mjs`). The proof of
that Change's archive commit `e7100974` blocked on it. The owner accepted the corner mark on 2026-12-27 07:13 and on
the same day asked that the unverified count show only when there is any and stand at the lower right, above the
footer, on the key line's height. This Change sets the corner mark as one row on the title's baseline and moves the
count to the right end of the key line.

## What Changes

- A title-block style's mark in the page's top right corner stands on the title's baseline as one row, right-aligned
  at the margin: the plates' word for a style in tracked capitals and the house's name in the display face.
- What the plate cannot verify at the pin, when there is any, stands at the right end of the key line, above the
  title block and on the key's baseline, right-aligned at the margin and in the accent; the key keeps clear of it.
  A page with nothing unverified states no count.
- The question and its line back keep the whole width to the margin as before; a long question is built, and the
  line back gives way to the overview's word or to none as it always has.
- The `plates_text_wider` refusal for a question reaching the corner mark is removed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `edition-delivery`: a register plate's corner mark states the style's name alone on the title's baseline; the
  unverified count, when there is any, stands at the right end of the key line; the question's line keeps the margin.

## Impact

Register's plates (the twelve published works name no style and take register) change only in the corner mark and the
key line. The plates' tests and `CHANGELOG.md` follow.

Queue: `palettes-and-styles`.
