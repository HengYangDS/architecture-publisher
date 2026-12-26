## Why

The owner reviewed the 84 v28 samples on 2026-12-26 and named three things. No page prints the name of its style, so a
reader cannot tell 考工 from 瑞士, 本色 or 札记. The notebook style's hand-drawn wires break at every rounded corner,
because the hand pen draws the straight stretches and not the corner between them. And 本色 (`signature`) looks much
like 考工 (`register`): it overrides only the title face and weight, the foot, the lift and the one-ink tints, and
inherits register's whole page and figure. On 17:50 the owner ruled 「1」 and 「本色未来再规划设计」: fold signature's
practices into register, retire signature, and design 本色 anew later.

## What Changes

- Every page style prints its own name in its foot, in the model's language where the house names it (考工, 图样, 书志,
  瑞士, 札记, 终端) and in English otherwise (Register, Drawing, Monograph, Swiss, Notebook, Terminal). The name is the
  house's, stated once in `styles.<name>.name`; the label is the plates' word for style in each language.
- The notebook's hand-drawn wires draw each rounded corner as part of the stroke, joining the stretches on either side,
  so no corner shows a gap.
- Register takes over the practices that were signature's: the reading column's table of parts with the files each
  claims at the pin and the accent on a part that claims none, the foot's count of the parts that claim no file and the
  relations that cite none, titles set semibold in the display face, and figures that do not lift off the paper.
- **BREAKING**: the page style `signature` (本色) is retired: its entry, its one-ink palette treatment (`ink.dye`) and
  its requirements leave the house. A later Change designs 本色 anew; this Change states no look for it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `edition-delivery`: every page's foot names its style; a hand-drawn wire closes its corners; register carries the
  reading column's table, the foot's count of what the work does not vouch for, semibold titles and no lift; the
  one-ink requirements are removed.
- `architecture-model`: the house holds six page styles; `signature` and the one-ink palette are no longer accepted.

## Impact

Every style's foot changes. Register's plates gain a table, a count, semibold titles and flat cards; the twelve
published works, which name no style, take register and so change at their next build. `signature` in a style file is
refused as an unknown page style. `docs/reference/model.md`, `docs/reference/compositions.md`, the refusals reference
and `CHANGELOG.md` follow.

Queue: `palettes-and-styles`.
