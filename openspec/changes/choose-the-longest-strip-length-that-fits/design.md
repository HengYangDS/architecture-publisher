## Context

The plates draw every part's strip on one scale, set by the length of the largest part's strip. A strip is never
shortened to fit its column, so a view that cannot hold its strips is planned again with all of them shorter
([figure language](../../../docs/research/figure-language.md), the strip's encoding). Since `9144123d` the plates
also fall back when a plate's notes are refused at the longer length, so that the notes stand and the strip shortens
instead ([part notes](../../../docs/research/part-notes.md)). `src/build.mjs` passes `withStripLength` a plan that
admits the views, starts the page's run of Archify where the page is built, and composes the plates; and a
predicate, `fits`, that holds when no plate's notes are refused. A plan that is made again stops the page the
previous plan started and starts its own.

Two facts shape the design. First, the plates' two lengths, 320 and 208 px, leave a range in which a plate both lays
out and keeps its notes: the Chinese Architecture Publisher overview loses its notes at 288, 280, 272 and 320 px,
keeps them at 264, 256 and 232 px, and cannot be laid out at 208 px (measured on the work at architecture-publications
`422fbd90`, with v0.26.0's code, plan by plan). Second, a view that lays out at 232 px does not lay out at 208 px, so
"shorter lays out better" does not hold, and the length cannot be found by bisection.

## Goals / Non-Goals

**Goals:**

- A build never discards a layout of every view for a shorter length that lays out none.
- The plates take the longest declared length at which every view lays out and every plate keeps its notes, and,
  where none keeps them, the longest at which every view lays out.
- The requirement, the reference's sentence and the code state the same rule.

**Non-Goals:**

- Composing notes differently, or changing the type steps, the figure's share of the body or the booklet's frame.
- A search over every length on the 8 px grid.
- Changing any published work's model to fit the plates.

## Decisions

**One length added, midway.** `STRIP_LENGTHS` becomes `[320, 264, 208]`. 264 px is midway between the two on the
8 px grid. An edition that holds 320 px plans once, as before; one that fell back to 208 px plans at 264 px before it,
so it plans twice where 264 px holds and three times where it does not. A plan of the Architecture Publisher work
takes about 30 seconds (6 s to admit its views, 20 to 28 s to compose its plates, measured at 264, 272 and 280 px).
Alternatives: every length of the 8 px grid between the two, fourteen plans at most, which finds the longest that
holds but multiplies a build's time by up to seven for the editions that fall back; bisection, which the measured
non-monotonic layout rules out. The reference writer already names more than one shorter length
(`references-measures.test.mjs` exercises `[320, 264, 208]`), so the list stays the one declaration.

**The longest that holds, else the longest that lays out.** The loop tries the lengths longest first, returns the
first result that `fits`, keeps the first result that lays out every view, and refuses with the last refusal only
where no length lays out. Where every length loses some plate's notes, the plates take the longest that lays out,
since the notes are lost either way and a longer strip reads its shares more finely; the previous code took the
shortest. A count of the plates that keep their notes, which would let a shorter length that keeps more of them win,
would join here by replacing the boolean `fits` with that count in `src/build.mjs`; nothing measured needs it yet.

**The last plan is the one returned.** A plan starts the page, so the result returned must be the last plan's. Where
the kept result is not the last one made, the loop plans again at the kept length. This happens only where a
shorter length both lays out and loses notes, or fails after an earlier length laid out, and costs one plan more.

**Spec and reference follow the code.** The requirement "Strips keep to their boxes" names both reasons for a
shorter length and the rule above; the reference's sentence is written by `tools/docs/references/measures.mjs` from
`STRIP_LENGTHS`, and names the notes beside the views.

## Risks / Trade-offs

- The editions that draw 208 px today change where 264 px holds: their strips are about a quarter longer, their
  layouts may differ, and their deliveries' bytes change. Acceptance builds the twelve published works with the
  candidate and records the length each draws.
- A build that falls back plans once more than before, about 30 seconds for the largest work.
- A work that loses its notes at 264 px and keeps them at 208 px draws 208 px, as today; a length between the two
  that would keep them is not tried.
- A work that loses some plate's notes at every length now draws the longest length that lays it out, where the
  previous code drew 208 px; its notes are lost at both, and it plans once more to return that layout.

## Migration Plan

None. A delivery records the length its plates draw in its manifest's `style.longest`, as before. Rollback is the
revert of this Change's commit.
