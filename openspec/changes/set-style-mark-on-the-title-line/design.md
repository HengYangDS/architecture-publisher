# Design

## Context

Rests on: `docs/research/palettes-and-styles.md`.

`_style-mark` in `src/overview/house.typ` draws a title-block page's corner mark on a plate: the plates' word for a
style in tracked capitals and the house's name in the display face on the title's baseline, and the unverified count
on the lead's baseline, where the question stands. `_style-room` measured the count's width so the question and its
line back kept clear of it, and a question that passed it was refused as `plates_text_wider`. The proof of archive
head `e7100974` blocked because `tests/plate-link-back.test.mjs` builds a plate whose question is long, and the
question was refused.

## Goals / Non-Goals

**Goals:**

- State the style's name and the unverified count in the page's top right corner without narrowing the question's line.
- Keep a long question's plate built, as before.

**Non-Goals:**

- Changing where any other style names itself.
- Changing the question's line, its back link or the page's other heads.

## Decisions

1. **One row on the title's baseline.** The count stands in the same right-aligned row as the label and the name:
   the count, then after a wider gap the label and the name, the name ending at the margin. The lead's baseline is left
   to the question alone, so the back link's fit and a long question's plate are what they were. The count keeps its
   accent when there is any and stays soft otherwise.
2. **The question's line serves its own content.** A question is never shrunk and never wrapped, so no other text
   can share its baseline at the right; the corner mark therefore stays above it, on the title's line.

## Risks / Trade-offs

- The corner mark no longer mirrors the head's two baselines. The owner accepted the two-line mark on 2026-12-27
  07:13; the new sample must be shown before acceptance.
