# Design

## Context

Rests on: `docs/research/palettes-and-styles.md`.

`_style-mark` in `src/overview/house.typ` draws a title-block page's corner mark on a plate: the plates' word for a
style in tracked capitals and the house's name in the display face on the title's baseline. Until this Change it also
set the unverified count there: first beneath the name on the lead's baseline, where the question stands, with
`_style-room` measuring it and a question that passed it refused as `plates_text_wider`; then, in one row with the
name on the title's baseline. The proof of archive head `e7100974` blocked because `tests/plate-link-back.test.mjs`
builds a plate whose question is long, and the question was refused.

## Goals / Non-Goals

**Goals:**

- State the style's name in the page's top right corner without narrowing the question's line.
- State what the plate cannot verify at the pin only when there is any, at the right end of the key line, above the
  title block and on the key's baseline, the key keeping clear of it.
- Keep a long question's plate built, as before.

**Non-Goals:**

- Changing where any other style names itself.
- Changing the question's line, its back link or the page's other heads.
- Changing the counts the contents, the reading page, the index or a line style's foot state.

## Decisions

1. **One row on the title's baseline, the name alone.** The corner mark is the label in tracked capitals and the
   house's name in the display face, right-aligned at the margin. The lead's baseline is left to the question alone,
   so the back link's fit and a long question's plate are what they were.
2. **The count stands at the right end of the key line, only when there is any.** `_key` takes the plate's count: when
   its parts and relations that claim no file or cite none exceed zero, the count is set at the right margin on the
   frame's key baseline, in the accent, and the key's room shrinks by its width and a gap of 24 pt, so a key that
   would have run long wraps between entries or is refused as before. A plate with nothing unverified draws no count,
   and the key keeps the whole body.
3. **The question's line serves its own content.** A question is never shrunk and never wrapped, so no other text
   can share its baseline at the right; the corner mark stays above it, on the title's line.

## Risks / Trade-offs

- The corner mark no longer mirrors the head's two baselines, and the key line loses up to the count's width where a
  plate has unverified parts. The owner asked for the count only when non-zero at the lower right on the key line's
  height (2026-12-27); the new sample must be shown before acceptance.
