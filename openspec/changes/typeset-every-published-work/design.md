## Context

See [proposal.md](proposal.md). The publications build their editions with Publisher 0.19.0; dev's code was checked
against them only by `check`, which plans plates without typesetting them. On 2026-11-29 two editions built with dev's
code were refused, both of which 0.19.0 typesets: the English edition of Architecture Publisher (re-pinned at v0.22.0
that night) for its files plate, and the English DDWG edition for its first page, refused by dev's code since at least
2026-11-28. A committee of three seats read the two refusals on 2026-11-29 (`docs/research/head-and-front.md`); its
decision is the holder's under the owner's word that product questions are the holder's to settle, with a committee
where they are unsure.

## Goals / Non-Goals

**Goals:**

- Every published work typesets with the code that is to be released.
- A plate is never refused for a head the planner chose.

**Non-Goals:**

- The plates' blank space, which the queue item `compositions` takes on.
- A check of every published work before a release: it is a step of the holder's release procedure, not of the
  product, and builds every work with the candidate's code, as this Change's census does.
- A summary taller than the body beside its figure, which is refused as before, since text is never shrunk.

## Decisions

1. The head holds a summary only where the engine's lines fit it.
   - Rests on: the house class sets the head's answer right of the title and of the question with its line back, 48
     points clear of the wider, from the title's baseline, in three lines at most; the planner put the files plate's
     summary there without measuring it, and the summary takes six lines at the width a summary above the figure has,
     more than the head's three; all three seats held that a placement the page cannot set is no candidate.
   - Considered: refusing the plate, as dev did, which calls on the work's author for a choice the planner made; a
     head of more lines, which takes the body's height that the planner measured the figure in.
   - Chosen because: the planner measures the head as the house class lays it, every width as Typst sets it (the
     title in the display face, the question and the line back in the sans, each character in the first face that
     draws it, a quarter em between Han and the letters beside it), and hands its lines to the page, so the head the
     plan takes is one the page can set; for a Chinese question with Latin letters Typst sets the answer where the
     engine measured it. The measure belongs to the edition, which owns the page's head and its line back
     (`src/edition/head.mjs`); the build hands it to the planner in the edition's style, since the poster's unit may
     not import the edition's, and a style without it plans a plate with no head to hold a summary.
   - Applies to: a plate whose figure keeps the full body and whose summary does not stand above it.
2. Where the head cannot hold the summary, the plate takes the better of above and beside.
   - Rests on: the planner's own order, crossings, then route defects, then the blank gate where the plan weighs it,
     then the type step, a larger step first (`bestWithin`); 0.19.0 set the files plate's summary beside its figure, at
     a smaller step.
   - Considered: beside only, as 0.19.0 did; one seat preferred it, taking the smaller step as better, which the
     planner's order does not.
   - Chosen because: the order the planner uses for every other choice decides this one; the files plate takes its
     summary above, at type step 1, with one route defect more than at the full width.
   - Applies to: the summary above a shorter figure and the summary beside a figure of 80 or 65 percent, whether or not
     either wires as well as the full width; where neither is laid out, the view is refused with what it needs.
3. The English reading note returns to three lines.
   - Rests on: Typst sets dev's English note on the first page in four lines and 0.19.0's in three, 27 points apart,
     the whole of the 6-point overrun, while the first page's code did not change; in Chinese both take two lines.
   - Considered: shortening the note in every language, as the committee advised before Typst was asked; asking the
     work's author to shorten the limits; letting the first page's blocks run past the half.
   - Chosen because: "gives its" for "states each component's" says the same and takes three lines, with room for two
     more words; the Chinese note, the published works' only other language, costs no line, so every language but
     English keeps its words.
   - Applies to: the English note, with and without links to the source.

## Risks / Trade-offs

- [The files plate sets its summary above a shorter figure, one route defect more and at a larger step than 0.19.0's
  beside] → The census names every plate whose reading moves and its measures.
- [The planner wraps greedily without hyphens where Typst justifies and hyphenates, so a summary Typst could set in
  three lines may be planned at four and set above or beside] → It errs toward a placement the page can set; the
  census shows the plates it moves.
- [A work's own blocks fill its first page further] → It is refused with both heights, as before; the release
  procedure's build of every work finds it before a tag.
