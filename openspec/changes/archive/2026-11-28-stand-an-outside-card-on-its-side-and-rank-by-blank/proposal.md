## Why

The owner holds that a plate must not leave large blank space or sit off its centre, and that a figure must not say
what the model does not. 56 of the 76 published plates miss the blank gate. The band fill drew an outside card that a
neighbouring row uses across the figure; two further levers were prototyped over three rounds and judged by a
committee of three: an outside card that several parts use, set on its side beside them, and a layout chosen for its
blank where that costs no type and wraps no label (`docs/research/tiers-fill.md` records the rounds and the measures).

Queue: `compositions`.

## What Changes

- A lone external card of a tiers figure's first or last column (a system outside the one described) is set on its side across the figure's height when at least two cards relate to it, at least half of the
  nearest column does, and the figure so drawn passes a balance gate the plain figure misses.
- Among a tiers plate's layouts that wire no worse, the layout with the least blank is taken before the one with the
  larger type step only where it passes a balance gate the plain choice misses, and never where its blank share is
  higher, a card's name is drawn smaller on the page, a relation's label wraps to more lines, or it sets a card on its
  side that the plain choice does not.
- The paragraphs on how a composition is chosen and drawn move from the operations reference, at its length limit,
  to a reference page of their own, `docs/reference/compositions.md`, which says when each lever is taken; the
  research page records the rounds.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `poster-composition`: two requirements added, the outside card set on its side and the layout ranked by its blank.

## Impact

`src/layout/` and `src/poster/` (the tiers figure's layout and its choice), their tests, the references and the
research page. On the published works seven plates change and five more pass the blank gate (20 to 25 of 76); no
plate misses a gate it passed, wires worse or sets smaller type.
