## Why

The Chinese edition of the Architecture Publisher work at architecture-publications `422fbd90` is refused by
v0.26.0 with `plate_unfittable` at `/views/overview`, while its English edition builds. The plates choose the length
of their largest part's strip from two lengths, 320 and 208 px (`STRIP_LENGTHS`), and `withStripLength` tries the
shorter one when a view cannot be laid out at the longer, or when a plate's notes are refused there. The Chinese
overview lays out at 320 px but loses its notes; at 208 px it cannot be laid out at any type step (its best layout is
1128 px tall against a body of 1071 px). `withStripLength` then rethrows the shorter length's refusal and drops the
layout it already had, although its own comment says that a page that cannot hold its notes still prints. Measured
on that overview, the lengths between the two lay it out and keep its notes at 264, 256 and 232 px, and lose the notes
at 272, 280 and 288 px: the two lengths skip the range that would hold both.

The second reason for the shorter length, a plate's refused notes, was added with the portrait booklet's work
(`9144123d`, 2026-12-09) and is not in the requirement, which names only a view that cannot hold its strips.

Of the eleven other editions built with v0.26.0, nine draw their strips at 208 px and two at 320 px.

## What Changes

- `src/poster/strip.mjs`: `STRIP_LENGTHS` declares 264 px between 320 and 208 px. `withStripLength` takes the
  longest declared length at which every view lays out and every plate keeps its notes; where none keeps them, the
  longest at which every view lays out; it refuses only when no length lays out every view. The result it returns is
  always that of the last plan, so a page the plan starts belongs to the strips the plates draw.
- `openspec/specs/poster-composition/spec.md`: the requirement "Strips keep to their boxes" names the three lengths,
  and a new requirement, "The longest strip length that holds", states the choice among them.
- `tools/docs/references/measures.mjs` and `docs/reference/model.md`: the reference's sentence on the strip's
  lengths names both reasons for a shorter length and the lengths it may take.
- The tests that state the lengths, the order they are tried in, and the length a built fixture records.

Out of scope: how notes are composed, the type steps, the figure's share of the body, the booklet's own figure frame,
and the model of any work. Building the published works with a candidate before each release is a step of the
release procedure, not of this Change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

`poster-composition`: the plates' strip length is the longest declared length that lays out every view and keeps
every plate's notes, else the longest that lays out every view.

## Impact

`src/poster/strip.mjs`, the requirement, the reference writer and its generated sentence, and the tests named above.
An edition whose plates now fall back to 208 px draws its strips at 264 px where its views lay out and keep their
notes there; an edition that holds 320 px is unchanged. A plan takes about 30 seconds for the Architecture Publisher
work; an edition that does not hold 264 px plans once more than before. `tasks.md` is the sole progress ledger.

Queue: `portrait-edition`.
